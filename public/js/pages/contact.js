import { Store } from '../store.js';
import { showToast, initReveal } from '../utils.js';

export function renderContact(params = {}) {
  const company = Store.get('company') || {};
  const packages = Store.getAll('packages');
  const selectedPkg = params.package || '';

  return `
  <section class="page-hero page-hero-contact">
    <div class="page-hero-overlay"></div>
    <div class="container page-hero-content">
      <span class="section-badge" style="color:#fff;background:rgba(255,255,255,0.15)">✦ Kontak</span>
      <h1>Hubungi Kami</h1>
      <p>Konsultasikan rencana pernikahan impian Anda bersama kami</p>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="contact-grid">
        <div class="contact-form-wrap reveal">
          <h3>Kirim Pesan</h3>
          <p style="color:var(--clr-dark-200)">Isi formulir di bawah dan tim kami akan segera menghubungi Anda</p>
          <form id="contactForm" class="contact-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Nama Lengkap *</label>
                <input type="text" class="form-input" name="name" required placeholder="Nama Anda">
              </div>
              <div class="form-group">
                <label class="form-label">Email *</label>
                <input type="email" class="form-input" name="email" required placeholder="email@anda.com">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">No. Telepon *</label>
                <input type="tel" class="form-input" name="phone" required placeholder="0812xxxx">
              </div>
              <div class="form-group">
                <label class="form-label">Tanggal Pernikahan</label>
                <input type="date" class="form-input" name="weddingDate">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Paket yang Diminati</label>
              <select class="form-input" name="package">
                <option value="">-- Pilih Paket --</option>
                ${packages.map(p => `<option value="${p.name}" ${p.id === selectedPkg ? 'selected' : ''}>${p.name} - ${p.priceLabel}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Pesan *</label>
              <textarea class="form-input" name="message" required placeholder="Ceritakan rencana pernikahan Anda..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-lg" style="width:100%">
              Kirim Pesan 
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
              </svg>
            </button>
          </form>
        </div>

        <div class="contact-info-wrap reveal reveal-delay-2">
          <div class="contact-info-card">
            <h4>Informasi Kontak</h4>
            <div class="contact-info-item">
              <div class="contact-info-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div><strong>Alamat</strong><p>${company.address || ''}</p></div>
            </div>
            <div class="contact-info-item">
              <div class="contact-info-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <div><strong>Telepon / WhatsApp</strong><p><a href="https://wa.me/${company.whatsapp}?text=${encodeURIComponent(company.whatsappTemplate || '')}" target="_blank" style="color:var(--clr-primary-light)">${company.phone || ''}</a></p></div>
            </div>
            <div class="contact-info-item">
              <div class="contact-info-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div><strong>Email</strong><p>${company.email || ''}</p></div>
            </div>
            <div class="contact-info-item">
              <div class="contact-info-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2">
                  <rect x="2" y="2" width="20" height="20" rx="5"/>
                  <circle cx="12" cy="12" r="5"/>
                  <circle cx="17.5" cy="6.5" r="1.5" fill="var(--clr-primary)"/>
                </svg>
              </div>
              <div><strong>Instagram</strong><p><a href="https://instagram.com/${company.instagram}" target="_blank" style="color:var(--clr-primary-light)">@${company.instagram || ''}</a></p></div>
            </div>
            <div class="contact-info-item">
              <div class="contact-info-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <div><strong>Jam Operasional</strong><p>${company.hours || ''}</p></div>
            </div>

            <a href="https://wa.me/${company.whatsapp}?text=${encodeURIComponent(company.whatsappTemplate || '')}" target="_blank" class="wa-btn-contact">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              <span>Chat via WhatsApp</span>
            </a>

            <button type="button" class="btn btn-outline" style="width:100%;margin-top:var(--sp-3);display:flex;align-items:center;justify-content:center;gap:var(--sp-2)" onclick="window.openLiveChat && window.openLiveChat()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <span>Buka Live Chat Langsung</span>
            </button>
          </div>

          <div class="contact-map">
            <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.5!2d106.73!3d-6.15!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f94c6fc5b3f5%3A0x0!2sCengkareng!5e0!3m2!1sen!2sid!4v1234567890" width="100%" height="250" style="border:0;border-radius:var(--radius-xl)" allowfullscreen loading="lazy"></iframe>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

export function initContact() {
  initReveal();
  const form = document.getElementById('contactForm');

  form?.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const data = Object.fromEntries(fd);

    if (!data.name || !data.email || !data.phone || !data.message) {
      showToast('Mohon lengkapi semua field yang wajib diisi', 'error');
      return;
    }

    // Save inquiry to Store
    Store.create('inquiries', { ...data, read: false });
    showToast('Pesan berhasil dikirim! Tim kami akan segera menghubungi Anda. 🎉', 'success');
    form.reset();

    // Save user info for live chat session
    localStorage.setItem('dipta_chatUser', JSON.stringify({ name: data.name, email: data.email }));

    // Dispatch custom event for real-time sync
    window.dispatchEvent(new Event('inquiryUpdated'));

    // Automatically invite the user to live chat
    setTimeout(() => {
      if (window.openLiveChat) {
        window.openLiveChat();
      }
    }, 600);
  });
}
