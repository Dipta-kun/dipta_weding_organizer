import { Store } from '../store.js';
import { googleIconSVG } from '../utils.js';

export function renderNavbar() {
  const user = Store.getUser();
  const links = [
    { path: '/', label: 'Beranda' },
    { path: '/about', label: 'Profil' },
    { path: '/services', label: 'Layanan' },
    { path: '/portfolio', label: 'Portofolio' },
    { path: '/testimonials', label: 'Testimoni' },
    { path: '/contact', label: 'Kontak' }
  ];
  const current = location.hash.slice(1) || '/';

  return `
  <nav class="navbar" id="navbar">
    <div class="container nav-container">
      <a href="#/" class="nav-logo">
        <span class="logo-icon">D</span>
        <span class="logo-text">Dipta</span>
      </a>
      <div class="nav-menu" id="navMenu">
        <ul class="nav-links">
          ${links.map(l => `<li><a href="#${l.path}" class="nav-link ${current === l.path ? 'active' : ''}">${l.label}</a></li>`).join('')}
        </ul>
        <div class="nav-auth">
          ${user
            ? `<div class="nav-user">
                <div class="nav-avatar">${user.name.charAt(0)}</div>
                <span class="nav-username">${user.name.split(' ')[0]}</span>
                <button class="btn btn-ghost btn-sm" onclick="window.logoutUser()">Logout</button>
              </div>`
            : `<button class="btn btn-primary btn-sm" onclick="window.showLoginModal()">
                ${googleIconSVG()} <span>Login</span>
              </button>`
          }
        </div>
      </div>
      <button class="nav-toggle" id="navToggle" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </nav>`;
}

export function initNavbar() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  const navbar = document.getElementById('navbar');

  if (toggle) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      menu.classList.toggle('active');
    });
  }

  // Close menu on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      toggle?.classList.remove('active');
      menu?.classList.remove('active');
    });
  });

  // Scroll effect
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const st = window.scrollY;
    if (navbar) {
      navbar.classList.toggle('scrolled', st > 50);
      navbar.classList.toggle('hidden', st > lastScroll && st > 200);
    }
    lastScroll = st;
  });

  // Login/Logout globals
  window.showLoginModal = () => { location.hash = '/login'; };
  window.logoutUser = () => {
    Store.clearUser();
    localStorage.removeItem('dipta_chatSession');
    localStorage.removeItem('dipta_guestChatSession');
    localStorage.removeItem('dipta_chatUser');
    location.reload();
  };
}
