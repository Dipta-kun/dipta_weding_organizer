import { Store } from '../store.js';
import { initReveal } from '../utils.js';

export function renderServices() {
  const services = Store.getAll('services');
  const packages = Store.getAll('packages');

  return `
  <section class="page-hero page-hero-services">
    <div class="page-hero-overlay"></div>
    <div class="container page-hero-content">
      <span class="section-badge" style="color:#fff;background:rgba(255,255,255,0.15)">✦ Layanan & Paket</span>
      <h1>Layanan Kami</h1>
      <p>Solusi pernikahan lengkap untuk hari terbaik dalam hidup Anda</p>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Layanan</span>
        <h2>Semua Layanan Pernikahan</h2>
        <span class="divider"></span>
      </div>
      <div class="services-list">
        ${services.map((s, i) => `
        <div class="service-row ${i % 2 ? 'reverse' : ''} reveal">
          <div class="service-row-img" style="background-image:url('${s.image}')"></div>
          <div class="service-row-body">
            <div class="service-icon-wrap">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
            </div>
            <h3>${s.title}</h3>
            <p>${s.description}</p>
            <a href="#/contact" class="btn btn-outline">Konsultasi Gratis</a>
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section-alt" id="packagesSection">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Paket Pernikahan</span>
        <h2>Pilih Paket Terbaik</h2>
        <span class="divider"></span>
        <p>Setiap paket dirancang khusus untuk memenuhi kebutuhan pernikahan impian Anda</p>
      </div>
      <div class="packages-grid">
        ${packages.map((pkg, i) => `
        <div class="package-card ${pkg.popular ? 'popular' : ''} reveal reveal-delay-${i + 1}">
          ${pkg.popular ? '<div class="package-ribbon">Most Popular</div>' : ''}
          <div class="package-header">
            <h4>${pkg.name}</h4>
            <div class="package-price">${pkg.priceLabel}</div>
            <p class="package-desc">${pkg.name === 'Silver' ? 'Paket esensial untuk pernikahan intimate' : pkg.name === 'Gold' ? 'Paket terpopuler dengan layanan lengkap' : 'Pengalaman pernikahan mewah tanpa batas'}</p>
          </div>
          <ul class="package-features">
            ${pkg.features.map(f => `<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>${f}</li>`).join('')}
          </ul>
          <button class="btn ${pkg.popular ? 'btn-primary' : 'btn-outline'} btn-lg" style="width:100%" onclick="window.selectPackage('${pkg.id}')">Pilih Paket</button>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

export function initServices() {
  initReveal();
  window.selectPackage = (pkgId) => {
    if (!Store.isLoggedIn()) {
      sessionStorage.setItem('pendingPackage', pkgId);
      location.hash = '/login';
    } else {
      location.hash = '/contact?package=' + pkgId;
    }
  };
}
