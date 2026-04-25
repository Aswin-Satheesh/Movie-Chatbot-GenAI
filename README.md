# Movie Recommendation Chatbot

A fully local, rule-based movie recommendation chatbot with a modern, responsive UI and context-aware intent detection.

## Features
- **No Backend Required**: Runs entirely in the browser using static HTML, CSS, JS, and JSON.
- **Intent Detection**: Detects moods, genres, and contexts from user input.
- **Context Memory**: Remembers past interactions within the same chat session.
- **ChatGPT-Style UI**: Modern design with dark mode, typing animations, and multiple chat support.
- **Rich Dataset**: Includes 50+ movies categorized by various criteria.

## How to Run Locally

Since the application uses `fetch()` to load the `movies.json` dataset, you need to serve the files using a local web server (opening the `index.html` directly from the file system might cause CORS issues in some browsers).

Using Python:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

Using Node.js:
```bash
npx serve
```

## Deployment Instructions

This project is completely static and can be deployed easily on any static file hosting service.

### 1. GitHub Pages
1. Push this entire repository to GitHub.
2. Go to your repository **Settings**.
3. Navigate to **Pages** on the left sidebar.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select `main` (or `master`) branch and the `/ (root)` folder.
6. Click **Save**.
7. Wait a few minutes, and your site will be live at `https://[your-username].github.io/[repo-name]/`.

### 2. Vercel
1. Create a free account at [Vercel](https://vercel.com/).
2. Click **Add New** > **Project**.
3. Connect your GitHub account and import the repository.
4. Leave all build settings as default (since it's plain HTML/CSS/JS).
5. Click **Deploy**. Vercel will instantly build and provide you with a live URL.

### 3. Netlify
1. Create a free account at [Netlify](https://netlify.com/).
2. You can either:
   - **Drag and Drop**: Go to the "Sites" tab and drag the entire project folder directly into the designated area.
   - **Connect Git**: Click "Import from Git", connect your repository, and deploy without any build commands.
3. Netlify will provide a live URL immediately.
