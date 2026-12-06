import { Store } from '../store.js';
import { initReveal } from '../utils.js';

export function renderPortfolio() {
  const items = Store.getAll('portfolio');
  const categories = ['all', 'wedding', 'prewedding', 'engagement', 'reception'];

  return `
  <section class="page-hero page-hero-portfolio">
    <div class="page-hero-overlay"></div>
    <div class="container page-hero-content">
      <span class="section-badge" style="color:#fff;background:rgba(255,255,255,0.15)">✦ Portofolio</span>
      <h1>Galeri Kami</h1>
      <p>Momen-momen indah yang telah kami abadikan</p>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="portfolio-filters" id="portfolioFilters">
        ${categories.map(c => `<button class="filter-btn ${c === 'all' ? 'active' : ''}" data-filter="${c}">${c === 'all' ? 'Semua' : c.charAt(0).toUpperCase() + c.slice(1)}</button>`).join('')}
      </div>
      <div class="portfolio-grid" id="portfolioGrid">
        ${items.map((p, i) => `
        <div class="portfolio-item reveal" data-category="${p.category}" onclick="window.openLightbox(${i})">
          <img src="${p.image}" alt="${p.title}" loading="lazy"/>
          <div class="portfolio-overlay">
            <span class="badge badge-primary">${p.category}</span>
            <h5>${p.title}</h5>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/><path d="M11 8v6M8 11h6"/></svg>
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <!-- Lightbox -->
  <div class="lightbox" id="lightbox">
    <button class="lightbox-close" id="lbClose"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    <button class="lightbox-nav lb-prev" id="lbPrev"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg></button>
    <button class="lightbox-nav lb-next" id="lbNext"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg></button>
    <div class="lightbox-content">
      <img id="lbImg" src="" alt=""/>
      <div class="lightbox-caption" id="lbCaption"></div>
    </div>
    <div class="lightbox-counter" id="lbCounter"></div>
  </div>`;
}

export function initPortfolio() {
  initReveal();
  const items = Store.getAll('portfolio');
  const grid = document.getElementById('portfolioGrid');

  // Filter
  document.getElementById('portfolioFilters')?.addEventListener('click', e => {
    if (!e.target.classList.contains('filter-btn')) return;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    const filter = e.target.dataset.filter;
    grid?.querySelectorAll('.portfolio-item').forEach(el => {
      const show = filter === 'all' || el.dataset.category === filter;
      el.style.display = show ? '' : 'none';
      if (show) { el.classList.remove('revealed'); requestAnimationFrame(() => el.classList.add('revealed')); }
    });
  });

  // Lightbox
  let currentIdx = 0;
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbCounter = document.getElementById('lbCounter');

  function showSlide(idx) {
    currentIdx = idx;
    const item = items[idx];
    if (!item) return;
    lbImg.src = item.images?.[0] || item.image;
    lbCaption.textContent = item.title;
    lbCounter.textContent = `${idx + 1} / ${items.length}`;
  }

  window.openLightbox = (idx) => {
    showSlide(idx);
    lb.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  document.getElementById('lbClose')?.addEventListener('click', () => {
    lb.classList.remove('active');
    document.body.style.overflow = '';
  });

  document.getElementById('lbPrev')?.addEventListener('click', () => showSlide((currentIdx - 1 + items.length) % items.length));
  document.getElementById('lbNext')?.addEventListener('click', () => showSlide((currentIdx + 1) % items.length));

  lb?.addEventListener('click', e => { if (e.target === lb) { lb.classList.remove('active'); document.body.style.overflow = ''; } });

  document.addEventListener('keydown', e => {
    if (!lb?.classList.contains('active')) return;
    if (e.key === 'Escape') { lb.classList.remove('active'); document.body.style.overflow = ''; }
    if (e.key === 'ArrowLeft') showSlide((currentIdx - 1 + items.length) % items.length);
    if (e.key === 'ArrowRight') showSlide((currentIdx + 1) % items.length);
  });
}
