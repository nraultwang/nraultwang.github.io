# CLAUDE.md

Guidance for Claude Code (claude.ai/code) working in this repository.

## Commands

```bash
bundle install         # Ruby gems (first run / after Gemfile changes)
npm install            # JS tooling (TypeScript, ESLint, stylelint)

npm run serve          # tsc --watch + dev server at http://localhost:4000
npm run build          # compile TS, then build into _site/ (--strict_front_matter)
npm run build:js       # tsc only: assets/ts/ -> assets/js/

npm run check          # THE gate: lint + build + html-proofer + smoke test
npm run lint           # ESLint + stylelint + tsc --noEmit
npm run test:html      # html-proofer: internal links, images, heading anchors
npm run test:smoke     # bin/smoke-test against ./_site
npm run test:links     # external links (slow, flaky — not part of `check`)

bin/new-post "Title" [--math] [--plotly]   # scaffold post + asset folder
bin/import-notion export.zip [--date …]    # Notion export → post
bin/smoke-test [./_site | http://localhost:4000 | https://nraultwang.github.io]
```

Run `npm run check` before pushing. CI runs the same thing.

**`bundle exec jekyll serve` on its own no longer produces a working site.**
`assets/js/` is compiled output (see TypeScript below) and is not in git, so
Jekyll has nothing to copy until `npm run build:js` has run. Use the npm
scripts; they sequence it for you.

**If `bundle` fails with a bundler LoadError:** `Gemfile.lock`'s `BUNDLED WITH`
must name a bundler that is actually installed as a real gem (not just a default
gem). `gem install bundler`, then align the lock.

## Deployment

GitHub Actions builds and deploys (`.github/workflows/pages.yml`): lint → build →
html-proofer → smoke test → deploy, then a non-blocking smoke test against the
live URL. A red check means no deploy.

This requires GitHub Pages to be set to **`build_type: workflow`**, not the
legacy Jekyll builder. The legacy builder only allows whitelisted plugins and
**`jekyll-toc` is not among them**, so on legacy the `toc_only` filter is unknown
and the build breaks. Verify with:

```bash
gh api repos/nraultwang/nraultwang.github.io/pages --jq .build_type   # → "workflow"
```

## Architecture

Jekyll static site: Markdown + Liquid → HTML in `_site/`. Plugins are allowed
because Actions does the build.

### Layout

Two-column grid: sticky left nav, centered reading column. The right gutter holds
floating notes at wide viewports.

```
top-header (sticky, full-width)
  site-title   [mobile nav — hidden on desktop]   → search | dark mode

layout-wrapper (grid: [1fr] [--sidebar-width] [--sidebar-gap] [--content-width] [1fr])
  aside.sidebar-left (sticky) ← hidden ≤bp-sidebar-hide
    Home
    Blog                    ← active section
      In this post          ← the page's own h2/h3s, nested INSIDE the
        Section A              active nav item (not below the whole nav)
        Section B
    Projects
    Research

  main.main-content
    breadcrumbs
    {{ content }}        ← notes float right at ≥bp-note-float
    footer
```

### Navigation — single source of truth

`_data/nav.yml` defines the sections. `_includes/nav.html` renders it for both
the sidebar (`variant="sidebar"`) and the mobile header (`variant="header"`);
`_includes/breadcrumbs.html` derives the trail from the same data.

**To add a nav section, edit `_data/nav.yml` and nothing else.**

Active state is one key: `page.section`, matched against a nav entry's `id`. Set
it in front matter, or via `defaults:` in `_config.yml` (posts → `blog`,
`proj*_web` → `projects`). Do not reintroduce `page.category` / `page.layout` /
URL-string tests — that is what drifted before.

### Table of contents

Built at build time by `jekyll-toc` (`content | toc_only` in `default.html`),
gated on `page.toc`. Anchors come from kramdown, which generates unique IDs.

Hand-written HTML pages need explicit `id=` on their headings —
`jekyll-toc`'s `inject_anchors` does not write `id` attributes. `research.html`,
`projects.html` and `index.html` carry them. html-proofer's internal-hash check
catches any that are missed.

**Levels are h1–h3 and site-wide.** `jekyll-toc` reads `min_level` / `max_level`
from site config only — there is no per-page override (see its
`configuration.rb`). `min_level` has to be 1 because the Notion write-ups use
`<h1>` as their top-level divider; `proj3_web` has six h1s and no h2s at all.

**Consequence: any `<h1>` inside `content` needs `class="no_toc"`**, or
`jekyll-toc` lists it *and* links it to an anchor that does not exist. That
means page titles. `_layouts/post.html` carries the class (note that
`default.html` runs `toc_only` on the output of `post.html`, so the post title
*is* in scope), as do `research.html`, `projects.html`, `index.html`, and the
`<h1 class="page-title">` plus the author-byline `<h3>` in each write-up.
Forget one and html-proofer fails the build — that is the intended safety net.

`assets/ts/toc.ts` only does scroll-spy.

### Notes

`assets/ts/notes.ts` places notes by viewport, with **no reader-facing control**:
margin above `bp-note-float`, end below it, re-evaluated live on resize. There
used to be a Margin | End | Off toggle persisted in localStorage; it was removed
because the viewport fully determines the answer, so the choice was one the
reader had no basis to make. Don't reintroduce it — and note that `off` is gone
with it, so no `[data-notes="off"]` rules.

Notes never fall back to hover-only. That hid content from touch users and
looked like the notes had vanished. The popup CSS survives only as the no-JS
fallback.

**One note type, auto-numbered.** There used to be two includes — an unnumbered
`marginnote` with a `†` and a `sidenote` whose number you passed in yourself.
They had become the same thing, and hand-numbering drifted: the list at the foot
of the page numbers itself, so a note written as `num=1` could render as item 3
and its back-link looked like it went somewhere unrelated. `_includes/note.html`
now assigns the number at build time via a Liquid counter (`assign` inside an
include writes to the page scope, which is what makes it carry from one call to
the next), so the marker and the list cannot disagree. Both `#note-N` anchors are
real, so html-proofer verifies every marker→note pair on each build.

The superscript number is always visible: it identifies which word a note
annotates and is the jump link once notes are at the foot of the page. That jump
uses `behavior: 'instant'` — not the default `'auto'`, which defers to CSS
`scroll-behavior` and so could silently pick up an animation later.

Hover behaviour differs by mode. In **Margin** the note is already on screen, so
hovering only highlights the marker–note pair (pure CSS, `[data-notes="margin"]
.note-wrap:hover`). In **End** it shows a popup preview: `notes.js` borrows
the note element into a single shared `.note-popup` and returns it afterwards, so
the note is never duplicated. The popup is itself a hover target, so a note
containing a link stays open long enough to click it.

**The trap, which has now bitten twice:** a note is authored with `float: right`
and `margin-right: -(--note-width + --note-gap)` so it can sit in the gutter. Any
container `notes.js` reparents it *into* must reset that, or the note renders
outside its new box entirely. `.endnotes-item` and `.note-popup` share one reset
rule for exactly this reason — extend that selector list rather than writing a
third copy. Two-class selectors are also required there, to outrank the
single-class no-JS fallback in the `max-width: 1360px` block.

### Search

`search.json` is **opt-out**: every post, and every page that does not set
`search: false`, is indexed. It used to whitelist four URLs, which silently left
the seven write-ups — ~95 KB, most of the site's prose — unsearchable. Opted out
today: `smoke-test.md`, `license.md`, `apple_cpu.md`.

`bin/smoke-test` asserts the index covers `/final_proj_web/` and excludes
`/smoke-test/`, because a Liquid loop that indexes nothing fails silently.

### CSS design tokens

All in `:root` in `style.css`. **Change values there, never at call sites.**
`[data-theme="dark"]` overrides every colour token, including `--success`,
`--warning`, `--danger` and the `--shadow-*` family. There should be zero
hardcoded colours outside `:root`; stylelint will not catch a new one, so don't
add one.

| Variable | Default | Purpose |
|---|---|---|
| `--content-width` | 760px | Reading column |
| `--sidebar-width` | 160px | Left nav |
| `--sidebar-gap` | 80px | Sidebar → content gap |
| `--content-pad` | 40px (20px mobile) | Padding inside `.main-content` |
| `--nav-height` | 56px | Sticky top nav |
| `--note-width` | 160px | Floating note width |
| `--note-gap` | 20px | Content edge → note gap |
| `--note-popup-width` | 240px | No-JS hover popup width |
| `--breakout-wide` / `--breakout-full` | 60px / 120px | Figure breakout per side |

### Responsive breakpoints

CSS custom properties cannot be used inside `@media` conditions (a spec rule, not
a browser bug), so breakpoints are hardcoded but derived from the variables
above. The derivation table lives in `style.css` just before the `@media` blocks.

| Name | Value | Formula |
|---|---|---|
| `bp-note-float` | 1360px | fixed-cols + 2 × (note-width + note-gap) = 1000 + 360 |
| `bp-sidebar-hide` | 1040px | fixed-cols + 40 |
| `bp-mobile` | 720px | tighten chrome |
| `bp-xs` | 480px | scale type, stack cards |

**Changing a grid variable means recomputing these** — and `bp-note-float` is
also hardcoded in `assets/ts/notes.ts`. Keep them in step.

### Key files

| File | Role |
|---|---|
| `_config.yml` | Config, plugins, `defaults:`, toc settings, `smoke_test_path` |
| `_data/nav.yml` | Nav single source of truth |
| `_layouts/default.html` | Master template (166 lines; only 2 inline scripts, both required) |
| `_layouts/post.html` | Thin wrapper for `_posts/` |
| `_includes/nav.html` | Nav for sidebar + header |
| `_includes/breadcrumbs.html` | Breadcrumbs from `nav.yml` |
| `_includes/asset_path.html` | Resolves bare filenames to the post's asset folder |
| `_includes/widget.html` | Mounts `assets/js/widgets/<name>.js` (compiled from `.ts`) |
| `assets/css/style.css` | All styling |
| `assets/css/rouge.css` | **Generated** syntax highlighting — see below |
| `assets/ts/{toc,notes,theme,search,email,figures}.ts` | Site JS — **the source you edit** |
| `assets/ts/widgets/` | Per-post interactive code |
| `assets/js/**` | **Generated by tsc. Gitignored. Never edit.** |
| `tsconfig.json` | Compiler settings, with the reasoning for each |
| `types/globals.d.ts` | Declarations for the CDN globals (Fuse, Plotly) |
| `bin/{new-post,import-notion,smoke-test}` | Authoring + verification |
| `smoke-test.md` | Unlisted components page at `/smoke-test/` |
| `search.json` | Search index: every post and page except `search: false` |

### Syntax highlighting

Rouge, at **build time** — code renders with JavaScript disabled. There is no
client-side highlighter; do not add one. Regenerate the stylesheet with:

```bash
bundle exec rougify style github.light --scope .highlight
bundle exec rougify style github.dark  --scope '[data-theme="dark"] .highlight'
```

### Third-party (CDN)

| Tool | Loaded |
|---|---|
| MathJax 3.2.2 | Only when a page sets `math: true` |
| Plotly 2.32.0 | Only when a page sets `plotly: true` — once, from the layout |
| Fuse.js 6.6.2 | Deferred; the index is fetched on first search |
| Google Fonts | Every page |

Never add a `<script src="…plot.ly…">` to a post; set `plotly: true` instead.

## Component library (`_includes/`)

```liquid
{% include figure.html src="fig1.png" caption="Caption." wide=true %}
{% include video.html src="demo.mp4" caption="Caption." %}
{% include callout.html title="Note" body=_body type="warning" %}
{% include note.html text="Numbered note; floats into the gutter. HTML allowed." %}
{% include widget.html name="damped-sinusoid" height="460px" %}
```

`src` may be a bare filename — `asset_path.html` resolves it against the post's
own folder (`assets/posts/<post-filename>/`). Absolute paths and URLs pass
through unchanged.

Figure widths: default, `wide=true`, `full_bleed=true`.

The live reference for every component is `/smoke-test/`.

## Adding content

**New post:** `bin/new-post "Title" [--math] [--plotly]`. Creates the Markdown
file and its asset folder. No `layout:` line — `defaults:` supplies it.

**From Notion:** export as *Markdown & CSV*, then `bin/import-notion export.zip`.
It strips Notion's hash suffixes, copies assets, rewrites images as includes, and
escapes literal `{{` / `{%` (which otherwise break the build). Review the output.

**Interactive content:** put the code in `assets/ts/widgets/<name>.ts` and mount
it with `{% include widget.html name="<name>" %}` — the include points at the
compiled `assets/js/widgets/<name>.js`. Do not write inline `<script>` in
Markdown; neither ESLint nor tsc can see it.

**New nav section:** add an entry to `_data/nav.yml`.

## The unlisted smoke-test page

`smoke-test.md` renders every component at `/smoke-test/` — same URL locally and
in production. It is a **page, not a post**, which is what keeps it out of the
blog listing, `search.json`, `sitemap.xml` and `feed.xml` with no filtering code.
(`jekyll-feed` has no per-post exclude, so a `hidden:` flag on a post would still
leak into RSS.) `bin/smoke-test` asserts ~40 markers against it, plus a few
against `/search.json` and `/final_proj_web/`.

When you add a component, add it to `smoke-test.md` and add a check to
`bin/smoke-test`.

## Legacy project write-ups

`proj*_web/` and `final_proj_web/` are Notion-exported CS180 write-ups, **linked
externally from the CS180 class site**. Never rename, move, or delete them or
their internal filenames.

They are **HTML** exports, not Markdown, so kramdown never touches them and
writes no heading IDs — but Notion already put a UUID `id` on every heading, so
a ToC has real anchors to link to.

They carry front matter, so they are rendered Jekyll pages, not static
passthrough. `_config.yml` scopes to them:

- `render_with_liquid: false` — `final_proj_web/index.html` contains
  `\hat{{C}}` in MathML, which Liquid parsed as a tag and ate on every build.
- `toc: true` — these are the longest documents on the site and the ones that
  most need a section list. This was `false` on the theory that Nokogiri over
  seven 130–350 KB docs was expensive; measured, it is **96 ms for all seven**.
- `section: projects`.

Editing them **in place** is fine — that is how `no_toc` and the `title:` front
matter got there. What must never change is a path: no renaming, moving, or
deleting a folder or an internal filename.

Image recompression, **in place only**:

```bash
sips -Z 2048 -s format jpeg -s formatOptions 85 path/to/image.jpg
sips -Z 2048 path/to/image.png
ffmpeg -i animation.gif -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" \
       -c:v libx264 -pix_fmt yuv420p -movflags +faststart out.mp4
```

## Linting

ESLint (`eslint.config.js`) covers `assets/ts/**`, including `widgets/`. It
explicitly ignores `assets/js/**`, which is build output.
Stylelint (`.stylelintrc.json`) runs a deliberately narrow rule set — typos and
dead code only. `stylelint-config-standard` produces dozens of
`no-descending-specificity` complaints on this hand-written CSS, which trains you
to ignore the tool; don't adopt it.

The two remaining inline `<script>` blocks in `default.html` are not linted and
must stay inline: the pre-paint theme init (a deferred file cannot prevent a
flash of light theme) and the MathJax config (must precede the MathJax load).

## TypeScript

Sources live in `assets/ts/` and compile to `assets/js/`, which is **gitignored
build output**. Jekyll copies `assets/js/` into `_site` exactly as it always did
and knows nothing about TypeScript.

`tsc` does both the checking and the emit. There is deliberately no bundler:
every file is a standalone IIFE loaded with `<script defer>`, nothing imports
anything, so there is nothing to bundle. Do not swap in esbuild or swc as a
"faster tsc" — they strip types **without checking them**, which would leave the
build step and remove the entire benefit.

`strict` is on and the codebase is clean under it.

Three things to know:

- **The file you edit is not the file that ships.** Fixing something in
  `assets/js/` is silently discarded by the next build.
- **A top-level `import` or `export` would break the site at runtime**, not at
  build time: it turns the file into an ES module, and a plain `<script defer>`
  cannot load one. `eslint.config.js` bans that syntax; `bin/smoke-test` also
  asserts the served JS contains none.
- **Files share one global scope in the checker's view** (they are scripts, not
  modules). Everything lives inside an IIFE, which is what stops two files
  colliding on a top-level name.

`bin/smoke-test` fetches `/assets/js/notes.js` and greps it, so a skipped
compile fails loudly — locally and against the deployed site.

For a genuinely complex widget that needs bundling or npm dependencies, add
esbuild for that widget alongside `tsc --noEmit`, rather than replacing it.
