import { Store } from '../store.js';
import { Supabase } from '../supabase.js';
import { googleIconSVG, showToast } from '../utils.js';

export function renderLogin() {
  return `
  <section class="login-page">
    <div class="login-left">
      <div class="login-left-content">
        <a href="#/" class="login-logo"><span class="logo-icon">D</span> Dipta</a>
        <h2>Selamat Datang Kembali</h2>
        <p>Masuk untuk memilih paket dan berkonsultasi langsung dengan tim kami</p>
        <div class="login-features">
          <div class="login-feature"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Booking paket pernikahan</div>
          <div class="login-feature"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Live chat dengan admin</div>
          <div class="login-feature"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Tracking progress pernikahan</div>
        </div>
      </div>
    </div>
    <div class="login-right">
      <div class="login-card">
        <h3>Masuk ke Akun</h3>
        <p style="color:var(--clr-dark-200);margin-bottom:var(--sp-8)">Masuk dengan Google atau gunakan email dan password Anda</p>

        <div id="googleLoginBtnContainer" style="display:flex;justify-content:center;margin-bottom:var(--sp-6)"></div>
        <p id="googleLoginHelper" style="font-size:12px;color:var(--clr-primary);text-align:center;margin-top:-16px;margin-bottom:var(--sp-6);display:none;">
          ⚠️ Setup Client ID Google Anda di js/pages/login.js
        </p>

        <div class="login-divider"><span>atau masuk dengan email</span></div>

        <form id="loginForm">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" name="email" placeholder="email@anda.com" required>
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <div class="input-password-wrap">
              <input type="password" class="form-input" name="password" placeholder="••••••••" required minlength="6">
              <button type="button" class="password-toggle" id="togglePass">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
          </div>
          <div id="loginError" class="form-error" style="display:none;margin-bottom:var(--sp-4)"></div>
          <button type="submit" class="btn btn-primary btn-lg" style="width:100%">
            <span id="loginBtnText">Masuk</span>
            <div id="loginSpinner" class="btn-spinner" style="display:none"></div>
          </button>
        </form>

        <p class="login-footer-text">Belum punya akun? <a href="#/register" style="color:var(--clr-primary);font-weight:600">Daftar Sekarang</a></p>
      </div>
    </div>
  </section>`;
}

export function initLogin() {
  // Toggle password visibility
  document.getElementById('togglePass')?.addEventListener('click', () => {
    const inp = document.querySelector('#loginForm input[name="password"]');
    if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  // Google Login configuration (Real Google Account)
  // Client ID dari Google Cloud Console
  const GOOGLE_CLIENT_ID = '921808428377-ak4un0d59315f1966ec5oft59u3rn72c.apps.googleusercontent.com';

  const gBtnContainer = document.getElementById('googleLoginBtnContainer');

  function initGoogleLogin() {
    if (gBtnContainer && window.google) {
      if (GOOGLE_CLIENT_ID.startsWith('GANTI_DENGAN')) {
        document.getElementById('googleLoginHelper').style.display = 'block';
      }
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredentialResponse
        });
        window.google.accounts.id.renderButton(
          gBtnContainer,
          { theme: 'outline', size: 'large', width: gBtnContainer.parentElement.offsetWidth - 48, shape: 'rectangular', text: 'signin_with' }
        );
        // window.google.accounts.id.prompt(); // Disabled: causes origin_mismatch on localhost
      } catch (err) {
        console.warn("Google Login init failed:", err);
      }
    } else if (gBtnContainer) {
      // Retry if script not loaded yet
      setTimeout(initGoogleLogin, 500);
    }
  }

  initGoogleLogin();

  // Email/password login
  document.getElementById('loginForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get('email').trim();
    const password = fd.get('password');
    const errEl = document.getElementById('loginError');
    const submitBtn = e.target.querySelector('button[type="submit"]');

    // Show loading and disable button
    if (submitBtn) submitBtn.disabled = true;
    document.getElementById('loginBtnText').style.display = 'none';
    document.getElementById('loginSpinner').style.display = 'block';

    // Simulate network delay & authenticate with Supabase/Store
    setTimeout(async () => {
      // Check registered users
      let users = Store.getAll('users');
      let user = users.find(u => u.email === email && u.password === password);

      // If not found in local cache, query Supabase cloud database
      if (!user) {
        try {
          const remoteUsers = await Supabase.getAll('users');
          if (remoteUsers) {
            Store.set('users', remoteUsers);
            user = remoteUsers.find(u => u.email === email && u.password === password);
          }
        } catch (e) {
          console.warn('Supabase user check error:', e);
        }
      }

      if (user) {
        loginSuccess({ name: user.name, email: user.email, phone: user.phone, method: 'email', id: user.id });
      } else {
        // Reset loading
        if (submitBtn) submitBtn.disabled = false;
        document.getElementById('loginBtnText').style.display = '';
        document.getElementById('loginSpinner').style.display = 'none';
        errEl.textContent = 'Email atau password salah. Belum punya akun? Silakan daftar.';
        errEl.style.display = 'block';
      }
    }, 800);
  });
}

function handleGoogleCredentialResponse(response) {
  try {
    // Decode JWT token safely with UTF-8 support
    const payloadBase64 = response.credential.split('.')[1];
    const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
    let jsonPayload;
    try {
      jsonPayload = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
    } catch {
      jsonPayload = atob(base64);
    }
    const decodedPayload = JSON.parse(jsonPayload);

    const user = {
      name: decodedPayload.name,
      email: decodedPayload.email,
      avatar: decodedPayload.picture,
      method: 'google'
    };

    const users = Store.getAll('users');
    let dbUser = users.find(u => u.email === user.email);
    if (!dbUser) {
      dbUser = Store.create('users', { ...user, password: '' });
    }
    loginSuccess(dbUser);
  } catch (e) {
    console.error("Error decoding Google JWT", e);
    showToast('Gagal memproses login Google', 'error');
  }
}

function loginSuccess(user) {
  Store.setUser(user);
  showToast(`Selamat datang, ${user.name}! 🎉`, 'success');

  // Clear guest chat session from localStorage on login
  localStorage.removeItem('dipta_chatSession');
  localStorage.removeItem('dipta_guestChatSession');
  localStorage.removeItem('dipta_chatUser');

  const pendingPkg = sessionStorage.getItem('pendingPackage');
  if (pendingPkg) {
    sessionStorage.removeItem('pendingPackage');
    setTimeout(() => { location.hash = '/contact?package=' + pendingPkg; }, 500);
  } else {
    setTimeout(() => { location.hash = '/'; }, 500);
  }
}
