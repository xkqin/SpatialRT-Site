# SpatialRT website

The source of [https://www.spatialrt.com/](https://www.spatialrt.com/), the project site of SpatialRT: the landing page, the documentation and the blog.

SpatialRT is a pure-CUDA rendering engine that decouples photorealistic rendering from physics for embodied AI.

- Paper: [SpatialRT: Over 200x Acceleration for Photorealistic Embodied Simulation](https://arxiv.org/abs/2612.14607) (arXiv:2612.14607)
- Paper page on Hugging Face: [huggingface.co/papers/2612.14607](https://huggingface.co/papers/2612.14607)
- Code: [xkqin/SpatialRT](https://github.com/xkqin/SpatialRT)

The site is static: plain HTML, CSS and JavaScript modules (WebGL2 and Canvas 2D), no build step and no CDN. GitHub Pages serves this repository as it is.

## Run it locally

Any static file server works. From the root of this repository:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`. The docs are at `/docs/`, the blog at `/blog/`.

## Layout

| Path | What it holds |
| --- | --- |
| `index.html` | the landing page |
| `js/data.js` | every text, number, link and media path of the landing page |
| `js/page.js`, `js/fx.js`, `js/player.js` | sections, effects, video player |
| `css/` | styles |
| `docs/` | the documentation: shell, styles, script, and every page in `pages.md` |
| `blog/` | the blog: the post list, shared styles and script, one folder per post |
| `media/` | videos and pictures of SpatialWorld, and the fonts |
| `vendor/` | [hls.js](https://github.com/video-dev/hls.js) 1.7.4, which plays the film |

The intro film at the top of the landing page streams as HLS from its own repository, [xkqin/SpatialRT-Media](https://github.com/xkqin/SpatialRT-Media) (GitHub Pages refuses files over 100 MB, so the film is cut into pieces of a few MB).

## Editing

1. Numbers come from the paper. The few marked "measured" were measured for the footage shown on the site.
2. Docs: edit `docs/pages.md`, then raise `V` in `docs/docs.js`. When `docs.js` or `docs.css` change, raise their `?v=` in `docs/index.html`.
3. When a media file changes, raise its `?v=` in `js/data.js`.
4. A new blog post is a new folder under `blog/` with its own `index.html`, plus a card in `blog/index.html`. Charts are `<figure class="chart">` blocks whose numbers sit in a JSON script inside them; `blog/blog.js` draws them.

## License

The code of the site (HTML, CSS, JavaScript and the text of the docs and the blog) is under the [Apache License 2.0](LICENSE). The videos and pictures in `media/`, and the film, are © the SpatialRT authors and are not covered by that licence. hls.js keeps its own Apache 2.0 notice ([`vendor/hls.js-1.7.4/LICENSE`](vendor/hls.js-1.7.4/LICENSE)). The fonts keep their own licences: Inter under the SIL Open Font License 1.1 ([`media/fonts/LICENSE-Inter.txt`](media/fonts/LICENSE-Inter.txt)), DejaVu Sans Mono under the Bitstream Vera licence ([`media/fonts/LICENSE-DejaVu.txt`](media/fonts/LICENSE-DejaVu.txt)).
