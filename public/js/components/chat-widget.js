import { Store } from '../store.js';
import { Supabase } from '../supabase.js';

export function initGlobalChat() {
  if (document.getElementById('globalChatContainer')) return;

  const company = Store.get('company') || {
    whatsapp: '6282327374646',
    whatsappTemplate: 'Halo Dipta Wedding, saya ingin konsultasi paket pernikahan.'
  };

  const container = document.createElement('div');
  container.id = 'globalChatContainer';
  container.innerHTML = `
    <!-- WhatsApp Floating Button -->
    <a href="https://wa.me/${company.whatsapp || '6282327374646'}?text=${encodeURIComponent(company.whatsappTemplate || '')}" 
       target="_blank" class="wa-float" id="waFloat" title="Chat via WhatsApp" aria-label="WhatsApp">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    </a>

    <!-- Live Chat Floating Bubble -->
    <div class="chat-bubble" id="chatBubble" title="Tanya Kami (Live Chat)" aria-label="Live Chat">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
      <span class="chat-badge" id="chatBadge" style="display:none">0</span>
    </div>

    <!-- Live Chat Window -->
    <div class="chat-window" id="chatWindow">
      <div class="chat-header">
        <div class="chat-header-info">
          <div class="chat-avatar-sm">D</div>
          <div><strong>Dipta Support</strong><span class="chat-status">Online</span></div>
        </div>
        <button class="chat-close" id="chatClose" title="Tutup Chat" aria-label="Close Chat">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
      <div class="chat-messages" id="chatMessages"></div>
      <div class="chat-input-area">
        <input type="text" class="chat-input" id="chatInput" placeholder="Ketik pesan Anda...">
        <button class="chat-send" id="chatSend" title="Kirim Pesan" aria-label="Send Message">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
          </svg>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  const bubble = document.getElementById('chatBubble');
  const win = document.getElementById('chatWindow');
  const msgContainer = document.getElementById('chatMessages');
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('chatSend');
  const badge = document.getElementById('chatBadge');
  const closeBtn = document.getElementById('chatClose');

  let lastMsgCount = 0;

  function getSession() {
    const user = Store.getUser();
    const chatUserData = localStorage.getItem('dipta_chatUser');
    const chatUser = chatUserData ? JSON.parse(chatUserData) : null;
    let session = null;

    if (user) {
      const allChats = Store.getAll('chats');
      session = allChats.find(c => c.userId === user.id);
      if (!session) {
        session = Store.create('chats', {
          userId: user.id,
          userName: user.name,
          messages: [
            { sender: 'admin', text: 'Halo! Selamat datang di Dipta Wedding. Ada yang bisa kami bantu? 😊', time: new Date().toISOString(), read: true }
          ]
        });
      } else if (session.userName !== user.name) {
        session.userName = user.name;
        Store.update('chats', session.id, { userName: user.name });
      }
      localStorage.setItem('dipta_chatSession', session.id);
    } else {
      const guestSessionId = localStorage.getItem('dipta_guestChatSession');
      session = guestSessionId ? Store.findById('chats', guestSessionId) : null;
      if (!session) {
        session = Store.create('chats', {
          userId: 'guest',
          userName: chatUser?.name || 'Guest',
          messages: [
            { sender: 'admin', text: 'Halo! Selamat datang di Dipta Wedding. Ada yang bisa kami bantu? 😊', time: new Date().toISOString(), read: true }
          ]
        });
        localStorage.setItem('dipta_guestChatSession', session.id);
      } else if (chatUser && session.userName !== chatUser.name) {
        session.userName = chatUser.name;
        Store.update('chats', session.id, { userName: chatUser.name });
      }
      localStorage.setItem('dipta_chatSession', session.id);
    }
    return session;
  }

  function renderMessages(messages) {
    if (!msgContainer) return;
    msgContainer.innerHTML = messages.map(m => `
      <div class="chat-msg ${m.sender}">
        <div class="chat-msg-bubble">${escapeHtml(m.text)}</div>
        <span class="chat-msg-time">${new Date(m.time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    `).join('');
    msgContainer.scrollTop = msgContainer.scrollHeight;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function loadMessages() {
    const session = getSession();
    if (!session || !session.messages) return;

    lastMsgCount = session.messages.length;

    // If chat window is active, mark all admin messages as read
    if (win.classList.contains('active')) {
      let updated = false;
      session.messages.forEach(m => {
        if (m.sender === 'admin' && !m.read) {
          m.read = true;
          updated = true;
        }
      });
      if (updated) {
        Store.update('chats', session.id, { messages: session.messages });
      }
    }

    renderMessages(session.messages);
    updateBadge();
  }

  function updateBadge() {
    const session = getSession();
    if (!session || !badge) return;
    const unread = (session.messages || []).filter(m => m.sender === 'admin' && !m.read).length;
    if (unread > 0 && !win.classList.contains('active')) {
      badge.textContent = unread;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    const session = getSession();
    if (!session) return;

    session.messages.push({
      sender: 'user',
      text,
      time: new Date().toISOString(),
      read: false
    });

    Store.update('chats', session.id, { messages: session.messages });
    lastMsgCount = session.messages.length;
    renderMessages(session.messages);
    input.value = '';

    // Broadcast update across tabs
    window.dispatchEvent(new Event('chatUpdated'));
  }

  function openChat() {
    win.classList.add('active');
    bubble.style.display = 'none';
    if (badge) badge.style.display = 'none';
    loadMessages();
    setTimeout(() => input?.focus(), 100);
  }

  function closeChat() {
    win.classList.remove('active');
    bubble.style.display = 'flex';
    updateBadge();
  }

  bubble?.addEventListener('click', openChat);
  closeBtn?.addEventListener('click', closeChat);
  sendBtn?.addEventListener('click', sendMessage);
  input?.addEventListener('keypress', e => {
    if (e.key === 'Enter') sendMessage();
  });

  // Cross-tab real-time sync with Admin panel
  window.addEventListener('storage', e => {
    if (e.key === Store._key('chats') || e.key === 'dipta_chats') {
      loadMessages();
    }
  });

  window.addEventListener('chatUpdated', () => {
    loadMessages();
  });

  // Polling to sync messages from Supabase cloud database
  setInterval(async () => {
    const session = getSession();
    if (session && session.id) {
      try {
        const remote = await Supabase.getById('chats', session.id);
        if (remote) {
          const remoteMsgs = typeof remote.messages === 'string' ? JSON.parse(remote.messages) : (remote.messages || []);
          if (remoteMsgs.length !== (session.messages || []).length) {
            session.messages = remoteMsgs;
            const allChats = Store.getAll('chats');
            const idx = allChats.findIndex(c => c.id === session.id);
            if (idx !== -1) {
              allChats[idx] = { ...allChats[idx], messages: remoteMsgs };
              Store.set('chats', allChats);
            }
            loadMessages();
            return;
          }
        }
      } catch (e) {
        // Polling error ignored
      }
    }
    if (session && session.messages && session.messages.length !== lastMsgCount) {
      loadMessages();
    } else {
      updateBadge();
    }
  }, 3000);

  // Global helper to open live chat from anywhere (e.g. contact form, buttons)
  window.openLiveChat = openChat;

  // Initial load
  loadMessages();
}

