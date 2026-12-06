<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Dipta Wedding Organizer - Wujudkan pernikahan impian Anda bersama kami. Wedding planning, decoration, photography, catering, dan entertainment profesional.">
  <meta name="keywords" content="wedding organizer, pernikahan, dekorasi pernikahan, wedding planner jakarta">
  <meta property="og:title" content="Dipta — Crafting Your Perfect Wedding Story">
  <meta property="og:description" content="Wedding organizer profesional yang telah membantu ratusan pasangan mewujudkan pernikahan impian.">
  <meta property="og:type" content="website">
  <title>Dipta — Crafting Your Perfect Wedding Story</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%23B76E79'/><text x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-size='60' font-family='serif' font-weight='bold'>D</text></svg>">
  <link rel="stylesheet" href="/css/variables.css">
  <link rel="stylesheet" href="/css/base.css">
  <link rel="stylesheet" href="/css/components.css">
  <link rel="stylesheet" href="/css/pages.css">
  <link rel="stylesheet" href="/css/pages2.css">
</head>
<body>
  <div id="app">
    <div style="display:flex;align-items:center;justify-content:center;min-height:100vh">
      <div class="spinner"></div>
    </div>
  </div>

  <!-- Persistent Music Player -->
  <div class="music-player" id="musicPlayer">
    <div class="music-player-collapsed" id="musicToggle">
      <div class="music-disc" id="musicDisc">
        <div class="music-disc-inner">♫</div>
      </div>
      <div class="music-info">
        <span class="music-title">Surat Cinta untuk Starla</span>
        <span class="music-artist">Virgoun</span>
      </div>
      <div class="music-controls">
        <button class="music-btn" id="musicPlayBtn" title="Play/Pause">
          <svg id="musicPlayIcon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          <svg id="musicPauseIcon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        </button>
        <button class="music-btn music-btn-vol" id="musicVolBtn" title="Mute/Unmute">
          <svg id="musicVolOn" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
          <svg id="musicVolOff" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
        </button>
      </div>
    </div>
    <div id="ytPlayerContainer" style="position:absolute;width:1px;height:1px;overflow:hidden;pointer-events:none;opacity:0;"></div>
  </div>

  <script src="https://accounts.google.com/gsi/client" async defer></script>
  <script type="module" src="/js/app.js"></script>
</body>
</html>
