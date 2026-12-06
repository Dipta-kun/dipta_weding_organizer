/* Supabase REST API Client for Dipta Wedding (Vanilla JS, no SDK needed) */

const SUPABASE_URL = 'https://hkldslqqvrmdvcumxuxu.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhrbGRzbHFxdnJtZHZjdW14dXh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM4NjU5OTAsImV4cCI6MjEwOTQ0MTk5MH0.9xjW1QL_yeAXLF7OTE7OszzpRr08l1TVQLRI645P9iA';

const HEADERS = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation'
};

export const Supabase = {

  /** GET all rows from a table */
  async getAll(table) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*`, {
        headers: HEADERS
      });
      if (!res.ok) throw new Error(`GET ${table}: ${res.status}`);
      return await res.json();
    } catch (e) {
      console.warn(`Supabase getAll(${table}) failed:`, e);
      return null;
    }
  },

  /** GET single row by id */
  async getById(table, id) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}&select=*`, {
        headers: HEADERS
      });
      if (!res.ok) throw new Error(`GET ${table}/${id}: ${res.status}`);
      const rows = await res.json();
      return rows.length > 0 ? rows[0] : null;
    } catch (e) {
      console.warn(`Supabase getById(${table}, ${id}) failed:`, e);
      return null;
    }
  },

  /** INSERT a row (upsert: if id exists, update) */
  async upsert(table, data) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
        method: 'POST',
        headers: {
          ...HEADERS,
          'Prefer': 'return=representation,resolution=merge-duplicates'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`UPSERT ${table}: ${res.status} ${err}`);
      }
      const rows = await res.json();
      return rows[0] || data;
    } catch (e) {
      console.warn(`Supabase upsert(${table}) failed:`, e);
      return null;
    }
  },

  /** UPDATE a row by id */
  async update(table, id, updates) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: HEADERS,
        body: JSON.stringify(updates)
      });
      if (!res.ok) throw new Error(`PATCH ${table}/${id}: ${res.status}`);
      const rows = await res.json();
      return rows[0] || null;
    } catch (e) {
      console.warn(`Supabase update(${table}, ${id}) failed:`, e);
      return null;
    }
  },

  /** DELETE a row by id */
  async delete(table, id) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: HEADERS
      });
      if (!res.ok) throw new Error(`DELETE ${table}/${id}: ${res.status}`);
      return true;
    } catch (e) {
      console.warn(`Supabase delete(${table}, ${id}) failed:`, e);
      return false;
    }
  },

  /** Upload image to Supabase Storage */
  async uploadImage(file) {
    try {
      const ext = file.name.split('.').pop();
      const name = `image-${Date.now()}-${Math.random().toString(36).slice(2,9)}.${ext}`;
      
      const res = await fetch(`${SUPABASE_URL}/storage/v1/object/images/${name}`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': file.type,
          'x-upsert': 'true'
        },
        body: file
      });
      
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
      return `${SUPABASE_URL}/storage/v1/object/public/images/${name}`;
    } catch (e) {
      console.warn('Supabase image upload failed:', e);
      return null;
    }
  }
};

