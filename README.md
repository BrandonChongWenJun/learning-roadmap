# Personal Learning Roadmap Tracker

A clean, interactive, and dark-themed static web application to track your learning progress. Built with pure Vanilla JavaScript, HTML, and CSS.

## Features

- **Interactive Tree View**: Visual roadmap organization using a dynamic tree.
- **Topic Details**: Click any node to view and manage learning items.
- **Progress Tracking**: Completion percentages are calculated automatically and propagated up the tree.
- **Interactive Checklist**: Track items, mark them as 'Important' (Star), and link to resources.
- **Dynamic Content**: Add new child topics and learning items directly in the app.
- **Persistence**: All data is saved to your browser's LocalStorage, so you won't lose progress on refresh.
- **Responsive**: Works on desktop and mobile.

## Project Structure

- `index.html`: Main application structure.
- `styles.css`: All styling, implementing the dark theme and tree visualization.
- `script.js`: Core logic for state management, rendering, and interactions.

## How to Deploy to GitHub Pages

Since this is a static web application (no backend, no build step), deploying it is extremely simple:

1.  **Create a Repository**:
    *   Go to [GitHub](https://github.com/new) and create a new repository (e.g., `learning-roadmap`).

2.  **Push Files**:
    *   Initialize git in this folder: `git init`
    *   Add files: `git add .`
    *   Commit: `git commit -m "Initial commit"`
    *   Add remote: `git remote add origin https://github.com/YOUR_USERNAME/learning-roadmap.git`
    *   Push: `git push -u origin main`

3.  **Enable GitHub Pages**:
    *   Go to your repository **Settings** tab.
    *   Click on **Pages** in the left sidebar.
    *   Under **Build and deployment** > **Source**, select **Deploy from a branch**.
    *   Under **Branch**, select `main` (or `master`) and `/ (root)`.
    *   Click **Save**.

4.  **Visit Your Site**:
    *   After a minute or two, refresh the Pages settings. You will see your live URL (e.g., `https://yourusername.github.io/learning-roadmap/`).

## Usage

- **Add Topic**: Click the `+` button on a node to add a child topic.
- **Delete Topic**: Click the Trash icon on a node (Root node cannot be deleted).
- **Add Item**: Inside a topic, use the form at the bottom to add new learning tasks.
- **Reset**: Click "Reset Progress" in the header to wipe all data and return to defaults.
