document.addEventListener('DOMContentLoaded', () => {
  const chatArea = document.getElementById('chat-area');
  const userInput = document.getElementById('user-input');
  const sendBtn = document.getElementById('send-btn');
  const themeToggle = document.getElementById('theme-toggle');
  const newChatBtn = document.getElementById('new-chat-btn');
  const chatList = document.getElementById('chat-list');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const sidebar = document.querySelector('.sidebar');
  const suggestionBtns = document.querySelectorAll('.suggestion-btn');

  // Initialize Storage and load chats
  let currentChatId = Storage.getCurrentChatId();
  if (!currentChatId || !Storage.getChats()[currentChatId]) {
    currentChatId = Storage.createChat();
  }

  // Load theme
  const currentTheme = Storage.getTheme();
  document.body.setAttribute('data-theme', currentTheme);
  updateThemeIcon(currentTheme);

  // Initialize UI
  renderChatList();
  renderCurrentChat();

  // Pre-load movies
  ChatEngine.loadMovies();

  // Event Listeners
  sendBtn.addEventListener('click', handleSend);
  userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
  });

  themeToggle.addEventListener('click', () => {
    const newTheme = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', newTheme);
    Storage.setTheme(newTheme);
    updateThemeIcon(newTheme);
  });

  newChatBtn.addEventListener('click', () => {
    currentChatId = Storage.createChat();
    renderChatList();
    renderCurrentChat();
    if (window.innerWidth <= 768) {
      sidebar.classList.remove('open');
    }
  });

  mobileMenuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });

  suggestionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const query = btn.getAttribute('data-query');
      userInput.value = query;
      handleSend();
    });
  });

  // UI Functions
  function updateThemeIcon(theme) {
    const icon = document.getElementById('theme-icon');
    const text = document.getElementById('theme-text');
    if (theme === 'dark') {
      icon.textContent = '☀️';
      text.textContent = 'Light Mode';
    } else {
      icon.textContent = '🌙';
      text.textContent = 'Dark Mode';
    }
  }

  function renderChatList() {
    chatList.innerHTML = '';
    const chats = Storage.getChats();
    const sortedChats = Object.values(chats).sort((a, b) => b.updatedAt - a.updatedAt);

    sortedChats.forEach(chat => {
      const item = document.createElement('div');
      item.className = `chat-item ${chat.id === currentChatId ? 'active' : ''}`;
      
      const titleSpan = document.createElement('span');
      titleSpan.textContent = chat.title || 'New Chat';
      
      const deleteBtn = document.createElement('span');
      deleteBtn.textContent = '✖';
      deleteBtn.style.marginLeft = 'auto';
      deleteBtn.style.opacity = '0.5';
      deleteBtn.style.fontSize = '12px';
      
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        Storage.deleteChat(chat.id);
        if (currentChatId === chat.id) {
          const remainingChats = Object.keys(Storage.getChats());
          if (remainingChats.length > 0) {
            currentChatId = remainingChats[0];
            Storage.setCurrentChatId(currentChatId);
          } else {
            currentChatId = Storage.createChat();
          }
        }
        renderChatList();
        renderCurrentChat();
      });

      item.appendChild(titleSpan);
      item.appendChild(deleteBtn);

      item.addEventListener('click', () => {
        currentChatId = chat.id;
        Storage.setCurrentChatId(currentChatId);
        renderChatList();
        renderCurrentChat();
        if (window.innerWidth <= 768) {
          sidebar.classList.remove('open');
        }
      });
      chatList.appendChild(item);
    });
  }

  function renderCurrentChat() {
    chatArea.innerHTML = '';
    
    // Add intro message
    chatArea.innerHTML = `
      <div class="message bot intro-message">
        <div class="message-content-wrapper">
          <div class="avatar bot-avatar">🤖</div>
          <div class="message-content">
            <p>Hi! I'm your Movie Recommendation Assistant. Tell me your mood, a genre you like, or if you're watching alone or with friends.</p>
          </div>
        </div>
      </div>
    `;

    const chats = Storage.getChats();
    const currentChat = chats[currentChatId];
    
    if (currentChat && currentChat.messages) {
      currentChat.messages.forEach(msg => {
        appendMessage(msg.role, msg.content, msg.rawHtml);
      });
    }
    
    scrollToBottom();
  }

  function appendMessage(role, content, rawHtml = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const wrapper = document.createElement('div');
    wrapper.className = 'message-content-wrapper';

    const avatar = document.createElement('div');
    avatar.className = `avatar ${role}-avatar`;
    avatar.textContent = role === 'bot' ? '🤖' : 'U';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    if (rawHtml) {
      contentDiv.innerHTML = content;
    } else {
      const p = document.createElement('p');
      p.textContent = content;
      contentDiv.appendChild(p);
    }

    wrapper.appendChild(avatar);
    wrapper.appendChild(contentDiv);
    messageDiv.appendChild(wrapper);
    chatArea.appendChild(messageDiv);
    scrollToBottom();
  }

  function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message bot typing-message`;
    messageDiv.id = 'typing-indicator';
    
    messageDiv.innerHTML = `
      <div class="message-content-wrapper">
        <div class="avatar bot-avatar">🤖</div>
        <div class="message-content">
          <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
        </div>
      </div>
    `;
    
    chatArea.appendChild(messageDiv);
    scrollToBottom();
  }

  function hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  function scrollToBottom() {
    chatArea.scrollTo({
      top: chatArea.scrollHeight,
      behavior: 'smooth'
    });
  }

  async function handleSend() {
    const text = userInput.value.trim();
    if (!text) return;

    // UI Updates
    userInput.value = '';
    sendBtn.disabled = true;
    appendMessage('user', text);
    renderChatList(); // Update sidebar to reflect new message/title
    
    // Save User Message
    Storage.addMessage(currentChatId, 'user', text);

    showTypingIndicator();

    // Simulate network delay for natural feel
    setTimeout(async () => {
      try {
        const botResponseHtml = await ChatEngine.getBotResponse(text, currentChatId);
        hideTypingIndicator();
        appendMessage('bot', botResponseHtml, true);
        Storage.addMessage(currentChatId, 'bot', botResponseHtml, true);
      } catch (error) {
        console.error(error);
        hideTypingIndicator();
        const errorMsg = "<p>Sorry, an error occurred while processing your request.</p>";
        appendMessage('bot', errorMsg, true);
        Storage.addMessage(currentChatId, 'bot', errorMsg, true);
      }
      sendBtn.disabled = false;
      userInput.focus();
    }, 1000);
  }
});
