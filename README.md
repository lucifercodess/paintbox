# Paintbox

A small web page renderer written from scratch in TypeScript. It parses HTML, works out styles, lays the page out and paints it onto a canvas, next to the same HTML rendered by the real browser so you can compare them.

## Run it

```
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173). Pick a sample page or edit the HTML on the left; the middle pane is Paintbox and the right pane is the browser. The width slider changes the page width for both.

```
npm test        # parser and layout tests
npm run build   # type check and production build
```

## How it works

- `src/engine/html.ts` turns HTML text into a tree. It handles tags, attributes, void elements like `<br>` and `<img>`, comments, the doctype, entities and the raw text inside `<script>` and `<style>`.
- `src/engine/style.ts` gives each element browser-like default styles (headings, paragraphs, lists, links, `pre`) and reads a few inline `style` properties: `color`, `background`, `font-size` in px, `font-weight`, `font-style` and `display`.
- `src/engine/layout.ts` stacks block elements top to bottom and wraps inline text into lines at the available width, producing a list of draw commands.
- `src/engine/paint.ts` draws those commands on a canvas and measures text with the canvas so layout and paint agree.
- `src/samples/pages.ts` holds the sample pages.

## Known limits

- No `<style>` blocks or stylesheets: only default styles and a few inline properties.
- No CSS selectors, cascade or specificity.
- Margins between blocks add up instead of collapsing, so spacing is larger than in a real browser.
- No flexbox, grid, tables, floats, positioning, `text-align`, padding (except list indent), borders or widths.
- No images, forms or replaced elements.
- No HTML5 tree-building rules: implied tags, misnested tags and tables are not handled the way browsers do.
- Underlines are drawn per word, so a link with spaces has gaps in its underline.
- The "Layout stress" sample shows most of these failing.
