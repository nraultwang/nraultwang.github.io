---
layout: post
title: "Site Components — smoke test"
date: 2026-05-23
permalink: /smoke-test/
section: blog
toc: true
math: true
plotly: true
# Deployed but undiscoverable. This is a PAGE, not a post, which is what keeps it
# out of site.posts and therefore out of the blog listing, search.json and
# feed.xml automatically — jekyll-feed has no per-post exclude, so filtering a
# post would have leaked it into the RSS feed.
#   noindex:  emits <meta name="robots" content="noindex,nofollow">
#   sitemap:  keeps it out of sitemap.xml (honoured by jekyll-sitemap)
# The permalink is fixed, so the URL is the same locally and in production:
#   local  http://localhost:4000/smoke-test/
#   live   https://nraultwang.github.io/smoke-test/
# Verify with: bin/smoke-test [./_site | http://localhost:4000 | <live url>]
noindex: true
sitemap: false
search: false          # unlisted: keep it out of the search index too
---

*Note to self: this post documents the interactive and visual components available on this site.
Keep it up to date as you add new things!*

---

## Copyable LaTeX math

MathJax 3 loads only on posts that set `math: true` in their front matter. Right-click any rendered equation → **Copy TeX** to get the raw LaTeX.

Inline math with `$...$`: The ELBO is $\mathcal{L}(\theta, \phi; x)$.

Display math with `$$...$$`:

$$
\mathcal{L}(\theta, \phi; x) = \mathbb{E}_{q_\phi(z|x)} \left[ \log p_\theta(x|z) \right] - D_{KL}\!\left( q_\phi(z|x) \| p(z) \right)
$$

Matched filters in signal processing:

$$
h_{\text{MF}}(t) = s^*(T - t), \quad \text{SNR}_{\text{out}} = \frac{2E_s}{N_0}
$$

---

## Code with copy button

Code blocks get a **Copy** button on hover (top-right of the block). Syntax highlighting is done at build time by Rouge, so it works with JavaScript disabled and follows the light/dark theme.

```python
import numpy as np

def matched_filter(signal, template):
    """Cross-correlate signal with conjugate-flipped template."""
    h = np.conj(template[::-1])
    return np.convolve(signal, h, mode='full')
```

```bash
bundle exec jekyll serve   # local dev at http://localhost:4000
npm run lint               # ESLint check on assets/js/
```

---

## Figures

Standard figure (using the `_includes/figure.html` include):

{% include figure.html
   src="/proj4ab_web/CS180%20Project%204%20Image%20Warping%20and%20Mosaicing%20%26%20Feat%2012c4d556e62b80a79e64c5a59c6e237a/4a-mosaic_etch_alley_short_0.png"
   caption="Standard figure — Etch Alley mosaic from CS180 Project 4A (manual keypoint stitching)." %}

Wide figure — breaks noticeably past the text column. Great for panoramas:

{% include figure.html
   src="/proj4ab_web/CS180%20Project%204%20Image%20Warping%20and%20Mosaicing%20%26%20Feat%2012c4d556e62b80a79e64c5a59c6e237a/4b-AUTO-mosaic_glade_lights_0%201.png"
   caption="Wide figure — auto-stitched glade panorama from CS180 Project 4B (Harris corners + RANSAC homography)."
   wide=true %}

You can also use raw HTML for full control:

```html
<figure class="wide">
  <img src="/path/to/image.png" alt="description" loading="lazy">
  <figcaption>Caption text.</figcaption>
</figure>
```

---

## Callout boxes

{% capture _note %}
Use callouts to highlight definitions, key results, or caveats.
Markdown works inside: **bold**, `code`, $E=mc^2$.
{% endcapture %}
{% include callout.html title="Note" body=_note %}

{% capture _warn %}
This is a warning callout. Use for gotchas or things that commonly go wrong.
{% endcapture %}
{% include callout.html title="Warning" body=_warn type="warning" %}

{% capture _tip %}
Success / tip variant.
{% endcapture %}
{% include callout.html title="Tip" body=_tip type="success" %}

---

## Margin notes and hover tooltips

A `†` marker always marks the annotated word. Where the note itself appears is
controlled by the **Notes** toggle at the top of this page:

- **Margin** — the note floats into the right gutter, Tufte-style. Needs a
  viewport wider than 1360px (the point at which the gutter is wide enough).
  Narrower than that, there is no gutter to float into, so notes fall back to
  **End** rather than hiding — the toggle says so when it happens.
- **End** — all notes are collected into a numbered list at the foot of the
  page. Click a marker to jump down, `↩` to jump back.
- **Off** — notes are hidden and their markers dimmed.

Try it — resize the window, or use the toggle above:

This sentence discusses signal detection theory.{% include marginnote.html text="The Neyman–Pearson lemma establishes that the likelihood ratio test is the most powerful test for simple hypotheses. It underpins the design of optimal detectors in radar and communications." %} Optimal detectors exploit the structure of the noise distribution.{% include marginnote.html text="Under AWGN, the optimal receiver is the matched filter — it maximizes output SNR by correlating the observation with the expected signal waveform." %}

```liquid
{% raw %}...signal detection theory.{% include marginnote.html text="Note text here." %} Next sentence.{% endraw %}
```

No space before the tag. The `†` appears right after the word the note annotates.

---

## Numbered sidenotes and hover citations

Sidenotes are the numbered-citation version of margin notes. The superscript number is the hover trigger at narrow widths, and the note floats in the margin at wide widths.

The matched filter{% include sidenote.html num=1 text="The matched filter (correlator receiver) is the optimal linear detector under AWGN: it maximizes output SNR by correlating the received signal with a conjugate-flipped replica of the template. See Turin, 1960, <em>IRE Trans. Inf. Theory</em>." %} is the foundation of coherent radar and communication receivers. Applying it requires knowledge of the waveform{% include sidenote.html num=2 text="When the target has significant radial velocity, the replica must be Doppler-compensated. Pulse-Doppler radars do this by processing a bank of matched filters spanning the expected Doppler interval." %} at the receiver.

**How to write one:**

```liquid
{% raw %}The matched filter{% include sidenote.html num=1 text="Turin (1960). <em>IRE Trans. Inf. Theory</em>, 6(3), 311–329." %} maximizes SNR.{% endraw %}
```

**With a link in the note text** (`text` accepts raw HTML):

```liquid
{% raw %}...the ELBO objective{% include sidenote.html num=2 text="See <a href='https://arxiv.org/abs/1312.6114'>Kingma & Welling (2013)</a>, eq. 4." %} lower-bounds the log-likelihood.{% endraw %}
```

**With a literature note (math + sidenote combined):**

$$
\text{SNR}_{\text{out}} = \frac{2E_s}{N_0}
$$

This bound{% include sidenote.html num=3 text="The bound is tight: a matched filter <em>achieves</em> SNR = 2E/N₀, not merely approaches it. The proof follows from Cauchy-Schwarz applied to the cross-correlation integral." %} is tight and achieved by the matched filter. It depends only on signal energy $E_s$ and noise spectral density $N_0$, not the waveform shape.

Sidenotes follow the same **Notes** toggle as margin notes: in the gutter above 1360px, collected at the foot of the page below that or on demand, or hidden entirely.

### HTML comments (invisible notes to yourself)

Drop invisible notes anywhere in a post — they appear in the Markdown source but not on the page:

```html
<!-- TODO: add a figure comparing matched filter output for different SNRs. -->
<!-- NOTE: double-check the Doppler formula when target velocity > 30 m/s. -->
```

<!-- This is an example hidden comment — visible in source, invisible on page. -->

---

## Interactive Plotly chart

**Option A — paste Python output directly (simplest):**

Generate in Python:
```python
fig = go.Figure(...)
html_str = fig.to_html(full_html=False, include_plotlyjs='cdn')
# paste html_str directly into your .md file
```

**Option B — a widget.** Set `plotly: true` in the front matter, put the chart code
in `assets/js/widgets/<name>.js`, and mount it with one line. The code is then
covered by `npm run lint`, which inline `<script>` blocks in Markdown never are:

```liquid
{% raw %}{% include widget.html name="damped-sinusoid" height="460px" %}{% endraw %}
```

{% include widget.html name="damped-sinusoid" height="460px" %}

Use the slider to sweep frequency. Plotly charts are fully interactive: zoom, pan, export PNG.

---

## Animated video (live example)

Videos are preferred over GIFs: ≈10× smaller and no dithering artifacts. The CS180 NeRF project used large animated GIFs; converting them to MP4 with ffmpeg cut the page weight dramatically.

Here is one — a NeRF trained on the lego bulldozer scene, synthesizing novel views by rotating around the object:

{% include video.html
   src="/final_proj_web/CS180%20Final%20Projects%20Neural%20Radiance%20Fields%20%26%20Faci%201594d556e62b8055b3ccc03a935ebe29/download-22.mp4"
   caption="NeRF — novel view synthesis rotating around the lego bulldozer scene (CS 180 Final Project)." %}

And a wide variant, good for panoramic or wider renders:

{% include video.html
   src="/final_proj_web/CS180%20Final%20Projects%20Neural%20Radiance%20Fields%20%26%20Faci%201594d556e62b8055b3ccc03a935ebe29/download-15.mp4"
   caption="NeRF volume renders — wider breakout for side-by-side comparison frames."
   wide=true %}

**How to convert and embed your own:**

```bash
# Convert GIF → MP4 (preserves dimensions, web-ready)
ffmpeg -i animation.gif -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" \
       -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 23 out.mp4
```

```liquid
{% raw %}{% include video.html src="/assets/posts/YYYY-MM-DD-title/demo.mp4"
   caption="Optional caption." wide=true %}{% endraw %}
```

Put the `.mp4` in `assets/posts/YYYY-MM-DD-title/` alongside other post assets.

---

## Custom JS / canvas (escape hatch)

Raw `<script>` and `<canvas>` still drop straight in — kramdown passes HTML through
untouched — but prefer a widget so the code stays linted:

```liquid
{% raw %}{% include widget.html name="wave-canvas" height="100px" %}{% endraw %}
```

{% include widget.html name="wave-canvas" height="100px" %}

*An animated sine wave on a `<canvas>`, vanilla JS, from `assets/js/widgets/wave-canvas.js`.*

---

## Asset organization

Put per-post assets in `assets/posts/YYYY-MM-DD-post-title/`. Example:

```
assets/
  posts/
    2026-05-23-interactive-demo/
      fig1.png
      demo.mp4
```

Reference with `{% raw %}/assets/posts/2026-05-23-interactive-demo/fig1.png{% endraw %}`.

---

## Adding a new post

1. `bin/new-post "Your Title"` — add `--math` and/or `--plotly` if needed. It
   creates the post *and* `assets/posts/<same-name>/` together.
2. Drop media in that folder and reference it by bare filename:
   `{% raw %}{% include figure.html src="fig1.png" caption="…" %}{% endraw %}`
3. Write in Markdown, using the components above.
4. `npm run serve` to preview; `npm run check` before pushing.
5. Commit and push — CI lints, builds, link-checks and smoke-tests, then deploys.

Coming from Notion? Export the page as *Markdown & CSV*, then
`bin/import-notion ~/Downloads/Export-abc.zip` and review the result.
