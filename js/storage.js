const Storage = {
  getChats() {
    const chats = localStorage.getItem('movieChats');
    return chats ? JSON.parse(chats) : {};
  },

  saveChats(chats) {
    localStorage.setItem('movieChats', JSON.stringify(chats));
  },

  getCurrentChatId() {
    return localStorage.getItem('movieCurrentChatId');
  },

  setCurrentChatId(chatId) {
    localStorage.setItem('movieCurrentChatId', chatId);
  },

  getTheme() {
    return localStorage.getItem('movieTheme') || 'light';
  },

  setTheme(theme) {
    localStorage.setItem('movieTheme', theme);
  },

  createChat() {
    const chats = this.getChats();
    const chatId = 'chat_' + Date.now();
    chats[chatId] = {
      id: chatId,
      title: 'New Chat',
      messages: [],
      context: {
        lastGenre: [],
        lastMood: [],
        lastContext: []
      },
      updatedAt: Date.now()
    };
    this.saveChats(chats);
    this.setCurrentChatId(chatId);
    return chatId;
  },

  deleteChat(chatId) {
    const chats = this.getChats();
    delete chats[chatId];
    this.saveChats(chats);
  },

  addMessage(chatId, role, content, rawHtml = false) {
    const chats = this.getChats();
    if (!chats[chatId]) return;
    
    // Auto-generate title from first user message
    if (role === 'user' && chats[chatId].messages.length === 0) {
      chats[chatId].title = content.substring(0, 30) + (content.length > 30 ? '...' : '');
    }

    chats[chatId].messages.push({
      role,
      content,
      rawHtml
    });
    chats[chatId].updatedAt = Date.now();
    this.saveChats(chats);
  },

  updateContext(chatId, newContext) {
    const chats = this.getChats();
    if (!chats[chatId]) return;
    
    // Overwrite the context if new intents are provided
    if (newContext.genres && newContext.genres.length > 0) {
      chats[chatId].context.lastGenre = newContext.genres;
    }
    if (newContext.moods && newContext.moods.length > 0) {
      chats[chatId].context.lastMood = newContext.moods;
    }
    if (newContext.contexts && newContext.contexts.length > 0) {
      chats[chatId].context.lastContext = newContext.contexts;
    }
    
    this.saveChats(chats);
  },

  getContext(chatId) {
    const chats = this.getChats();
    if (!chats[chatId]) return { lastGenre: [], lastMood: [], lastContext: [] };
    return chats[chatId].context;
  },

  clearContext(chatId) {
    const chats = this.getChats();
    if (!chats[chatId]) return;
    chats[chatId].context = {
      lastGenre: [],
      lastMood: [],
      lastContext: []
    };
    this.saveChats(chats);
  }
};
