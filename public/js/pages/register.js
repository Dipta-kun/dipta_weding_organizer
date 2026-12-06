import { Store } from '../store.js';
import { googleIconSVG, showToast } from '../utils.js';

export function renderRegister() {
  return `
  <section class="login-page">
    <div class="login-left">
      <div class="login-left-content">
        <a href="#/" class="login-logo"><span class="logo-icon">D</span> Dipta</a>
        <h2>Bergabung Bersama Kami</h2>
        <p>Daftar sekarang dan mulai rencanakan pernikahan impian Anda bersama Dipta</p>
        <div class="login-features">
          <div class="login-feature"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Gratis konsultasi awal</div>
          <div class="login-feature"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Akses portofolio eksklusif</div>
          <div class="login-feature"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Promo & diskon khusus member</div>
          <div class="login-feature"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Live chat prioritas</div>
        </div>
      </div>
    </div>
    <div class="login-right">
      <div class="login-card">
        <h3>Buat Akun Baru</h3>
        <p style="color:var(--clr-dark-200);margin-bottom:var(--sp-6)">Isi data di bawah untuk membuat akun Dipta Anda</p>

        <button class="btn btn-google btn-lg" style="width:100%;margin-bottom:var(--sp-6)" id="googleRegBtn">
          ${googleIconSVG()}
          <span>Daftar dengan Google</span>
        </button>

        <div class="login-divider"><span>atau daftar dengan email</span></div>

        <form id="registerForm">
          <div class="form-group">
            <label class="form-label">Nama Lengkap *</label>
            <input type="text" class="form-input" name="name" placeholder="Masukkan nama lengkap" required>
          </div>
          <div class="form-group">
            <label class="form-label">Email *</label>
            <input type="email" class="form-input" name="email" placeholder="email@anda.com" required>
          </div>
          <div class="form-group">
            <label class="form-label">No. Telepon *</label>
            <input type="tel" class="form-input" name="phone" placeholder="0812xxxxxxxx" required>
          </div>
          <div class="form-group">
            <label class="form-label">Password *</label>
            <div class="input-password-wrap">
              <input type="password" class="form-input" name="password" placeholder="Minimal 6 karakter" required minlength="6" id="regPassword">
              <button type="button" class="password-toggle" id="toggleRegPass">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
            <div class="password-strength" id="passStrength"></div>
          </div>
          <div class="form-group">
            <label class="form-label">Konfirmasi Password *</label>
            <div class="input-password-wrap">
              <input type="password" class="form-input" name="confirmPassword" placeholder="Ulangi password" required minlength="6">
              <button type="button" class="password-toggle" id="toggleRegConfirm">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
          </div>

          <label class="checkbox-wrap" style="margin-bottom:var(--sp-5)">
            <input type="checkbox" name="agree" required>
            <span class="checkmark"></span>
            <span class="checkbox-label">Saya setuju dengan <a href="#" style="color:var(--clr-primary)">Syarat & Ketentuan</a> dan <a href="#" style="color:var(--clr-primary)">Kebijakan Privasi</a></span>
          </label>

          <div id="registerError" class="form-error" style="display:none;margin-bottom:var(--sp-4)"></div>
          <button type="submit" class="btn btn-primary btn-lg" style="width:100%">
            <span id="regBtnText">Daftar Sekarang</span>
            <div id="regSpinner" class="btn-spinner" style="display:none"></div>
          </button>
        </form>

        <p class="login-footer-text">Sudah punya akun? <a href="#/login" style="color:var(--clr-primary);font-weight:600">Masuk di sini</a></p>
      </div>
    </div>
  </section>`;
}

export function initRegister() {
  // Toggle password visibility
  document.getElementById('toggleRegPass')?.addEventListener('click', () => {
    const inp = document.getElementById('regPassword');
    if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
  });
  document.getElementById('toggleRegConfirm')?.addEventListener('click', () => {
    const inp = document.querySelector('#registerForm input[name="confirmPassword"]');
    if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  // Password strength indicator
  document.getElementById('regPassword')?.addEventListener('input', e => {
    const val = e.target.value;
    const strength = document.getElementById('passStrength');
    if (!strength) return;
    let score = 0;
    if (val.length >= 6) score++;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const labels = ['', 'Lemah', 'Cukup', 'Baik', 'Kuat', 'Sangat Kuat'];
    const colors = ['', '#f44336', '#ff9800', '#ffc107', '#4caf50', '#2196f3'];
    strength.innerHTML = val.length > 0 ? `<div class="strength-bar"><div class="strength-fill" style="width:${score*20}%;background:${colors[score]}"></div></div><span style="color:${colors[score]};font-size:12px">${labels[score]}</span>` : '';
  });

  // Google register (simulated)
  document.getElementById('googleRegBtn')?.addEventListener('click', () => {
    const overlay = document.createElement('div');
    overlay.className = 'google-popup-overlay';
    overlay.innerHTML = `
      <div class="google-popup">
        <div class="google-popup-header">${googleIconSVG()}<span>Sign in with Google</span></div>
        <div class="google-popup-body">
          <p>Choose an account to continue to <strong>Dipta Wedding</strong></p>
          <div class="google-account" id="mockGA1">
            <div class="google-account-avatar">U</div>
            <div class="google-account-info"><strong>User Dipta</strong><span>user@gmail.com</span></div>
          </div>
        </div>
        <button class="google-popup-cancel" id="googleCancel">Cancel</button>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('active'));

    const close = () => overlay.remove();
    overlay.querySelector('#mockGA1')?.addEventListener('click', () => {
      // Register + login via Google
      const user = { name: 'User Dipta', email: 'user@gmail.com', phone: '', method: 'google' };
      const users = Store.getAll('users');
      let dbUser = users.find(u => u.email === user.email);
      if (!dbUser) {
        dbUser = Store.create('users', { ...user, password: '' });
      }
      showToast('Akun berhasil dibuat! Silakan masuk.', 'success');
      setTimeout(() => { location.hash = '/login'; }, 1000);
      close();
    });
    overlay.querySelector('#googleCancel')?.addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  });

  // Form registration
  document.getElementById('registerForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get('name').trim();
    const email = fd.get('email').trim();
    const phone = fd.get('phone').trim();
    const password = fd.get('password');
    const confirmPassword = fd.get('confirmPassword');
    const errEl = document.getElementById('registerError');
    const submitBtn = e.target.querySelector('button[type="submit"]');

    // Validation
    if (!name || !email || !phone || !password) {
      errEl.textContent = 'Semua field wajib diisi.';
      errEl.style.display = 'block';
      return;
    }
    if (password.length < 6) {
      errEl.textContent = 'Password minimal 6 karakter.';
      errEl.style.display = 'block';
      return;
    }
    if (password !== confirmPassword) {
      errEl.textContent = 'Password dan konfirmasi password tidak cocok.';
      errEl.style.display = 'block';
      return;
    }

    // Check existing email
    const users = Store.getAll('users');
    if (users.find(u => u.email === email)) {
      errEl.textContent = 'Email sudah terdaftar. Silakan masuk atau gunakan email lain.';
      errEl.style.display = 'block';
      return;
    }

    // Show loading and disable button
    if (submitBtn) submitBtn.disabled = true;
    errEl.style.display = 'none';
    document.getElementById('regBtnText').style.display = 'none';
    document.getElementById('regSpinner').style.display = 'block';

    // Simulate network delay
    setTimeout(() => {
      // Save user
      const newUser = Store.create('users', { name, email, phone, password, method: 'email' });

      showToast(`Akun berhasil dibuat! Silakan masuk dengan email Anda.`, 'success');
      setTimeout(() => { 
        if (submitBtn) submitBtn.disabled = false;
        location.hash = '/login'; 
      }, 1000);
    }, 1000);
  });
}
