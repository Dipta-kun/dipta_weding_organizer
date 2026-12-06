import { Store } from '../store.js';
import { starsHTML, initReveal } from '../utils.js';

export function renderHome() {
  const services = Store.getAll('services').slice(0, 6);
  const packages = Store.getAll('packages');
  const portfolio = Store.getAll('portfolio').slice(0, 6);
  const testimonials = Store.getAll('testimonials').filter(t => t.status === 'approved');

  return `
  <!-- HERO -->
  <section class="hero" id="hero">
    <div class="hero-bg"></div>
    <div class="hero-overlay"></div>
    <div class="hero-particles" id="heroParticles"></div>
    <div class="container hero-content">
      <span class="hero-badge">✦ Wedding Organizer Premium</span>
      <h1 class="hero-title">Crafting Your<br><span class="text-gradient">Perfect Wedding</span><br>Story</h1>
      <p class="hero-subtitle">Wujudkan pernikahan impian Anda bersama Dipta. Dari konsep hingga eksekusi, kami hadirkan momen tak terlupakan dengan sentuhan elegan dan profesional.</p>
      <div class="hero-cta">
        <a href="#/services" class="btn btn-primary btn-lg">Lihat Layanan <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>
        <a href="#/portfolio" class="btn btn-outline btn-lg" style="border-color:rgba(255,255,255,0.4);color:#fff">Portofolio</a>
      </div>
      <div class="hero-stats">
        <div class="hero-stat"><span class="stat-number">500+</span><span class="stat-label">Pernikahan</span></div>
        <div class="hero-stat-divider"></div>
        <div class="hero-stat"><span class="stat-number">98%</span><span class="stat-label">Kepuasan Klien</span></div>
        <div class="hero-stat-divider"></div>
        <div class="hero-stat"><span class="stat-number">6+</span><span class="stat-label">Tahun Pengalaman</span></div>
      </div>
    </div>
    <div class="hero-scroll">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
    </div>
  </section>

  <!-- SERVICES -->
  <section class="section" id="homeServices">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Layanan Kami</span>
        <h2>Layanan Pernikahan Lengkap</h2>
        <span class="divider"></span>
        <p>Setiap detail pernikahan Anda kami tangani dengan penuh perhatian dan profesionalisme</p>
      </div>
      <div class="services-grid">
        ${services.map((s, i) => `
        <div class="service-card reveal reveal-delay-${i % 3 + 1}">
          <div class="service-card-img" style="background-image:url('${s.image}')"></div>
          <div class="service-card-body">
            <div class="service-icon-wrap"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg></div>
            <h5>${s.title}</h5>
            <p>${s.shortDesc}</p>
          </div>
        </div>`).join('')}
      </div>
      <div class="text-center" style="margin-top:var(--sp-10)">
        <a href="#/services" class="btn btn-outline">Lihat Semua Layanan</a>
      </div>
    </div>
  </section>

  <!-- PACKAGES -->
  <section class="section section-alt" id="homePackages">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Paket Pernikahan</span>
        <h2>Pilih Paket Terbaik Anda</h2>
        <span class="divider"></span>
        <p>Tiga paket eksklusif yang dirancang untuk memenuhi setiap kebutuhan dan budget</p>
      </div>
      <div class="packages-grid">
        ${packages.map((pkg, i) => `
        <div class="package-card ${pkg.popular ? 'popular' : ''} reveal reveal-delay-${i + 1}">
          ${pkg.popular ? '<div class="package-ribbon">Most Popular</div>' : ''}
          <div class="package-header">
            <h4>${pkg.name}</h4>
            <div class="package-price">${pkg.priceLabel}</div>
          </div>
          <ul class="package-features">
            ${pkg.features.map(f => `<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> ${f}</li>`).join('')}
          </ul>
          <button class="btn ${pkg.popular ? 'btn-primary' : 'btn-outline'} btn-lg" style="width:100%" onclick="window.selectPackage('${pkg.id}')">Pilih Paket</button>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <!-- PORTFOLIO -->
  <section class="section" id="homePortfolio">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Portofolio</span>
        <h2>Karya Terbaik Kami</h2>
        <span class="divider"></span>
        <p>Galeri momen-momen indah yang telah kami ciptakan bersama klien kami</p>
      </div>
      <div class="portfolio-grid-home">
        ${portfolio.map((p, i) => `
        <div class="portfolio-item reveal reveal-delay-${i % 3 + 1}" style="background-image:url('${p.image}')">
          <div class="portfolio-overlay">
            <span class="badge badge-primary">${p.category}</span>
            <h5>${p.title}</h5>
          </div>
        </div>`).join('')}
      </div>
      <div class="text-center" style="margin-top:var(--sp-10)">
        <a href="#/portfolio" class="btn btn-outline">Lihat Semua</a>
      </div>
    </div>
  </section>

  <!-- TESTIMONIALS -->
  <section class="section section-alt" id="homeTestimonials">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Testimoni</span>
        <h2>Kata Mereka Tentang Kami</h2>
        <span class="divider"></span>
      </div>
      <div class="testimonial-carousel reveal" id="testimonialCarousel">
        <div class="carousel-track" id="carouselTrack">
          ${testimonials.map(t => `
          <div class="testimonial-slide">
            <div class="testimonial-card-home">
              <div class="testimonial-quote">"</div>
              <p>${t.text}</p>
              ${starsHTML(t.rating)}
              <div class="testimonial-author">
                <div class="testimonial-avatar">${t.avatar}</div>
                <div>
                  <strong>${t.name}</strong>
                  <span>Paket ${t.package}</span>
                </div>
              </div>
            </div>
          </div>`).join('')}
        </div>
        <div class="carousel-controls">
          <button class="carousel-btn prev" id="carPrev"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg></button>
          <div class="carousel-dots" id="carDots"></div>
          <button class="carousel-btn next" id="carNext"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg></button>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="cta-section">
    <div class="container">
      <div class="cta-content reveal">
        <h2>Siap Mewujudkan Pernikahan Impian?</h2>
        <p>Konsultasikan rencana pernikahan Anda dengan tim profesional kami. Gratis!</p>
        <a href="#/contact" class="btn btn-primary btn-lg">Hubungi Kami Sekarang</a>
      </div>
    </div>
  </section>`;
}

export function initHome() {
  initReveal();
  initCarousel();
  initParticles();

  window.selectPackage = (pkgId) => {
    if (!Store.isLoggedIn()) {
      sessionStorage.setItem('pendingPackage', pkgId);
      location.hash = '/login';
    } else {
      location.hash = '/contact?package=' + pkgId;
    }
  };
}

function initCarousel() {
  const track = document.getElementById('carouselTrack');
  const dotsC = document.getElementById('carDots');
  if (!track || !dotsC) return;

  const slides = track.querySelectorAll('.testimonial-slide');
  const total = slides.length;
  let current = 0;
  let perView = window.innerWidth > 1024 ? 3 : window.innerWidth > 640 ? 2 : 1;

  function getPerView() {
    return window.innerWidth > 1024 ? 3 : window.innerWidth > 640 ? 2 : 1;
  }

  const maxIndex = () => Math.max(0, total - getPerView());

  function update() {
    perView = getPerView();
    const pct = (100 / perView) * current;
    track.style.transform = `translateX(-${pct}%)`;
    dotsC.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
  }

  // Build dots
  function buildDots() {
    dotsC.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const dot = document.createElement('button');
      dot.className = `dot ${i === 0 ? 'active' : ''}`;
      dot.addEventListener('click', () => { current = i; update(); });
      dotsC.appendChild(dot);
    }
  }
  buildDots();

  document.getElementById('carPrev')?.addEventListener('click', () => { current = Math.max(0, current - 1); update(); });
  document.getElementById('carNext')?.addEventListener('click', () => { current = Math.min(maxIndex(), current + 1); update(); });

  // Auto play
  let autoplay = setInterval(() => { current = current >= maxIndex() ? 0 : current + 1; update(); }, 5000);
  track.parentElement?.addEventListener('mouseenter', () => clearInterval(autoplay));
  track.parentElement?.addEventListener('mouseleave', () => {
    autoplay = setInterval(() => { current = current >= maxIndex() ? 0 : current + 1; update(); }, 5000);
  });

  window.addEventListener('resize', () => { buildDots(); update(); });
}

function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*5}s;animation-duration:${3+Math.random()*4}s;width:${2+Math.random()*4}px;height:${2+Math.random()*4}px;opacity:${0.2+Math.random()*0.4}`;
    container.appendChild(p);
  }
}
