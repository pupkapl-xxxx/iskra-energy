# Collection showcase: a front-end code sample

This is a small browser-side component from the Iskra Energy website. Each product gallery owns its own thumbnail state and updates only the elements inside its section.

## Files and provenance

- `collection-showcase.js` is copied unchanged from the project's website source.
- `index.html` is a new standalone HTML/CSS demonstration prepared for this portfolio.
- The three images in `../../assets/models/` are renders made directly from selected private STL files in Blender. Only the rendered images are published.

The demonstration is separate from the commercial site. It uses sample display data, with no accounts, checkout, analytics, backend calls or customer data. The original production website is unchanged.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/examples/collection-showcase/>. No package installation or API keys are required.

## What to try

1. Select Ring Slider in gallery one: gallery two should remain on Tail Slider.
2. Tab to another thumbnail and use Enter or Space to activate it.
3. On a touch screen, swipe horizontally across a product image. Vertical scrolling should remain available.

The original component includes `aria-pressed` states on thumbnail buttons, click and keyboard handlers, optional stage text/image updates and pointer-based swipe handling. This is a focused code example, not a claim that the whole production site has been audited for accessibility.

## Publication scope

Commercial backend code, production configuration, order data and the STL/CAD source files remain private. This sample is included for portfolio review; no open-source licence is added to the commercial project.
