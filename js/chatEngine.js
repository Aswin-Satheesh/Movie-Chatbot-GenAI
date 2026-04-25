const ChatEngine = {
  movies: [],

  async loadMovies() {
    try {
      const response = await fetch('data/movies.json');
      this.movies = await response.json();
    } catch (error) {
      console.error('Failed to load movies dataset:', error);
    }
  },

  // Helper to shuffle array
  shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
  },

  getScore(movie, context) {
    let score = 0;
    if (context.lastGenre.some(g => movie.genres.includes(g))) score += 3;
    if (context.lastMood.some(m => movie.moods.includes(m))) score += 2;
    if (context.lastContext.some(c => movie.contexts.includes(c))) score += 1;
    return score;
  },

  async getBotResponse(input, chatId) {
    if (this.movies.length === 0) {
      await this.loadMovies();
    }

    const currentContext = Storage.getContext(chatId);
    const newIntents = IntentDetector.detect(input);
    
    // Check if any intent was detected. If not, and no past context exists, we might need to fallback.
    const hasNewIntent = newIntents.genres.length > 0 || newIntents.moods.length > 0 || newIntents.contexts.length > 0;
    const hasOldContext = currentContext.lastGenre.length > 0 || currentContext.lastMood.length > 0 || currentContext.lastContext.length > 0;

    if (!hasNewIntent && !hasOldContext) {
      return "<p>Sorry, I didn’t understand your preference. Try telling me your mood or a genre you like.</p>";
    }

    // Clear context if user says 'clear', 'reset' or if they specifically ask for something completely new (optional feature)
    if (input.toLowerCase().includes('clear') || input.toLowerCase().includes('reset')) {
      Storage.clearContext(chatId);
      return "<p>Memory cleared! What would you like to watch now?</p>";
    }

    // Update memory
    Storage.updateContext(chatId, newIntents);
    const updatedContext = Storage.getContext(chatId);

    // Score and sort movies
    const scoredMovies = this.movies.map(movie => ({
      movie,
      score: this.getScore(movie, updatedContext)
    })).filter(m => m.score > 0);

    // If no movies match
    if (scoredMovies.length === 0) {
      return "<p>Sorry, I couldn't find any movies matching exactly that combination. Try clearing your preferences or asking for a different genre.</p>";
    }

    // Sort by score descending
    scoredMovies.sort((a, b) => b.score - a.score);

    // Take top scorers (to add variety, take movies with the highest score and shuffle them)
    const highestScore = scoredMovies[0].score;
    const bestMatches = scoredMovies.filter(m => m.score === highestScore || m.score === highestScore - 1);
    
    const shuffledMatches = this.shuffle(bestMatches).map(m => m.movie);
    
    // Pick 3 to 5 movies
    const numToPick = Math.min(Math.floor(Math.random() * 3) + 3, shuffledMatches.length);
    const selectedMovies = shuffledMatches.slice(0, numToPick);

    return this.generateHtmlResponse(selectedMovies, updatedContext);
  },

  generateHtmlResponse(movies, context) {
    // Generate dynamic overview
    let overviewParts = [];
    if (context.lastGenre.length > 0) overviewParts.push(context.lastGenre.join(' and '));
    if (context.lastMood.length > 0) overviewParts.push(`to make you feel ${context.lastMood.join(' and ')}`);
    if (context.lastContext.length > 0) overviewParts.push(`perfect for watching ${context.lastContext.join(' or ')}`);
    
    const overview = `Here are some ${overviewParts.length > 0 ? overviewParts.join(' ') + ' movies' : 'great movies'} you might enjoy.`;

    let html = `<p><b>Overview:</b> ${overview}</p>`;
    
    html += `<p><b>Recommended Movies:</b></p><ul>`;
    movies.forEach(m => {
      html += `<li>${m.title}</li>`;
    });
    html += `</ul>`;

    html += `<p><b>Why These:</b></p><ul>`;
    movies.forEach(m => {
      html += `<li><b>${m.title}:</b> ${m.reason}</li>`;
    });
    html += `</ul>`;

    html += `<p><b>Examples:</b></p><ul>`;
    movies.forEach(m => {
      html += `<li><b>${m.title}:</b> ${m.highlight}</li>`;
    });
    html += `</ul>`;

    return html;
  }
};
