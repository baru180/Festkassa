# Human meets Tech

Four small browser games about using AI wisely. Plain HTML, CSS and JavaScript, no build step.

| Folder | Game |
|---|---|
| `story/` | One day, eight choices |
| `run/` | Jump and run |
| `race/` | Kart race |
| `quiz/` | 1, 2 or 3 quiz |

- `assets/questions.js`: the 160 "wise choice" questions, shared by all games
- `quiz/facts.js`: the 120 knowledge questions of the quiz
- `assets/`: fonts (SIL Open Font License), start page and link preview pictures

On the server, Caddy serves this folder at `https://YOUR-ADDRESS/games/` (see `deploy/Caddyfile`). It is separate from Festkassa:
the pages can't call the Festkassa API, and best scores stay in the player's browser. Caddy fills in `<<<.Host>>>` for the link previews.

To try it locally: `python3 -m http.server` in this folder.
