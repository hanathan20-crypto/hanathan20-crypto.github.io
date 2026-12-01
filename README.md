# Nathan's Website

Static site — no build step. Open `index.html` in a browser.

- `index.html` — profile (bio, photo, links) and the "Stories by Nathan" list.
- `stories/` — one page per story. Write each story inside its `story__body`.
- `tools/build_stories.py` — edit the `STORIES` list there and run
  `python3 tools/build_stories.py` to update the homepage list and create
  pages for new stories. Existing story pages are never overwritten.
- `images/` — put your portrait here and update the `<img>` in `index.html`.
- `styles.css` — all styling.
