import { Router } from './router.js';
import { seedData } from './seed.js';
import { Store } from './store.js';
import { renderNavbar, initNavbar } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { renderHome, initHome } from './pages/home.js';
import { renderAbout, initAbout } from './pages/about.js';
import { renderServices, initServices } from './pages/services.js';
import { renderPortfolio, initPortfolio } from './pages/portfolio.js';
import { renderTestimonials, initTestimonials } from './pages/testimonials.js';
import { renderContact, initContact } from './pages/contact.js';
import { renderLogin, initLogin } from './pages/login.js';
import { renderRegister, initRegister } from './pages/register.js';
import { initGlobalChat } from './components/chat-widget.js';

const app = document.getElementById('app');
const router = new Router();

let lastRenderedPath = null;

async function renderPage(renderFn, initFn, params = {}, hideNavFooter = false) {
  const currentPath = location.hash || '#/';
  if (currentPath !== lastRenderedPath) {
    window.scrollTo(0, 0);
    lastRenderedPath = currentPath;
  }
  
  try {
    await Store.syncWithBackend();
  } catch (e) {
    console.warn('Sync failed:', e);
  }
  
  const pageHTML = renderFn(params);
  if (hideNavFooter) {
    app.innerHTML = `<main class="page-enter">${pageHTML}</main>`;
  } else {
    app.innerHTML = renderNavbar() + `<main class="page-enter">${pageHTML}</main>` + renderFooter();
    initNavbar();
  }
  if (initFn) initFn(params);
}

// Synchronize with backend before starting app
await Store.syncWithBackend();

// Seed data on first load
seedData();

// Seed a default user for demo purposes
const users = Store.getAll('users');
if (users.length === 0) {
  Store.create('users', { name: 'Demo User', email: 'demo@dipta.com', phone: '081234567890', password: 'demo123', method: 'email' });
}

// Global Live Chat & WhatsApp floating widget
initGlobalChat();

router
  .on('/', () => renderPage(renderHome, initHome))
  .on('/about', () => renderPage(renderAbout, initAbout))
  .on('/services', () => renderPage(renderServices, initServices))
  .on('/portfolio', () => renderPage(renderPortfolio, initPortfolio))
  .on('/testimonials', () => renderPage(renderTestimonials, initTestimonials))
  .on('/contact', (params) => renderPage(renderContact, initContact, params))
  .on('/login', () => renderPage(renderLogin, initLogin, {}, true))
  .on('/register', () => renderPage(renderRegister, initRegister, {}, true))
  .start();

// ====== MUSIC PLAYER (Surat Cinta untuk Starla - Virgoun) ======
(function initMusicPlayer() {
  let ytPlayer = null;
  let isPlaying = false;
  let isMuted = false;

  const playBtn = document.getElementById('musicPlayBtn');
  const volBtn = document.getElementById('musicVolBtn');
  const playIcon = document.getElementById('musicPlayIcon');
  const pauseIcon = document.getElementById('musicPauseIcon');
  const volOn = document.getElementById('musicVolOn');
  const volOff = document.getElementById('musicVolOff');
  const disc = document.getElementById('musicDisc');

  window.onYouTubeIframeAPIReady = function () {
    ytPlayer = new YT.Player('ytPlayerContainer', {
      height: '1',
      width: '1',
      videoId: 't0Bt3a-MLGs',
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        playlist: 't0Bt3a-MLGs',
        modestbranding: 1,
        rel: 0
      },
      events: {
        onReady: function () {
          ytPlayer.setVolume(40);
          ytPlayer.playVideo();
        },
        onStateChange: function (e) {
          if (e.data === YT.PlayerState.PLAYING) {
            isPlaying = true;
            updateUI();
          } else if (e.data === YT.PlayerState.PAUSED) {
            isPlaying = false;
            updateUI();
          } else if (e.data === YT.PlayerState.ENDED) {
            ytPlayer.playVideo();
          }
        }
      }
    });
  };

  function updateUI() {
    if (isPlaying) {
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'block';
      disc.classList.add('spinning');
    } else {
      playIcon.style.display = 'block';
      pauseIcon.style.display = 'none';
      disc.classList.remove('spinning');
    }
    volOn.style.display = isMuted ? 'none' : 'block';
    volOff.style.display = isMuted ? 'block' : 'none';
  }

  // Handle browser autoplay policies (play on first interaction)
  const initPlay = () => {
    if (ytPlayer && typeof ytPlayer.playVideo === 'function' && !isPlaying) {
      ytPlayer.playVideo();
      document.removeEventListener('click', initPlay);
      document.removeEventListener('scroll', initPlay);
      document.removeEventListener('keydown', initPlay);
    }
  };
  document.addEventListener('click', initPlay);
  document.addEventListener('scroll', initPlay);
  document.addEventListener('keydown', initPlay);

  playBtn?.addEventListener('click', (e) => {
    e.stopPropagation(); // prevent triggering initPlay
    if (!ytPlayer || typeof ytPlayer.playVideo !== 'function') return;
    if (isPlaying) {
      ytPlayer.pauseVideo();
    } else {
      ytPlayer.playVideo();
    }
  });

  volBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!ytPlayer || typeof ytPlayer.mute !== 'function') return;
    if (isMuted) {
      ytPlayer.unMute();
      isMuted = false;
    } else {
      ytPlayer.mute();
      isMuted = true;
    }
    updateUI();
  });

  // Load YouTube IFrame API dynamically
  const tag = document.createElement('script');
  tag.src = "https://www.youtube.com/iframe_api";
  const firstScriptTag = document.getElementsByTagName('script')[0];
  if (firstScriptTag && firstScriptTag.parentNode) {
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
  } else {
    document.head.appendChild(tag);
  }
})();
