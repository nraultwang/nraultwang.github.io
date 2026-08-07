# Nicolas Rault-Wang | Personal Website

Personal academic and research site: Jekyll, hosted on GitHub Pages, built and
deployed by GitHub Actions.

## Local development

```bash
bundle install     # Ruby gems
npm install        # ESLint + stylelint

npm run serve      # http://localhost:4000, livereload
npm run check      # lint + build + link check + smoke test — run before pushing
```

## Writing a post

```bash
bin/new-post "Diffusion models from scratch" --math
```

That creates `_posts/YYYY-MM-DD-diffusion-models-from-scratch.md` and a matching
`assets/posts/YYYY-MM-DD-diffusion-models-from-scratch/` folder. Drop images in
the folder and reference them by bare filename:

```liquid
{% include figure.html src="fig1.png" caption="What to notice." %}
```

Front matter flags: `math: true` for LaTeX, `plotly: true` for charts. Neither
loads unless asked for.

**From Notion:** export the page as *Markdown & CSV*, then
`bin/import-notion ~/Downloads/Export-abc.zip`. Review the result — it prints
what needs a human eye.

**Interactive content:** put the code in `assets/js/widgets/<name>.js` and mount
it with `{% include widget.html name="<name>" %}`, so it's covered by linting.

Every component is demonstrated live at **`/smoke-test/`** — an unlisted page
that doubles as a deployment sanity check.

## Structure

```
_config.yml            plugins, defaults, toc settings
_data/nav.yml          navigation — the single source of truth
_layouts/              default.html, post.html
_includes/             figure, video, callout, marginnote, sidenote, widget,
                       nav, breadcrumbs, asset_path
_posts/                blog posts
assets/css/style.css   all styling (tokens in :root, dark mode via [data-theme])
assets/css/rouge.css   generated syntax highlighting (light + dark)
assets/js/             site JS — all linted
assets/js/widgets/     per-post interactive code
assets/posts/<slug>/   per-post media
bin/                   new-post, import-notion, smoke-test
smoke-test.md          unlisted component reference at /smoke-test/
proj*_web/             CS180 write-ups — externally linked, DO NOT move or rename
```

## Features

| Feature | How |
|---|---|
| LaTeX | `$…$` / `$$…$$`, with `math: true` |
| Syntax highlighting | Rouge, at build time — works with JS disabled |
| Fuzzy search | ⌘K / Ctrl+K, with arrow-key navigation |
| Dark mode | Nav toggle; follows the OS until you choose |
| Table of contents | Built at build time, nested under the active nav section |
| Notes | Margin notes and sidenotes; in the gutter when there's room, at the foot of the page when there isn't |
| Figures | `figure.html`, optional `wide` / `full_bleed` |
| Video | `video.html` (prefer MP4 over GIF) |
| Charts | `plotly: true` + a widget |

## Deployment

Push to `main`. GitHub Actions lints, builds, checks every internal link and
heading anchor, smoke-tests the output, and only then deploys — then smoke-tests
the live site.

This needs GitHub Pages set to **GitHub Actions** as the source, not the legacy
Jekyll builder (which forbids `jekyll-toc`).

## Design decisions

- **Two-column layout** — sticky left nav, 760px reading column, right gutter for notes
- **Nav from one file** — `_data/nav.yml` drives sidebar, header, and breadcrumbs
- **Build-time everything** — ToC and highlighting need no JavaScript
- **Notes never hide** — below 1360px they move to the end rather than becoming hover-only
- **Design tokens only** — no hardcoded colours outside `:root`
- **`proj*_web/` URLs are permanent** — externally linked; never rename, move, or delete
