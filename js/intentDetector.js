const IntentDetector = {
  dictionaries: {
    genres: {
      action: ['action', 'fight', 'explosion', 'adventure', 'shooting', 'car chase'],
      comedy: ['comedy', 'funny', 'laugh', 'hilarious', 'humor', 'joke', 'amusing'],
      horror: ['horror', 'scary', 'terrifying', 'fear', 'ghost', 'spooky', 'frightening'],
      thriller: ['thriller', 'suspense', 'tense', 'mystery', 'edge of seat', 'plot twist'],
      romance: ['romance', 'love', 'romantic', 'couple', 'date', 'relationship'],
      "sci-fi": ['sci-fi', 'science fiction', 'space', 'alien', 'future', 'time travel'],
      "feel-good": ['feel good', 'feel-good', 'uplifting', 'heartwarming', 'happy', 'cheer me up'],
      dark: ['dark', 'grim', 'gritty', 'disturbing', 'psychological', 'cynical']
    },
    moods: {
      happy: ['happy', 'great', 'good', 'joyful', 'cheerful', 'upbeat'],
      sad: ['sad', 'depressed', 'down', 'cry', 'heartbroken', 'gloomy'],
      bored: ['bored', 'boring', 'nothing to do', 'kill time', 'yawn'],
      excited: ['excited', 'pumped', 'hyped', 'energetic', 'thrilled']
    },
    contexts: {
      alone: ['alone', 'by myself', 'solo', 'single', 'just me'],
      "with friends": ['with friends', 'group', 'party', 'buddies', 'friends', 'together'],
      night: ['night', 'late', 'evening', 'dark', 'midnight', 'sleepover'],
      weekend: ['weekend', 'saturday', 'sunday', 'day off', 'holiday']
    }
  },

  normalize(text) {
    return text.toLowerCase().replace(/[^\w\s-]/g, '').trim();
  },

  detect(input) {
    const normalizedInput = this.normalize(input);
    const tokens = normalizedInput.split(/\s+/);
    
    let detectedGenres = [];
    let detectedMoods = [];
    let detectedContexts = [];

    // Check genres
    for (const [intent, keywords] of Object.entries(this.dictionaries.genres)) {
      if (keywords.some(kw => normalizedInput.includes(kw))) {
        detectedGenres.push(intent);
      }
    }

    // Check moods
    for (const [intent, keywords] of Object.entries(this.dictionaries.moods)) {
      if (keywords.some(kw => normalizedInput.includes(kw))) {
        detectedMoods.push(intent);
      }
    }

    // Check contexts
    for (const [intent, keywords] of Object.entries(this.dictionaries.contexts)) {
      if (keywords.some(kw => normalizedInput.includes(kw))) {
        detectedContexts.push(intent);
      }
    }

    return {
      genres: detectedGenres,
      moods: detectedMoods,
      contexts: detectedContexts
    };
  }
};
