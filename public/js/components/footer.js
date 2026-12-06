import { Store } from '../store.js';

export function renderFooter() {
  const company = Store.get('company') || {};
  return `
  <footer class="footer">
    <div class="footer-wave">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,70 L1440,0 L0,0 Z" fill="var(--clr-white)"/></svg>
    </div>
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <div class="footer-logo"><span class="logo-icon">D</span> Dipta</div>
          <p>${company.description || 'Wedding organizer profesional.'}</p>
          <div class="footer-socials">
            <a href="https://instagram.com/${company.instagram || ''}" target="_blank" class="social-link" aria-label="Instagram"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><circle cx="17.5" cy="6.5" r="1.5" fill="currentColor"/></svg></a>
            <a href="https://wa.me/${company.whatsapp || ''}" target="_blank" class="social-link" aria-label="WhatsApp"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg></a>
            <a href="#" class="social-link" aria-label="TikTok"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg></a>
            <a href="#" class="social-link" aria-label="YouTube"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.1c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg></a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Menu</h4>
          <ul>
            <li><a href="#/">Beranda</a></li>
            <li><a href="#/about">Tentang Kami</a></li>
            <li><a href="#/services">Layanan & Paket</a></li>
            <li><a href="#/portfolio">Portofolio</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Layanan</h4>
          <ul>
            <li><a href="#/services">Wedding Planning</a></li>
            <li><a href="#/services">Decoration</a></li>
            <li><a href="#/services">Photography</a></li>
            <li><a href="#/services">Catering</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Kontak</h4>
          <ul>
            <li>${company.phone || ''}</li>
            <li>${company.email || ''}</li>
            <li>${company.address || ''}</li>
            <li>${company.hours || ''}</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <p>&copy; ${new Date().getFullYear()} Dipta Wedding Organizer. All rights reserved.</p>
        <a href="/admin" style="font-size:12px;color:rgba(255,255,255,0.4);text-decoration:none;display:inline-flex;align-items:center;gap:4px">
          <span>🔒</span> <span>Panel Admin</span>
        </a>
      </div>
    </div>
  </footer>`;
}
