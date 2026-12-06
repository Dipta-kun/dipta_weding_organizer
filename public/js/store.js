/* Data Store - Supabase cloud + localStorage cache */
import { Supabase } from './supabase.js';

const NAMESPACE = 'dipta_';
const TABLES = ['services', 'packages', 'portfolio', 'testimonials', 'inquiries', 'chats', 'users'];

export const Store = {
  _key(name) { return NAMESPACE + name; },

  // ===== SYNC: Pull ALL data from Supabase into localStorage =====
  async syncWithBackend() {
    try {
      for (const table of TABLES) {
        const rows = await Supabase.getAll(table);
        if (rows !== null) {
          // Normalize data from Supabase format
          const normalized = rows.map(r => normalizeRow(table, r));
          this.set(table, normalized);
        }
      }

      // Sync company info
      const companyRows = await Supabase.getAll('company');
      if (companyRows && companyRows.length > 0) {
        const compData = companyRows.find(c => c.id === '1');
        if (compData) {
          this.set('company', typeof compData.data === 'string' ? JSON.parse(compData.data) : compData.data);
        }
      }

      // Sync admin profile
      const adminRows = await Supabase.getAll('admin');
      if (adminRows && adminRows.length > 0) {
        this.set('admin', adminRows[0]);
        if (this.isAdminLoggedIn()) {
          this.setAdmin(adminRows[0]);
        }
      }

      console.log('✅ Sync from Supabase successful!');
    } catch (e) {
      console.warn('Supabase sync failed, using local cache:', e);
    }
  },

  // ===== LOCAL GET/SET (localStorage as cache) =====
  get(name) {
    try {
      const d = localStorage.getItem(this._key(name));
      return d ? JSON.parse(d) : null;
    } catch { return null; }
  },

  set(name, data) {
    localStorage.setItem(this._key(name), JSON.stringify(data));
  },

  getAll(name) {
    return this.get(name) || [];
  },

  findById(name, id) {
    return this.getAll(name).find(item => item.id === id) || null;
  },

  // ===== CREATE: Save to localStorage + Supabase =====
  create(name, item) {
    const items = this.getAll(name);
    if (!item.id) {
      item.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }
    if (!item.createdAt) {
      item.createdAt = new Date().toISOString();
    }
    items.push(item);
    this.set(name, items);

    // Sync to Supabase (async, non-blocking)
    if (TABLES.includes(name)) {
      const supaData = denormalizeRow(name, item);
      Supabase.upsert(name, supaData).catch(e => console.warn('Create sync error:', e));
    }

    return item;
  },

  // ===== UPDATE: Save to localStorage + Supabase =====
  update(name, id, updates) {
    const items = this.getAll(name);
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...updates, updatedAt: new Date().toISOString() };
    this.set(name, items);

    // Sync to Supabase
    if (TABLES.includes(name)) {
      const supaUpdates = denormalizeRow(name, updates);
      delete supaUpdates.id; // Don't send id in PATCH body
      Supabase.update(name, id, supaUpdates).catch(e => console.warn('Update sync error:', e));
    }

    return items[idx];
  },

  // ===== DELETE: Remove from localStorage + Supabase =====
  delete(name, id) {
    const items = this.getAll(name).filter(i => i.id !== id);
    this.set(name, items);

    if (TABLES.includes(name)) {
      Supabase.delete(name, id).catch(e => console.warn('Delete sync error:', e));
    }
  },

  count(name) {
    return this.getAll(name).length;
  },

  clear(name) {
    localStorage.removeItem(this._key(name));
  },

  /* Auth helpers */
  setUser(user) { this.set('currentUser', user); },
  getUser() { return this.get('currentUser'); },
  clearUser() { this.clear('currentUser'); },
  isLoggedIn() { return !!this.getUser(); },

  setAdmin(admin) { this.set('adminUser', admin); },
  getAdmin() { return this.get('adminUser'); },
  clearAdmin() { this.clear('adminUser'); },
  isAdminLoggedIn() { return !!this.getAdmin(); },

  // ===== COMPANY INFO (Special table) =====
  async updateCompany(data) {
    this.set('company', data);
    await Supabase.upsert('company', { id: '1', data }).catch(e => console.warn('Company sync error:', e));
  },

  // ===== ADMIN PROFILE (Special table) =====
  async updateAdminProfile(id, updates) {
    const admin = this.get('admin') || {};
    const updated = { ...admin, ...updates };
    this.set('admin', updated);
    if (this.isAdminLoggedIn()) this.setAdmin(updated);
    await Supabase.update('admin', id || '1', updates).catch(e => console.warn('Admin sync error:', e));
  },

  // ===== ADMIN LOGIN via Supabase =====
  async adminLogin(email, password) {
    try {
      const adminRows = await Supabase.getAll('admin');
      if (adminRows) {
        const found = adminRows.find(a => a.email === email && a.password === password);
        if (found) {
          this.set('admin', found);
          this.setAdmin(found);
          return found;
        }
      }
    } catch (e) {
      console.warn('Admin login via Supabase failed:', e);
    }
    // Fallback: check localStorage
    const local = this.get('admin');
    if (local && local.email === email && local.password === password) {
      this.setAdmin(local);
      return local;
    }
    return null;
  }
};


// ===== HELPER: Normalize data coming FROM Supabase =====
function normalizeRow(table, row) {
  if (!row) return row;
  // Supabase stores JSONB as objects already, but features/messages/images may need check
  if (table === 'packages' && typeof row.features === 'string') {
    row.features = JSON.parse(row.features);
  }
  if (table === 'chats' && typeof row.messages === 'string') {
    row.messages = JSON.parse(row.messages);
  }
  if (table === 'portfolio' && typeof row.images === 'string') {
    row.images = JSON.parse(row.images);
  }
  if (table === 'inquiries') {
    // Supabase uses boolean 'read', frontend also uses 'read'
    if (row.is_read !== undefined) {
      row.read = !!row.is_read;
      delete row.is_read;
    }
  }
  return row;
}

// ===== HELPER: Denormalize data going TO Supabase =====
function denormalizeRow(table, data) {
  const out = { ...data };
  // Ensure arrays/objects are proper for JSONB columns
  if (table === 'packages' && Array.isArray(out.features)) {
    out.features = out.features; // JSONB accepts arrays directly
  }
  if (table === 'chats' && Array.isArray(out.messages)) {
    out.messages = out.messages; // JSONB accepts arrays directly
  }
  if (table === 'portfolio' && Array.isArray(out.images)) {
    out.images = out.images; // JSONB accepts arrays directly
  }

  // Handle empty dates for Postgres DATE column types (avoid 400 Bad Request)
  if (table === 'inquiries') {
    if (!out.weddingDate || (typeof out.weddingDate === 'string' && !out.weddingDate.trim())) {
      out.weddingDate = null;
    }
  }
  if (table === 'portfolio') {
    if (!out.date || (typeof out.date === 'string' && !out.date.trim())) {
      out.date = null;
    }
  }

  // Remove any frontend-only fields
  delete out.updatedAt;
  return out;
}
