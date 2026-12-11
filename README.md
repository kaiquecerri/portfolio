[🇧🇷 Português](README.pt-BR.md) · 🇺🇸 English

# Portfolio + blog

My personal portfolio and technical blog. A static site with **no build step and no dependencies**: plain HTML, CSS and JavaScript, with a tiny built-in Markdown converter.

**Live:** https://kaiquecerri.github.io/portfolio/
> The site content (articles, project descriptions) is written in Portuguese.

![Home page](docs/screenshots/01-home.png)

## Features

- **Articles** written in Markdown, with a table of contents, reading time, tags and tag filters.
- **Projects** page with technologies, demo and code links.
- **About** page, light/dark theme (follows the system, switchable) and a reading progress bar.
- Hash-based routing (`#/artigos`, `#/projetos`, `#/sobre`), so it works on GitHub Pages without a server.

| Projects | Articles |
|---|---|
| ![Projects](docs/screenshots/02-projetos.png) | ![Articles](docs/screenshots/03-artigos.png) |

## Running locally

The site loads JSON and Markdown with `fetch`, so it needs a local server:

```powershell
python -m http.server 8000
```

Open http://localhost:8000.

## Customizing

- `data/site.json`: name, headline, about text and links.
- `data/projetos.json`: projects (name, description, technologies, `demo` and `codigo` URLs, `destaque` to feature it).
- `data/posts.json` + `posts/*.md`: articles. Add an entry to `posts.json` and a Markdown file named after its `slug`. Images go in `posts/img/`.
- `style.css`: colors and fonts (variables at the top).

## Structure

```text
index.html     page shell
app.js         router and page rendering
md.js          small Markdown converter
style.css      styles and themes
data/          site, projects and posts metadata
posts/         articles in Markdown (+ img/)
```

## Deploy

Published with GitHub Pages from the `main` branch (root folder). Every push to `main` updates the site.
