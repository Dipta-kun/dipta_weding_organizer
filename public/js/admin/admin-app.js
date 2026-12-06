import { Store } from '../store.js';
import { seedData } from '../seed.js';
import { Supabase } from '../supabase.js';
seedData();

// Auto-login admin
const adminData = Store.get('admin');
if (adminData && !Store.isAdminLoggedIn()) {
  Store.setAdmin(adminData);
}

const app = document.getElementById('adminApp');
let currentPage = 'dashboard';

function toast(msg, type='success') {
  let c = document.querySelector('.admin-toast-container');
  if (!c) { c = document.createElement('div'); c.className='admin-toast-container'; document.body.appendChild(c); }
  const t = document.createElement('div');
  t.className = `admin-toast admin-toast-${type}`;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => { t.classList.add('removing'); setTimeout(() => t.remove(), 300); }, 3000);
}

async function nav(page) {
  currentPage = page;
  try {
    await Store.syncWithBackend();
  } catch (e) {
    console.warn('Sync failed during navigation:', e);
  }
  render();
}

function sidebar() {
  const links = [
    { id:'dashboard', icon:'📊', label:'Dashboard' },
    { id:'services', icon:'💍', label:'Layanan' },
    { id:'packages', icon:'📦', label:'Paket' },
    { id:'portfolio', icon:'🖼️', label:'Portofolio' },
    { id:'testimonials', icon:'⭐', label:'Testimoni' },
    { id:'inquiries', icon:'📩', label:'Pesan Masuk', badge: Store.getAll('inquiries').filter(i=>!i.read).length },
    { id:'chat', icon:'💬', label:'Live Chat' },
    { id:'profile', icon:'👤', label:'Profil Admin' },
  ];
  return `<aside class="admin-sidebar">
    <div class="sidebar-logo"><span class="logo-icon">D</span> Dipta Admin</div>
    <div class="sidebar-label">Menu</div>
    <nav class="sidebar-nav">
      ${links.map(l => `<div class="sidebar-link ${currentPage===l.id?'active':''}" data-page="${l.id}">
        <span>${l.icon}</span> ${l.label} ${l.badge ? `<span class="link-badge">${l.badge}</span>` : ''}
      </div>`).join('')}
    </nav>
    <div class="sidebar-bottom">
      <a href="/" class="sidebar-link"><span>🌐</span> Lihat Website</a>
      <div class="sidebar-link" id="adminLogoutBtn"><span>🚪</span> Logout</div>
    </div>
  </aside>`;
}

function dashboardPage() {
  const sc = Store.count.bind(Store);
  const testimonials = Store.getAll('testimonials');
  const inquiries = Store.getAll('inquiries');
  const packages = Store.getAll('packages');
  const pendingTestimonials = testimonials.filter(t => t.status === 'pending').length;
  const approvedTestimonials = testimonials.filter(t => t.status === 'approved').length;
  const unreadInquiries = inquiries.filter(i => !i.read).length;
  const chatCount = Store.count('chats');

  // Calculate avg rating
  const avgRating = approvedTestimonials > 0
    ? (testimonials.filter(t => t.status === 'approved').reduce((s, t) => s + t.rating, 0) / approvedTestimonials).toFixed(1)
    : '0.0';

  // Count orders per package from inquiries
  const pkgCounts = {};
  packages.forEach(p => { pkgCounts[p.name] = 0; });
  inquiries.forEach(i => { if (i.package && pkgCounts.hasOwnProperty(i.package)) pkgCounts[i.package]++; });

  // Recent activities
  const activities = [
    ...inquiries.map(i => ({ type: 'inquiry', icon: '📩', text: `Pesan baru dari <strong>${i.name}</strong>`, sub: i.package ? `Paket ${i.package}` : 'Konsultasi', time: i.createdAt, color: 'amber' })),
    ...testimonials.filter(t => t.status === 'pending').map(t => ({ type: 'review', icon: '⭐', text: `Kritik baru dari <strong>${t.name}</strong>`, sub: `Rating ${t.rating}/5`, time: t.createdAt, color: 'blue' }))
  ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5);

  return `<div class="admin-header"><h1>Dashboard</h1><span style="color:rgba(255,255,255,0.3);font-size:var(--fs-sm)">${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></div>

  <!-- STAT CARDS -->
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-card-header"><div class="stat-card-icon rose">💍</div></div><div class="stat-card-number">${sc('services')}</div><div class="stat-card-label">Layanan</div></div>
    <div class="stat-card"><div class="stat-card-header"><div class="stat-card-icon purple">📦</div></div><div class="stat-card-number">${sc('packages')}</div><div class="stat-card-label">Paket</div></div>
    <div class="stat-card"><div class="stat-card-header"><div class="stat-card-icon green">🖼️</div></div><div class="stat-card-number">${sc('portfolio')}</div><div class="stat-card-label">Portofolio</div></div>
    <div class="stat-card"><div class="stat-card-header"><div class="stat-card-icon blue">⭐</div></div><div class="stat-card-number">${approvedTestimonials}<span style="font-size:var(--fs-sm);color:rgba(255,255,255,0.3);font-weight:400"> / ${sc('testimonials')}</span></div><div class="stat-card-label">Testimoni (Approved)</div></div>
    <div class="stat-card"><div class="stat-card-header"><div class="stat-card-icon rose">💬</div></div><div class="stat-card-number">${chatCount}</div><div class="stat-card-label">Live Chat</div></div>
    <div class="stat-card"><div class="stat-card-header"><div class="stat-card-icon green">🌟</div></div><div class="stat-card-number">${avgRating}<span style="font-size:var(--fs-sm);color:rgba(255,255,255,0.3);font-weight:400"> / 5</span></div><div class="stat-card-label">Rata-rata Rating</div></div>
  </div>

  <!-- CHARTS ROW 1 -->
  <div class="dashboard-charts-row">
    <div class="chart-card chart-card-wide"><h3>📈 Tren Pesan Masuk</h3><div class="chart-container"><canvas id="msgChart"></canvas></div></div>
    <div class="chart-card"><h3>📦 Pesanan per Paket</h3><div class="chart-container"><canvas id="packageChart"></canvas></div></div>
  </div>

  <!-- CHARTS ROW 2 -->
  <div class="dashboard-charts-row" style="grid-template-columns: 1fr;">
    <div class="chart-card"><h3>⭐ Distribusi Rating</h3><div class="chart-container"><canvas id="ratingChart"></canvas></div></div>
  </div>

  <!-- BOTTOM ROW: Pending Reviews + Recent Activity -->
  <div class="dashboard-charts-row">
    <div class="chart-card">
      <h3>⏳ Menunggu Review <span class="admin-badge admin-badge-warning" style="margin-left:var(--sp-2)">${pendingTestimonials}</span></h3>
      <div class="pending-reviews-list">
        ${testimonials.filter(t => t.status === 'pending').length === 0
          ? '<div style="text-align:center;padding:var(--sp-8);color:rgba(255,255,255,0.3);font-size:var(--fs-sm)">Tidak ada kritik yang menunggu review</div>'
          : testimonials.filter(t => t.status === 'pending').slice(0, 4).map(t => `
        <div class="pending-review-item">
          <div class="pending-review-avatar">${t.avatar}</div>
          <div class="pending-review-info">
            <strong>${t.name}</strong>
            <p>${t.text.length > 60 ? t.text.slice(0, 60) + '...' : t.text}</p>
          </div>
          <div class="pending-review-rating">${'⭐'.repeat(t.rating)}</div>
        </div>`).join('')}
      </div>
    </div>
    <div class="chart-card chart-card-wide">
      <h3>🕐 Aktivitas Terbaru</h3>
      <div class="activity-feed">
        ${activities.length === 0
          ? '<div style="text-align:center;padding:var(--sp-8);color:rgba(255,255,255,0.3);font-size:var(--fs-sm)">Belum ada aktivitas</div>'
          : activities.map(a => `
        <div class="activity-item">
          <div class="activity-icon ${a.color}">${a.icon}</div>
          <div class="activity-info">
            <span>${a.text}</span>
            <small>${a.sub}</small>
          </div>
          <div class="activity-time">${new Date(a.time).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</div>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

function servicesPage() {
  const items = Store.getAll('services');
  return `<div class="admin-header"><h1>Manajemen Layanan</h1><button class="admin-btn admin-btn-primary admin-btn-lg" onclick="window.adminAction('addService')">+ Tambah Layanan</button></div>
  <div class="data-card"><table class="data-table"><thead><tr><th>Layanan</th><th>Deskripsi</th><th>Aksi</th></tr></thead>
  <tbody>${items.map(s => `<tr><td><strong style="color:#fff">${s.title}</strong></td><td>${s.shortDesc||''}</td>
  <td class="td-actions"><button class="admin-btn admin-btn-ghost" onclick="window.adminAction('editService','${s.id}')">✏️</button>
  <button class="admin-btn admin-btn-danger" onclick="window.adminAction('delService','${s.id}')">🗑️</button></td></tr>`).join('')}</tbody></table></div>`;
}

function packagesPage() {
  const items = Store.getAll('packages');
  return `<div class="admin-header"><h1>Manajemen Paket</h1><button class="admin-btn admin-btn-primary admin-btn-lg" onclick="window.adminAction('addPackage')">+ Tambah Paket</button></div>
  <div class="data-card"><table class="data-table"><thead><tr><th>Paket</th><th>Harga</th><th>Fitur</th><th>Aksi</th></tr></thead>
  <tbody>${items.map(p => `<tr><td><strong style="color:#fff">${p.name}</strong>${p.popular?' <span class="admin-badge admin-badge-success">Popular</span>':''}</td><td>${p.priceLabel}</td><td>${p.features.length} fitur</td>
  <td class="td-actions"><button class="admin-btn admin-btn-ghost" onclick="window.adminAction('editPackage','${p.id}')">✏️</button>
  <button class="admin-btn admin-btn-danger" onclick="window.adminAction('delPackage','${p.id}')">🗑️</button></td></tr>`).join('')}</tbody></table></div>`;
}

function portfolioPage() {
  const items = Store.getAll('portfolio');
  return `<div class="admin-header"><h1>Manajemen Portofolio</h1><button class="admin-btn admin-btn-primary admin-btn-lg" onclick="window.adminAction('addPortfolio')">+ Tambah</button></div>
  <div class="data-card"><table class="data-table"><thead><tr><th>Judul</th><th>Kategori</th><th>Aksi</th></tr></thead>
  <tbody>${items.map(p => `<tr><td><strong style="color:#fff">${p.title}</strong></td><td><span class="admin-badge admin-badge-info">${p.category}</span></td>
  <td class="td-actions"><button class="admin-btn admin-btn-ghost" onclick="window.adminAction('editPortfolio','${p.id}')">✏️</button>
  <button class="admin-btn admin-btn-danger" onclick="window.adminAction('delPortfolio','${p.id}')">🗑️</button></td></tr>`).join('')}</tbody></table></div>`;
}

function testimonialsPage() {
  const items = Store.getAll('testimonials');
  const pending = items.filter(t => t.status === 'pending').length;
  const approved = items.filter(t => t.status === 'approved').length;
  return `<div class="admin-header"><h1>Manajemen Testimoni & Kritik</h1><span style="color:rgba(255,255,255,0.4);font-size:var(--fs-sm)">${pending} menunggu review • ${approved} disetujui</span></div>
  <div class="data-card"><table class="data-table"><thead><tr><th>Klien</th><th>Kritik / Saran</th><th>Paket</th><th>Rating</th><th>Status</th><th>Aksi</th></tr></thead>
  <tbody>${items.map(t => `<tr style="${t.status==='pending'?'background:rgba(183,110,121,0.05)':''}">
  <td><strong style="color:#fff">${t.name}</strong><br><span style="font-size:11px;color:rgba(255,255,255,0.3)">${t.date||''}</span></td>
  <td style="max-width:280px"><p style="font-size:var(--fs-sm);color:rgba(255,255,255,0.6);margin:0;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-style:italic">"${t.text}"</p></td>
  <td>${t.package ? `<span class="admin-badge admin-badge-info">${t.package}</span>` : '-'}</td>
  <td>${'⭐'.repeat(t.rating)}</td>
  <td><span class="admin-badge ${t.status==='approved'?'admin-badge-success':'admin-badge-warning'}">${t.status==='approved'?'Disetujui':'Menunggu'}</span></td>
  <td class="td-actions"><button class="admin-btn admin-btn-ghost" onclick="window.adminAction('viewTestimonial','${t.id}')" title="Lihat Detail">👁️</button>
  <button class="admin-btn admin-btn-${t.status==='approved'?'warning':'success'}" onclick="window.adminAction('toggleTestimonial','${t.id}')">${t.status==='approved'?'⏸️':'✅'}</button>
  <button class="admin-btn admin-btn-danger" onclick="window.adminAction('delTestimonial','${t.id}')">🗑️</button></td></tr>`).join('')}</tbody></table></div>`;
}

function inquiriesPage() {
  const items = Store.getAll('inquiries').sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt));
  return `<div class="admin-header"><h1>Pesan Masuk</h1><span style="color:rgba(255,255,255,0.4);font-size:var(--fs-sm)">${items.filter(i=>!i.read).length} pesan baru</span></div>
  <div class="data-card"><table class="data-table"><thead><tr><th>Pengirim</th><th>Telepon</th><th>Paket</th><th>Tgl Nikah</th><th>Status</th><th>Aksi</th></tr></thead>
  <tbody>${items.map(i => `<tr style="${!i.read?'background:rgba(183,110,121,0.05)':''}">
  <td><strong style="color:#fff">${i.name}</strong><br><span style="font-size:12px;color:rgba(255,255,255,0.3)">${i.email}</span></td>
  <td style="font-size:var(--fs-sm)">${i.phone||'-'}</td>
  <td>${i.package?`<span class="admin-badge admin-badge-info">${i.package}</span>`:'-'}</td>
  <td style="font-size:var(--fs-sm)">${i.weddingDate||'-'}</td>
  <td><span class="admin-badge ${i.read?'admin-badge-success':'admin-badge-warning'}">${i.read?'Dibaca':'Baru'}</span></td>
  <td class="td-actions"><button class="admin-btn admin-btn-ghost" onclick="window.adminAction('viewInquiry','${i.id}')" title="Lihat Detail">👁️</button>
  ${!i.read?`<button class="admin-btn admin-btn-success" onclick="window.adminAction('markRead','${i.id}')" title="Tandai Dibaca">✅</button>`:''}
  <button class="admin-btn admin-btn-danger" onclick="window.adminAction('delInquiry','${i.id}')" title="Hapus">🗑️</button></td></tr>`).join('')}</tbody></table></div>`;
}

let activeChatId = null;

function chatPage() {
  const chats = Store.getAll('chats');
  if (!activeChatId && chats.length) activeChatId = chats[0].id;
  const activeChat = chats.find(c => c.id === activeChatId) || null;
  return `<div class="admin-header"><h1>Live Chat</h1><span style="color:rgba(255,255,255,0.4);font-size:var(--fs-sm)">${chats.length} percakapan</span></div>
  <div class="chat-admin-layout">
    <div class="chat-admin-list">
      <div class="chat-admin-list-header"><h4>Percakapan</h4></div>
      ${chats.length === 0 ? '<div style="padding:var(--sp-6);text-align:center;color:rgba(255,255,255,0.3);font-size:var(--fs-sm)">Belum ada percakapan</div>' : ''}
      ${chats.map(c => `<div class="chat-user-item ${c.id===activeChatId?'active':''}" data-chat="${c.id}">
        <div class="chat-user-avatar">${(c.userName||'U')[0]}</div>
        <div class="chat-user-info"><strong>${c.userName||'User'}</strong><span>${c.messages[c.messages.length-1]?.text||''}</span></div>
        <button class="chat-user-del-btn" style="background:none;border:none;color:rgba(255,255,255,0.3);font-size:14px;padding:var(--sp-1);cursor:pointer;margin-left:var(--sp-2);z-index:2;" onclick="event.stopPropagation(); window.adminAction('delChat','${c.id}')" title="Hapus Percakapan">🗑️</button>
        ${c.messages.some(m=>m.sender==='user'&&!m.read)?'<div class="chat-user-unread"></div>':''}
      </div>`).join('')}
    </div>
    <div class="chat-admin-main">
      ${activeChat ? `
      <div class="chat-admin-topbar">
        <div>
          <strong>${activeChat.userName}</strong>
          <span style="font-size:12px;color:rgba(255,255,255,0.3);margin-left:var(--sp-3)">${activeChat.messages.length} pesan</span>
        </div>
        <button class="admin-btn admin-btn-danger" style="padding:var(--sp-1) var(--sp-3);font-size:12px" onclick="window.adminAction('delChat','${activeChat.id}')">🗑️ Hapus Percakapan</button>
      </div>
      <div class="chat-admin-messages" id="adminChatMsgs">
        ${activeChat.messages.map(m => `<div class="chat-admin-msg ${m.sender}"><div class="chat-admin-msg-bubble">${m.text}</div><span class="chat-admin-msg-time">${new Date(m.time).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}</span></div>`).join('')}
      </div>
      <div class="quick-replies">
        <button class="quick-reply-btn" onclick="window.adminAction('quickReply','Terima kasih telah menghubungi Dipta! Kami akan segera memproses permintaan Anda.')">✅ Konfirmasi</button>
        <button class="quick-reply-btn" onclick="window.adminAction('quickReply','Apakah Anda bersedia untuk konsultasi lebih lanjut via telepon?')">📞 Konsultasi</button>
        <button class="quick-reply-btn" onclick="window.adminAction('quickReply','Kami akan follow up dalam 1x24 jam. Terima kasih atas kesabaran Anda!')">📋 Follow Up</button>
      </div>
      <div class="chat-admin-input-area">
        <input type="text" class="chat-admin-input" id="adminChatInput" placeholder="Ketik balasan...">
        <button class="admin-btn admin-btn-primary" id="adminChatSend">Kirim</button>
      </div>` : '<div class="empty-state" style="height:100%"><p>Pilih percakapan atau tunggu user mengirim pesan</p></div>'}
    </div>
  </div>`;
}

function profilePage() {
  const admin = Store.get('admin') || {};
  return `<div class="admin-header"><h1>Profil Admin</h1></div>
  <div class="data-card" style="max-width:500px"><div style="padding:var(--sp-6)">
    <div class="admin-form-group"><label class="admin-form-label">Nama</label><input class="admin-input" id="profName" value="${admin.name||''}"></div>
    <div class="admin-form-group"><label class="admin-form-label">Email</label><input class="admin-input" id="profEmail" value="${admin.email||''}"></div>
    <div class="admin-form-group"><label class="admin-form-label">Password Baru</label><input class="admin-input" id="profPass" type="password" placeholder="Kosongkan jika tidak diubah"></div>
    <button class="admin-btn admin-btn-primary admin-btn-lg" onclick="window.adminAction('saveProfile')">Simpan</button>
  </div></div>`;
}

function getPage() {
  switch(currentPage) {
    case 'dashboard': return dashboardPage();
    case 'services': return servicesPage();
    case 'packages': return packagesPage();
    case 'portfolio': return portfolioPage();
    case 'testimonials': return testimonialsPage();
    case 'inquiries': return inquiriesPage();
    case 'chat': return chatPage();
    case 'profile': return profilePage();
    default: return dashboardPage();
  }
}

function render() {
  const admin = Store.get('admin');
  if (!Store.isAdminLoggedIn()) {
    app.innerHTML = `<div class="admin-login"><div class="admin-login-card">
      <div style="margin-bottom:var(--sp-6)"><span class="logo-icon" style="display:inline-flex;width:48px;height:48px;font-size:24px;margin-bottom:var(--sp-4)">D</span></div>
      <h2>Admin Panel</h2><p>Masuk untuk mengelola website Dipta</p>
      <div class="admin-form-group"><input class="admin-input" id="loginEmail" placeholder="Email" value="Afrieljr16@gmail.com"></div>
      <div class="admin-form-group"><input class="admin-input" id="loginPass" type="password" placeholder="Password" value="admin123"></div>
      <button class="admin-btn admin-btn-primary admin-btn-lg" style="width:100%" id="adminLoginBtn">Masuk</button>
    </div></div>`;
    document.getElementById('adminLoginBtn')?.addEventListener('click', async () => {
      const e = document.getElementById('loginEmail').value;
      const p = document.getElementById('loginPass').value;

      // Try login via Supabase cloud database
      const result = await Store.adminLogin(e, p);
      if (result) {
        toast('Login berhasil!');
        render();
        return;
      }

      // Fallback: local check
      if (e === admin.email && p === admin.password) {
        Store.setAdmin(admin);
        toast('Login berhasil!');
        render();
      } else { toast('Email atau password salah','error'); }
    });
    return;
  }

  app.innerHTML = `<div class="admin-layout">${sidebar()}<main class="admin-main">${getPage()}</main></div>`;

  // Sidebar nav
  document.querySelectorAll('.sidebar-link[data-page]').forEach(el => {
    el.addEventListener('click', () => nav(el.dataset.page));
  });
  document.getElementById('adminLogoutBtn')?.addEventListener('click', () => { Store.clearAdmin(); render(); });

  // Chart
  if (currentPage === 'dashboard') initDashboardCharts();
  if (currentPage === 'chat') initAdminChat();
}

function initDashboardCharts() {
  import('https://cdn.jsdelivr.net/npm/chart.js@4.4.0/+esm').then(({ Chart, registerables }) => {
    Chart.register(...registerables);

    const darkGridOpts = {
      plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { size: 12 } } } },
      scales: {
        x: { ticks: { color: 'rgba(255,255,255,0.4)' }, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { ticks: { color: 'rgba(255,255,255,0.4)' }, grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true }
      }
    };
    const darkPieOpts = {
      plugins: { legend: { position: 'bottom', labels: { color: 'rgba(255,255,255,0.6)', padding: 16, font: { size: 12 } } } }
    };

    // 1. Message Trend (Line)
    const msgCanvas = document.getElementById('msgChart');
    if (msgCanvas) {
      new Chart(msgCanvas, {
        type: 'line',
        data: {
          labels: ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],
          datasets: [{ label: 'Pesan Masuk', data: [5,8,12,7,15,20,18,22,16,25,19,30],
            borderColor: '#B76E79', backgroundColor: 'rgba(183,110,121,0.1)', fill: true,
            tension: 0.4, pointRadius: 4, pointBackgroundColor: '#B76E79' }]
        },
        options: { responsive: true, maintainAspectRatio: false, ...darkGridOpts }
      });
    }

    // 2. Package Orders (Doughnut)
    const pkgCanvas = document.getElementById('packageChart');
    if (pkgCanvas) {
      const packages = Store.getAll('packages');
      const inquiries = Store.getAll('inquiries');
      const pkgLabels = packages.map(p => p.name);
      const pkgData = packages.map(p => inquiries.filter(i => i.package === p.name).length);
      const pkgColors = ['#60a5fa', '#B76E79', '#a78bfa', '#4ade80', '#fbbf24'];
      new Chart(pkgCanvas, {
        type: 'doughnut',
        data: {
          labels: pkgLabels,
          datasets: [{ data: pkgData, backgroundColor: pkgColors.slice(0, pkgLabels.length),
            borderColor: '#1a1a32', borderWidth: 3, hoverOffset: 8 }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: '60%', ...darkPieOpts }
      });
    }

    // 3. Rating Distribution (Bar)
    const ratingCanvas = document.getElementById('ratingChart');
    if (ratingCanvas) {
      const testimonials = Store.getAll('testimonials');
      const ratingDist = [1,2,3,4,5].map(r => testimonials.filter(t => t.rating === r).length);
      new Chart(ratingCanvas, {
        type: 'bar',
        data: {
          labels: ['⭐ 1','⭐ 2','⭐ 3','⭐ 4','⭐ 5'],
          datasets: [{ label: 'Jumlah', data: ratingDist,
            backgroundColor: ['#f87171','#fb923c','#fbbf24','#60a5fa','#4ade80'],
            borderRadius: 8, borderSkipped: false }]
        },
        options: { responsive: true, maintainAspectRatio: false, ...darkGridOpts,
          plugins: { ...darkGridOpts.plugins, legend: { display: false } },
          scales: { ...darkGridOpts.scales, y: { ...darkGridOpts.scales.y, ticks: { ...darkGridOpts.scales.y.ticks, stepSize: 1 } } }
        }
      });
    }


  });
}



let chatPollInterval = null;
let lastChatMsgCount = 0;

function initAdminChat() {
  const input = document.getElementById('adminChatInput');
  const sendBtn = document.getElementById('adminChatSend');
  const msgs = document.getElementById('adminChatMsgs');

  // Chat user selection
  document.querySelectorAll('.chat-user-item[data-chat]').forEach(el => {
    el.addEventListener('click', async () => {
      activeChatId = el.dataset.chat;
      const chat = Store.findById('chats', activeChatId);
      if (chat) {
        let updated = false;
        chat.messages.forEach(m => { if (m.sender === 'user' && !m.read) { m.read = true; updated = true; }});
        if (updated) {
          Store.update('chats', chat.id, { messages: chat.messages });
        }
      }
      render();
    });
  });

  if (!input || !sendBtn) return;

  // Track message count for polling
  const chats = Store.getAll('chats');
  const active = chats.find(c => c.id === activeChatId);
  if (active) lastChatMsgCount = active.messages.length;

  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function sendReply(text) {
    if (!text) return;
    const chat = Store.findById('chats', activeChatId);
    if (chat) {
      chat.messages.push({ sender:'admin', text, time: new Date().toISOString(), read:false });
      Store.update('chats', chat.id, { messages: chat.messages });
      lastChatMsgCount = chat.messages.length;
      window.dispatchEvent(new Event('chatUpdated'));
    }
    render();
    setTimeout(() => { const m = document.getElementById('adminChatMsgs'); if(m) m.scrollTop = m.scrollHeight; }, 50);
  }

  sendBtn.addEventListener('click', () => { sendReply(input.value.trim()); });
  input.addEventListener('keypress', e => { if(e.key==='Enter') sendReply(input.value.trim()); });
  if (msgs) msgs.scrollTop = msgs.scrollHeight;

  function updateChatUIFromData(chats) {
    if (!chats) chats = Store.getAll('chats');
    const active = chats.find(c => c.id === activeChatId);
    if (active && active.messages.length !== lastChatMsgCount) {
      lastChatMsgCount = active.messages.length;
      const msgsEl = document.getElementById('adminChatMsgs');
      if (msgsEl) {
        msgsEl.innerHTML = active.messages.map(m => `
          <div class="chat-admin-msg ${m.sender}">
            <div class="chat-admin-msg-bubble">${escapeHtml(m.text)}</div>
            <span class="chat-admin-msg-time">${new Date(m.time).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}</span>
          </div>
        `).join('');
        msgsEl.scrollTop = msgsEl.scrollHeight;
      }
    }

    const chatListEl = document.querySelector('.chat-admin-list');
    if (chatListEl) {
      const activeId = activeChatId;
      const listHtml = `
        <div class="chat-admin-list-header"><h4>Percakapan</h4></div>
        ${chats.length === 0 ? '<div style="padding:var(--sp-6);text-align:center;color:rgba(255,255,255,0.3);font-size:var(--fs-sm)">Belum ada percakapan</div>' : ''}
        ${chats.map(c => `
          <div class="chat-user-item ${c.id===activeId?'active':''}" data-chat="${c.id}">
            <div class="chat-user-avatar">${(c.userName||'U')[0]}</div>
            <div class="chat-user-info"><strong>${escapeHtml(c.userName||'User')}</strong><span>${escapeHtml(c.messages[c.messages.length-1]?.text||'')}</span></div>
            <button class="chat-user-del-btn" style="background:none;border:none;color:rgba(255,255,255,0.3);font-size:14px;padding:var(--sp-1);cursor:pointer;margin-left:var(--sp-2);z-index:2;" onclick="event.stopPropagation(); window.adminAction('delChat','${c.id}')" title="Hapus Percakapan">🗑️</button>
            ${c.messages.some(m=>m.sender==='user'&&!m.read)?'<div class="chat-user-unread"></div>':''}
          </div>
        `).join('')}
      `;

      if (chatListEl.innerHTML !== listHtml) {
        chatListEl.innerHTML = listHtml;
        chatListEl.querySelectorAll('.chat-user-item[data-chat]').forEach(el => {
          el.addEventListener('click', () => {
            activeChatId = el.dataset.chat;
            const chat = Store.findById('chats', activeChatId);
            if (chat) {
              let updated = false;
              chat.messages.forEach(m => { if (m.sender === 'user' && !m.read) { m.read = true; updated = true; }});
              if (updated) Store.update('chats', chat.id, { messages: chat.messages });
            }
            render();
          });
        });
      }
    }
  }

  // Poll for new user messages every 2.5 seconds from Supabase cloud database
  if (chatPollInterval) clearInterval(chatPollInterval);
  chatPollInterval = setInterval(async () => {
    if (currentPage !== 'chat') { clearInterval(chatPollInterval); return; }
    try {
      const dbChats = await Supabase.getAll('chats');
      if (dbChats) {
        const normalized = dbChats.map(r => (typeof r.messages === 'string' ? { ...r, messages: JSON.parse(r.messages) } : r));
        Store.set('chats', normalized);
        updateChatUIFromData(normalized);
        return;
      }
    } catch (e) {
      // Supabase fetch error
    }
    updateChatUIFromData(Store.getAll('chats'));
  }, 2500);
}

// Global admin actions
window.adminAction = (action, param) => {
  switch(action) {
    case 'delChat': {
      if (confirm(`Apakah Anda yakin ingin menghapus percakapan dengan ${Store.findById('chats', param)?.userName || 'pengguna ini'}?`)) {
        Store.delete('chats', param);
        if (activeChatId === param) activeChatId = null;
        toast('Percakapan dihapus');
        render();
      }
      break;
    }
    case 'delService': Store.delete('services', param); toast('Layanan dihapus'); render(); break;
    case 'delPackage': Store.delete('packages', param); toast('Paket dihapus'); render(); break;
    case 'delPortfolio': Store.delete('portfolio', param); toast('Portofolio dihapus'); render(); break;
    case 'delTestimonial': Store.delete('testimonials', param); toast('Testimoni dihapus'); render(); break;
    case 'delInquiry': Store.delete('inquiries', param); toast('Pesan dihapus'); render(); break;
    case 'markRead': Store.update('inquiries', param, { read: true }); toast('Ditandai dibaca'); render(); break;
    case 'viewTestimonial': {
      const t = Store.findById('testimonials', param);
      if (!t) break;
      const backdrop = document.createElement('div');
      backdrop.className = 'admin-modal-backdrop';
      backdrop.innerHTML = `<div class="admin-modal" style="width:550px">
        <div class="admin-modal-header"><h3>⭐ Detail Kritik & Saran</h3><button class="admin-btn admin-btn-ghost" id="modalClose">✕</button></div>
        <div class="admin-modal-body" style="display:grid;gap:var(--sp-4)">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-4)">
            <div><label class="admin-form-label">Nama Klien</label><div style="color:#fff;font-size:var(--fs-base);font-weight:600">${t.name}</div></div>
            <div><label class="admin-form-label">Tanggal</label><div style="color:rgba(255,255,255,0.5);font-size:var(--fs-sm)">${t.date || t.createdAt || '-'}</div></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-4)">
            <div><label class="admin-form-label">Paket</label><div>${t.package ? `<span class="admin-badge admin-badge-info" style="font-size:13px;padding:4px 14px">${t.package}</span>` : '-'}</div></div>
            <div><label class="admin-form-label">Rating</label><div>${'⭐'.repeat(t.rating)} (${t.rating}/5)</div></div>
          </div>
          <div><label class="admin-form-label">Status</label><div><span class="admin-badge ${t.status==='approved'?'admin-badge-success':'admin-badge-warning'}" style="font-size:13px;padding:4px 14px">${t.status==='approved'?'Disetujui':'Menunggu Review'}</span></div></div>
          <div><label class="admin-form-label">Kritik & Saran</label><div style="color:#fff;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:var(--radius-lg);padding:var(--sp-4);line-height:1.6;font-size:var(--fs-sm);white-space:pre-wrap;font-style:italic">"${t.text}"</div></div>
        </div>
        <div class="admin-modal-footer">
          ${t.status !== 'approved' ? `<button class="admin-btn admin-btn-success" id="modalApprove">✅ Setujui</button>` : `<button class="admin-btn admin-btn-warning" id="modalReject">⏸️ Tangguhkan</button>`}
          <button class="admin-btn admin-btn-ghost" id="modalCancel">Tutup</button>
        </div></div>`;
      document.body.appendChild(backdrop);
      requestAnimationFrame(() => backdrop.classList.add('active'));
      const close = () => { backdrop.classList.remove('active'); setTimeout(()=>backdrop.remove(),200); render(); };
      backdrop.querySelector('#modalClose').onclick = close;
      backdrop.querySelector('#modalCancel').onclick = close;
      backdrop.addEventListener('click', e => { if(e.target===backdrop) close(); });
      const approveBtn = backdrop.querySelector('#modalApprove');
      const rejectBtn = backdrop.querySelector('#modalReject');
      if (approveBtn) approveBtn.onclick = () => { Store.update('testimonials', param, { status:'approved' }); toast('Testimoni disetujui!'); close(); };
      if (rejectBtn) rejectBtn.onclick = () => { Store.update('testimonials', param, { status:'pending' }); toast('Testimoni ditangguhkan'); close(); };
      break;
    }
    case 'toggleTestimonial': {
      const t = Store.findById('testimonials', param);
      if(t) Store.update('testimonials', param, { status: t.status==='approved'?'pending':'approved' });
      toast('Status diperbarui'); render(); break;
    }
    case 'quickReply': {
      const chat = Store.findById('chats', activeChatId);
      if(chat) { 
        chat.messages.push({sender:'admin',text:param,time:new Date().toISOString(),read:false}); 
        Store.update('chats', chat.id, { messages: chat.messages }); 
        lastChatMsgCount = chat.messages.length; 
      }
      toast('Balasan terkirim'); render(); break;
    }
    case 'viewInquiry': {
      const inq = Store.findById('inquiries', param);
      if (!inq) break;
      // Mark as read
      if (!inq.read) Store.update('inquiries', param, { read: true });
      const backdrop = document.createElement('div');
      backdrop.className = 'admin-modal-backdrop';
      backdrop.innerHTML = `<div class="admin-modal" style="width:600px">
        <div class="admin-modal-header"><h3>📩 Detail Pesan</h3><button class="admin-btn admin-btn-ghost" id="modalClose">✕</button></div>
        <div class="admin-modal-body" style="display:grid;gap:var(--sp-4)">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-4)">
            <div><label class="admin-form-label">Nama Lengkap</label><div style="color:#fff;font-size:var(--fs-base);font-weight:600">${inq.name}</div></div>
            <div><label class="admin-form-label">Email</label><div style="color:var(--clr-primary-300)">${inq.email}</div></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-4)">
            <div><label class="admin-form-label">No. Telepon</label><div style="color:#fff">${inq.phone || '-'}</div></div>
            <div><label class="admin-form-label">Tanggal Pernikahan</label><div style="color:#fff">${inq.weddingDate || '-'}</div></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-4)">
            <div><label class="admin-form-label">Paket yang Diminati</label><div>${inq.package ? `<span class="admin-badge admin-badge-info" style="font-size:13px;padding:4px 14px">${inq.package}</span>` : '-'}</div></div>
            <div><label class="admin-form-label">Waktu Kirim</label><div style="color:rgba(255,255,255,0.5);font-size:var(--fs-sm)">${new Date(inq.createdAt).toLocaleString('id-ID')}</div></div>
          </div>
          <div><label class="admin-form-label">Pesan</label><div style="color:#fff;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:var(--radius-lg);padding:var(--sp-4);line-height:1.6;font-size:var(--fs-sm);white-space:pre-wrap">${inq.message}</div></div>
        </div>
        <div class="admin-modal-footer">
          <a href="https://wa.me/62${(inq.phone||'').replace(/^0/,'')}" target="_blank" class="admin-btn admin-btn-primary" style="background:#25D366">💬 WhatsApp</a>
          <button class="admin-btn admin-btn-ghost" id="modalCancel">Tutup</button>
        </div></div>`;
      document.body.appendChild(backdrop);
      requestAnimationFrame(() => backdrop.classList.add('active'));
      const close = () => { backdrop.classList.remove('active'); setTimeout(()=>backdrop.remove(),200); render(); };
      backdrop.querySelector('#modalClose').onclick = close;
      backdrop.querySelector('#modalCancel').onclick = close;
      backdrop.addEventListener('click', e => { if(e.target===backdrop) close(); });
      break;
    }
    case 'saveProfile': {
      const n = document.getElementById('profName')?.value;
      const e = document.getElementById('profEmail')?.value;
      const p = document.getElementById('profPass')?.value;
      const updates = {};
      if(n) updates.name = n;
      if(e) updates.email = e;
      if(p) updates.password = p;

      // Save to Supabase cloud + localStorage
      Store.updateAdminProfile(Store.get('admin')?.id || '1', updates)
        .then(() => toast('Profil diperbarui & tersimpan ke cloud ☁️'))
        .catch(() => toast('Profil diperbarui (offline)'));
      break;
    }
    case 'addService': showFormModal('Tambah Layanan', [
      {name:'title',label:'Nama Layanan',type:'text'},
      {name:'shortDesc',label:'Deskripsi Singkat',type:'text'},
      {name:'description',label:'Deskripsi Lengkap',type:'textarea'},
      {name:'image',label:'Upload Gambar',type:'file'}
    ], data => { Store.create('services',{...data,icon:'sparkles'}); toast('Layanan ditambahkan'); render(); }); break;
    case 'editService': { const s=Store.findById('services',param); if(s) showFormModal('Edit Layanan',[
      {name:'title',label:'Nama',type:'text',value:s.title},
      {name:'shortDesc',label:'Deskripsi Singkat',type:'text',value:s.shortDesc},
      {name:'description',label:'Deskripsi',type:'textarea',value:s.description},
      {name:'image',label:'Upload Gambar',type:'file',value:s.image}
    ], data => { Store.update('services',param,data); toast('Layanan diperbarui'); render(); }); break; }
    case 'addPackage': showFormModal('Tambah Paket',[
      {name:'name',label:'Nama Paket',type:'text'},
      {name:'priceLabel',label:'Harga (tampilan)',type:'text'},
      {name:'price',label:'Harga (angka)',type:'number'},
      {name:'features',label:'Fitur (pisahkan dengan enter)',type:'textarea'}
    ], data => { data.features=data.features.split('\n').filter(f=>f.trim()); data.price=Number(data.price); Store.create('packages',data); toast('Paket ditambahkan'); render(); }); break;
    case 'editPackage': { const p=Store.findById('packages',param); if(p) showFormModal('Edit Paket',[
      {name:'name',label:'Nama',type:'text',value:p.name},
      {name:'priceLabel',label:'Harga (tampilan)',type:'text',value:p.priceLabel},
      {name:'price',label:'Harga (angka)',type:'number',value:p.price},
      {name:'features',label:'Fitur',type:'textarea',value:(p.features||[]).join('\n')}
    ], data => { data.features=data.features.split('\n').filter(f=>f.trim()); data.price=Number(data.price); Store.update('packages',param,data); toast('Paket diperbarui'); render(); }); break; }
    case 'addPortfolio': showFormModal('Tambah Portofolio',[
      {name:'title',label:'Judul',type:'text'},
      {name:'category',label:'Kategori (wedding/prewedding/engagement/reception)',type:'text'},
      {name:'image',label:'Upload Gambar',type:'file'},
      {name:'description',label:'Deskripsi',type:'textarea'}
    ], data => { data.images=[data.image]; Store.create('portfolio',data); toast('Portofolio ditambahkan'); render(); }); break;
    case 'editPortfolio': { const p=Store.findById('portfolio',param); if(p) showFormModal('Edit Portofolio',[
      {name:'title',label:'Judul',type:'text',value:p.title},
      {name:'category',label:'Kategori',type:'text',value:p.category},
      {name:'image',label:'Upload Gambar',type:'file',value:p.image},
      {name:'description',label:'Deskripsi',type:'textarea',value:p.description}
    ], data => { data.images=[data.image]; Store.update('portfolio',param,data); toast('Portofolio diperbarui'); render(); }); break; }
  }
};

function processImageFile(file, maxWidth = 1000, maxHeight = 1000, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(e.target.result);
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function showFormModal(title, fields, onSubmit) {
  const backdrop = document.createElement('div');
  backdrop.className = 'admin-modal-backdrop';
  backdrop.innerHTML = `<div class="admin-modal">
    <div class="admin-modal-header"><h3>${title}</h3><button class="admin-btn admin-btn-ghost" id="modalClose">✕</button></div>
    <div class="admin-modal-body">
      ${fields.map(f => {
        let inputHtml = '';
        if (f.type === 'textarea') {
          inputHtml = `<textarea class="admin-input" name="${f.name}">${f.value||''}</textarea>`;
        } else if (f.type === 'file') {
          inputHtml = `
            <input class="admin-input" type="file" name="${f.name}" accept="image/*">
            <div style="font-size:11px;color:rgba(255,255,255,0.5);margin-top:6px;margin-bottom:2px">Atau gunakan URL Gambar (opsional):</div>
            <input class="admin-input" type="text" name="${f.name}_url" placeholder="https://images.unsplash.com/... atau URL gambar" value="${f.value && !f.value.startsWith('data:') ? f.value : ''}">
            <div id="${f.name}_preview_wrap" style="margin-top:8px;${f.value ? '' : 'display:none;'}">
              <img id="${f.name}_preview_img" src="${f.value||''}" height="60" style="border-radius:6px;max-width:120px;object-fit:cover;border:1px solid rgba(255,255,255,0.2)">
            </div>
            <input type="hidden" name="${f.name}_old" value="${f.value||''}">
          `;
        } else {
          inputHtml = `<input class="admin-input" type="${f.type}" name="${f.name}" value="${f.value||''}">`;
        }
        return `<div class="admin-form-group"><label class="admin-form-label">${f.label}</label>${inputHtml}</div>`;
      }).join('')}
    </div>
    <div class="admin-modal-footer">
      <button class="admin-btn admin-btn-ghost" id="modalCancel">Batal</button>
      <button class="admin-btn admin-btn-primary" id="modalSave">Simpan</button>
    </div></div>`;
  document.body.appendChild(backdrop);
  requestAnimationFrame(() => backdrop.classList.add('active'));

  // Live preview for image selection
  fields.forEach(f => {
    if (f.type === 'file') {
      const fileInp = backdrop.querySelector(`[name="${f.name}"]`);
      const urlInp = backdrop.querySelector(`[name="${f.name}_url"]`);
      const prevWrap = backdrop.querySelector(`#${f.name}_preview_wrap`);
      const prevImg = backdrop.querySelector(`#${f.name}_preview_img`);

      if (fileInp && prevWrap && prevImg) {
        fileInp.addEventListener('change', () => {
          if (fileInp.files && fileInp.files[0]) {
            const tempUrl = URL.createObjectURL(fileInp.files[0]);
            prevImg.src = tempUrl;
            prevWrap.style.display = 'block';
          }
        });
      }
      if (urlInp && prevWrap && prevImg) {
        urlInp.addEventListener('input', () => {
          if (urlInp.value.trim()) {
            prevImg.src = urlInp.value.trim();
            prevWrap.style.display = 'block';
          }
        });
      }
    }
  });

  const close = () => { backdrop.classList.remove('active'); setTimeout(()=>backdrop.remove(),200); };
  backdrop.querySelector('#modalClose').onclick = close;
  backdrop.querySelector('#modalCancel').onclick = close;
  backdrop.addEventListener('click', e => { if(e.target===backdrop) close(); });
  
  backdrop.querySelector('#modalSave').onclick = async () => {
    const data = {};
    const saveBtn = backdrop.querySelector('#modalSave');
    const oldText = saveBtn.innerText;
    saveBtn.innerText = 'Menyimpan...';
    saveBtn.disabled = true;

    for (const f of fields) {
      if (f.type === 'file') {
        const fileInput = backdrop.querySelector(`[name="${f.name}"]`);
        const urlInput = backdrop.querySelector(`[name="${f.name}_url"]`);
        const oldVal = backdrop.querySelector(`[name="${f.name}_old"]`)?.value || '';

        if (fileInput && fileInput.files && fileInput.files[0]) {
          let uploadedUrl = null;
          try {
            const formData = new FormData();
            formData.append('image', fileInput.files[0]);
            const res = await fetch('/api/upload', { method: 'POST', body: formData });
            const ct = res.headers.get('content-type') || '';
            if (res.ok && ct.includes('application/json')) {
              const result = await res.json();
              uploadedUrl = result.url;
            }
          } catch (e) {
            // Backend upload not available (e.g. Netlify)
          }

          if (uploadedUrl) {
            data[f.name] = uploadedUrl;
            toast('Gambar berhasil di-upload!', 'success');
          } else {
            // Fallback to local Base64/DataURL via canvas compression
            try {
              const dataUrl = await processImageFile(fileInput.files[0]);
              data[f.name] = dataUrl;
              toast('Gambar berhasil diproses!', 'success');
            } catch (err) {
              console.warn('Image processing fallback error:', err);
              data[f.name] = oldVal;
              toast('Gagal memproses file gambar', 'error');
            }
          }
        } else if (urlInput && urlInput.value.trim()) {
          data[f.name] = urlInput.value.trim();
          toast('URL gambar disimpan', 'success');
        } else {
          data[f.name] = oldVal;
        }
      } else {
        data[f.name] = backdrop.querySelector(`[name="${f.name}"]`).value;
      }
    }
    
    saveBtn.innerText = oldText;
    saveBtn.disabled = false;
    onSubmit(data);
    close();
  };
}

// Cross-tab real-time listener (when user sends message/inquiry on main site)
window.addEventListener('storage', e => {
  if (e.key === 'dipta_chats' || e.key === Store._key('chats')) {
    if (currentPage === 'chat') {
      const chats = Store.getAll('chats');
      const active = chats.find(c => c.id === activeChatId);
      const msgsEl = document.getElementById('adminChatMsgs');
      if (active && msgsEl) {
        msgsEl.innerHTML = active.messages.map(m => `
          <div class="chat-admin-msg ${m.sender}">
            <div class="chat-admin-msg-bubble">${m.text}</div>
            <span class="chat-admin-msg-time">${new Date(m.time).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}</span>
          </div>
        `).join('');
        msgsEl.scrollTop = msgsEl.scrollHeight;
      }
    }
  }
  if (e.key === 'dipta_inquiries' || e.key === Store._key('inquiries')) {
    if (currentPage === 'inquiries' || currentPage === 'dashboard') {
      render();
    }
  }
});

await Store.syncWithBackend();
render();


