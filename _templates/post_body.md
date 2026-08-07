One or two sentences setting up what this post is about and why it matters.
This first paragraph becomes the excerpt shown on the blog index.

## First section

Write in Markdown.

Media for this post lives in `assets/posts/<this-post's-filename>/`, which
`bin/new-post` created alongside this file. Reference it by bare filename:

{% include figure.html src="fig1.png" caption="What the reader should notice." %}

Add `wide=true` to break out of the text column, or `full_bleed=true` for wider
still. For the full set of components — callouts, sidenotes, margin notes,
video, Plotly, math — see the live reference page at `/smoke-test/`.

## Second section

Math needs `math: true` in the front matter (`bin/new-post --math` sets it);
interactive Plotly charts need `plotly: true`.
