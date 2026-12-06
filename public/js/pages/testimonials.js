import { Store } from '../store.js';
import { starsHTML, initReveal, showToast } from '../utils.js';

export function renderTestimonials() {
  const all = Store.getAll('testimonials').filter(t => t.status === 'approved');
  const user = Store.getUser();
  const packages = Store.getAll('packages');

  return `
  <section class="page-hero page-hero-testimonials">
    <div class="page-hero-overlay"></div>
    <div class="container page-hero-content">
      <span class="section-badge" style="color:#fff;background:rgba(255,255,255,0.15)">✦ Testimoni</span>
      <h1>Apa Kata Klien Kami</h1>
      <p>Pengalaman nyata dari pasangan yang telah mempercayakan hari istimewanya kepada Dipta</p>
    </div>
  </section>

  <!-- WRITE REVIEW SECTION -->
  <section class="section section-alt" id="reviewSection">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Kritik & Saran</span>
        <h2>Bagikan Pengalaman Anda</h2>
        <span class="divider"></span>
        <p>Ceritakan pengalaman Anda bersama Dipta. Kritik dan saran Anda sangat berarti bagi kami.</p>
      </div>

      ${user ? `
      <div class="review-form-wrapper reveal">
        <div class="review-form-card">
          <div class="review-form-header">
            <div class="review-form-avatar">${user.name.charAt(0).toUpperCase()}</div>
            <div>
              <strong>${user.name}</strong>
              <span>Menulis sebagai klien</span>
            </div>
          </div>
          <form id="reviewForm" class="review-form">
            <div class="form-group">
              <label class="form-label">Rating Keseluruhan *</label>
              <div class="star-rating-input" id="starRatingInput">
                ${[1,2,3,4,5].map(i => `
                <button type="button" class="star-btn" data-rating="${i}" aria-label="Rating ${i}">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                </button>`).join('')}
                <input type="hidden" name="rating" id="ratingValue" value="0">
                <span class="rating-label" id="ratingLabel">Pilih rating</span>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Paket yang Digunakan</label>
              <select class="form-input" name="package">
                <option value="">-- Pilih Paket --</option>
                ${packages.map(p => `<option value="${p.name}">${p.name} - ${p.priceLabel}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Kritik & Saran Anda *</label>
              <textarea class="form-input" name="text" required placeholder="Bagikan pengalaman, kritik, atau saran Anda tentang layanan Dipta..." rows="4"></textarea>
            </div>
            <div class="review-form-footer">
              <p class="review-notice">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                Kritik & saran Anda akan ditinjau oleh admin sebelum ditampilkan.
              </p>
              <button type="submit" class="btn btn-primary btn-lg" id="submitReviewBtn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                Kirim Kritik & Saran
              </button>
            </div>
          </form>
        </div>
      </div>
      ` : `
      <div class="review-login-prompt reveal">
        <div class="review-login-card">
          <div class="review-login-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="1.5">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <h4>Login untuk Memberikan Kritik & Saran</h4>
          <p>Silakan login terlebih dahulu agar Anda dapat memberikan ulasan, kritik, atau saran tentang layanan kami.</p>
          <a href="#/login" class="btn btn-primary btn-lg">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>
            Login Sekarang
          </a>
        </div>
      </div>
      `}
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-badge">✦ Testimoni Terverifikasi</span>
        <h2>Ulasan dari Klien Kami</h2>
        <span class="divider"></span>
      </div>
      <div class="testimonial-filter" id="ratingFilter">
        <button class="filter-btn active" data-rating="all">Semua</button>
        <button class="filter-btn" data-rating="5">⭐ 5</button>
        <button class="filter-btn" data-rating="4">⭐ 4</button>
        <button class="filter-btn" data-rating="3">⭐ 3</button>
      </div>
      <div class="testimonial-grid" id="testimonialGrid">
        ${all.length === 0 ? `
        <div class="empty-testimonials">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--clr-gray-400)" stroke-width="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <p>Belum ada testimoni. Jadilah yang pertama!</p>
        </div>` : ''}
        ${all.map((t, i) => `
        <div class="testimonial-card reveal reveal-delay-${i % 3 + 1}" data-rating="${t.rating}">
          <div class="testimonial-quote-icon">"</div>
          <p class="testimonial-text">${t.text}</p>
          <div class="testimonial-rating">${starsHTML(t.rating)}</div>
          <div class="testimonial-footer">
            <div class="testimonial-avatar">${t.avatar}</div>
            <div>
              <strong>${t.name}</strong>
              <span class="testimonial-meta">${t.package && t.package !== '-' && t.package !== 'null' ? `Paket ${t.package} • ` : ''}${t.date}</span>
            </div>
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

export function initTestimonials() {
  initReveal();

  // Rating filter
  document.getElementById('ratingFilter')?.addEventListener('click', e => {
    if (!e.target.classList.contains('filter-btn')) return;
    document.querySelectorAll('#ratingFilter .filter-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    const rating = e.target.dataset.rating;
    document.querySelectorAll('#testimonialGrid .testimonial-card').forEach(el => {
      const show = rating === 'all' || el.dataset.rating === rating;
      el.style.display = show ? '' : 'none';
    });
  });

  // Star rating interaction
  const starContainer = document.getElementById('starRatingInput');
  const ratingInput = document.getElementById('ratingValue');
  const ratingLabel = document.getElementById('ratingLabel');
  const ratingLabels = ['', 'Sangat Buruk', 'Buruk', 'Cukup Baik', 'Baik', 'Sangat Baik'];

  if (starContainer) {
    const starBtns = starContainer.querySelectorAll('.star-btn');

    starBtns.forEach(btn => {
      btn.addEventListener('mouseenter', () => {
        const hoverRating = parseInt(btn.dataset.rating);
        starBtns.forEach(b => {
          const r = parseInt(b.dataset.rating);
          b.classList.toggle('hovered', r <= hoverRating);
        });
        ratingLabel.textContent = ratingLabels[hoverRating];
      });

      btn.addEventListener('click', () => {
        const selectedRating = parseInt(btn.dataset.rating);
        ratingInput.value = selectedRating;
        starBtns.forEach(b => {
          const r = parseInt(b.dataset.rating);
          b.classList.toggle('selected', r <= selectedRating);
        });
        ratingLabel.textContent = ratingLabels[selectedRating];
        ratingLabel.classList.add('selected');
      });
    });

    starContainer.addEventListener('mouseleave', () => {
      const current = parseInt(ratingInput.value) || 0;
      starBtns.forEach(b => {
        const r = parseInt(b.dataset.rating);
        b.classList.remove('hovered');
        b.classList.toggle('selected', r <= current);
      });
      ratingLabel.textContent = current > 0 ? ratingLabels[current] : 'Pilih rating';
      if (current > 0) ratingLabel.classList.add('selected');
      else ratingLabel.classList.remove('selected');
    });
  }

  // Review form submission
  const form = document.getElementById('reviewForm');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const user = Store.getUser();
    if (!user) {
      showToast('Silakan login terlebih dahulu', 'error');
      return;
    }

    const fd = new FormData(form);
    const data = Object.fromEntries(fd);

    if (!data.rating || data.rating === '0') {
      showToast('Mohon berikan rating terlebih dahulu', 'error');
      return;
    }
    if (!data.text || data.text.trim().length < 10) {
      showToast('Kritik & saran minimal 10 karakter', 'error');
      return;
    }

    const initials = user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

    Store.create('testimonials', {
      name: user.name,
      avatar: initials,
      rating: parseInt(data.rating),
      text: data.text.trim(),
      package: data.package || null,
      status: 'pending',
      date: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: '2-digit', day: '2-digit' })
    });

    showToast('Terima kasih! Kritik & saran Anda telah dikirim dan sedang ditinjau oleh admin.', 'success');
    form.reset();
    ratingInput.value = '0';
    starContainer?.querySelectorAll('.star-btn').forEach(b => b.classList.remove('selected'));
    ratingLabel.textContent = 'Pilih rating';
    ratingLabel.classList.remove('selected');
  });
}
