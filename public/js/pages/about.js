import { Store } from '../store.js';
import { initReveal } from '../utils.js';

export function renderAbout() {
  const company = Store.get('company') || {};
  const team = company.team || [];

  return `
  <section class="page-hero page-hero-about">
    <div class="page-hero-overlay"></div>
    <div class="container page-hero-content">
      <span class="section-badge" style="color:#fff;background:rgba(255,255,255,0.15)">✦ Tentang Kami</span>
      <h1>Kisah Dipta</h1>
      <p>Mengenal lebih dekat tim di balik pernikahan impian Anda</p>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="about-story reveal">
        <div class="about-story-text">
          <span class="section-badge">✦ Sejarah Kami</span>
          <h2>Perjalanan Kami Sejak ${company.founded || '2018'}</h2>
          <p>${company.description || ''}</p>
          <p>Berawal dari passion mendalam terhadap dunia pernikahan, Dipta didirikan dengan satu misi: mewujudkan pernikahan impian setiap pasangan. Sejak berdiri, kami telah dipercaya oleh lebih dari 500 pasangan untuk menangani hari terpenting dalam hidup mereka.</p>
          <p>Dengan tim profesional yang berpengalaman dan jaringan vendor terpercaya, Dipta terus berinovasi menghadirkan konsep pernikahan yang unik, elegan, dan tak terlupakan.</p>
        </div>
        <div class="about-story-img">
          <div class="about-img-wrapper">
            <div class="about-img" style="background-image:url('https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=700&fit=crop')"></div>
            <div class="about-img-accent"></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-alt">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Visi & Misi</span>
        <h2>Arah & Tujuan Kami</h2>
        <span class="divider"></span>
      </div>
      <div class="vision-mission-grid">
        <div class="vm-card reveal reveal-delay-1">
          <div class="vm-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
          </div>
          <h4>Visi</h4>
          <p>${company.vision || ''}</p>
        </div>
        <div class="vm-card reveal reveal-delay-2">
          <div class="vm-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <h4>Misi</h4>
          <ul class="mission-list">
            ${(company.mission || []).map(m => `<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>${m}</li>`).join('')}
          </ul>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Tim Kami</span>
        <h2>Tim Profesional Dipta</h2>
        <span class="divider"></span>
        <p>Orang-orang berbakat di balik setiap pernikahan sempurna</p>
      </div>
      <div class="team-grid">
        ${team.map((m, i) => `
        <div class="team-card reveal reveal-delay-${i % 4 + 1}">
          <div class="team-avatar"><span>${m.avatar}</span></div>
          <h5>${m.name}</h5>
          <span class="team-role">${m.role}</span>
          <p>${m.bio}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section-alt">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Milestone</span>
        <h2>Perjalanan Kami</h2>
        <span class="divider"></span>
      </div>
      <div class="timeline reveal">
        <div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><h5>2018</h5><p>Dipta didirikan di Jakarta dengan tim kecil beranggotakan 3 orang</p></div></div>
        <div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><h5>2019</h5><p>Berhasil menangani 50 pernikahan dan memperluas jaringan vendor</p></div></div>
        <div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><h5>2020</h5><p>Adaptasi dengan intimate wedding dan virtual wedding selama pandemi</p></div></div>
        <div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><h5>2021</h5><p>Meluncurkan layanan destination wedding dan pre-wedding tour</p></div></div>
        <div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><h5>2023</h5><p>Meraih penghargaan Best Wedding Organizer dan menangani 500+ pernikahan</p></div></div>
        <div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><h5>2024</h5><p>Ekspansi ke Bali dan Yogyakarta, menghadirkan layanan premium nationwide</p></div></div>
      </div>
    </div>
  </section>`;
}

export function initAbout() { initReveal(); }
