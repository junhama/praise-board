let messages = [];

// Load from localStorage if available
if (localStorage.getItem('messages')) {
  messages = JSON.parse(localStorage.getItem('messages'));
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('message-form');
  const nicknameInput = document.getElementById('nickname');
  const messageInput = document.getElementById('message');
  const messagesContainer = document.getElementById('messages');

  // Initialize display
  displayMessages();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nickname = nicknameInput.value.trim() || '匿名';
    const messageText = messageInput.value.trim();
    if (messageText === '') return;

    const newMessage = {
      id: Date.now(),
      nickname: nickname,
      text: messageText,
      timestamp: new Date().toISOString(),
      hearts: 0
    };

    messages.push(newMessage);
    saveMessages();
    displayMessages();

    // Clear inputs
    nicknameInput.value = '';
    messageInput.value = '';
  });
});

function saveMessages() {
  localStorage.setItem('messages', JSON.stringify(messages));
}

function displayMessages(filter = 'all') {
  const messagesContainer = document.getElementById('messages');
  messagesContainer.innerHTML = '';

  const filteredMessages = messages.filter(msg => {
    const msgDate = new Date(msg.timestamp);
    const now = new Date();
    if (filter === 'today') {
      return isSameDay(msgDate, now);
    } else if (filter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return msgDate >= weekAgo;
    }
    return true; // all
  });

  // Sort by timestamp descending
  filteredMessages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  filteredMessages.forEach(msg => {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message';
    messageDiv.innerHTML = `
      <div class="message-header">
        <span class="nickname">${escapeHtml(msg.nickname)}</span>
        <span class="timestamp">${formatTimestamp(msg.timestamp)}</span>
      </div>
      <div class="message-text">${escapeHtml(msg.text)}</div>
      <button class="heart-button" onclick="toggleHeart(${msg.id})">
        ♥ ${msg.hearts}
      </button>
    `;
    messagesContainer.appendChild(messageDiv);
  });

  // Update active filter button
  document.querySelectorAll('#filter button').forEach(btn => {
    btn.classList.remove('active');
    if (filter === 'all' && btn.textContent.trim() === 'すべて') btn.classList.add('active');
    if (filter === 'today' && btn.textContent.trim() === '今日') btn.classList.add('active');
    if (filter === 'week' && btn.textContent.trim() === '週間') btn.classList.add('active');
  });
}

function toggleHeart(id) {
  const msg = messages.find(m => m.id === id);
  if (msg) {
    msg.hearts++;
    saveMessages();
    displayMessages(); // Re-render to update heart count
  }
}

function formatTimestamp(timestampString) {
  const options = { hour: '2-digit', minute: '2-digit' };
  return new Date(timestampString).toLocaleTimeString('ja-JP', options);
}

function isSameDay(date1, date2) {
  return date1.toDateString() === date2.toDateString();
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}
