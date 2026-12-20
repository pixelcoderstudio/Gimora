# GEMORA

A fictional luxury jewelry storefront template designed by PixelCoderStudio at Megamart. Built with React, Vite, Tailwind CSS, React Router, Framer Motion, Lucide, Context and LocalStorage.

## Getting started

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Open the local address printed by Vite. To create and inspect a production build:

```bash
npm run build
npm run preview
```

For the browser smoke test, start the development server, install the Playwright Chromium browser with `npx playwright install chromium`, then run `node scripts/smoke-test.mjs`. Some Linux environments also need `npx playwright install-deps chromium`.

Additional checks:

```bash
node scripts/commerce-test.mjs
node scripts/refinement-test.mjs
node scripts/journal-test.mjs
node scripts/visual-test.mjs
node scripts/accessibility-test.mjs
npx tsc --noEmit
```

The browser scripts use `http://127.0.0.1:5173` by default. Set `BASE_URL` to test a production preview instead. Automated checks complement, but do not replace, manual screen-reader and real-device testing.

## Deploying

- **Vercel:** Import the repository, select the Vite framework preset, use `npm run build` and publish `dist`. The included `vercel.json` rewrites client-side routes to the app.
- **Netlify:** Import the repository, set the build command to `npm run build` and publish `dist`. The included `public/_redirects` file provides the SPA fallback.
- Any static host must serve `index.html` for unknown application routes, while continuing to serve files in `dist/images` normally.

## Editing the template

- Products and sample prices are in `src/data/products.js`. Each row defines the name, catalog category, broad category, base price, image and stone. Product IDs are generated from names; changing a name changes its URL.
- Collections, categories, articles, reviews and authors are in their corresponding files in `src/data/`.
- Customization choices and demo price adjustments are in `src/data/variants.js`. Supported rings, necklaces and bracelets are selected from the catalog in `src/pages/Catalog.jsx`. Price calculation and variant normalization are shared in `src/utils/commerce.js`.
- Change brand colors and typography in `src/index.css`, the interface layer in `src/luxury.css`, and the photographic art-direction layer in `src/styles/editorial.css`. Headings use Cormorant Garamond; interface copy uses Manrope, loaded from Google Fonts with system fallbacks.
- Replace images in `public/images/` or update the paths in the data and page files. Product photography is illustrative; the second gallery image is explicitly labeled as editorial inspiration, not an alternate angle. Color selections affect the configuration and price, not the photograph. The studio is not a 3D renderer.
- Update the fictional copy, contact details, care policies, SEO descriptions, social destinations and footer credit before launching a real brand.

## Image notes

The bracelet image `aura-bracelet.jpg` and ivory campaign photograph `campaign-ivory.jpg` were generated for this template. The other example images are replaceable photographs downloaded from Pexels. Review the current [Pexels license](https://www.pexels.com/license/) and any relevant model/property restrictions before reuse. Source photo IDs include 17368716, 7273388, 14466162, 34372580, 16935587, 17833829, 30541171, 34372559, 34372576, 19583559, 34372567, 13895021, 30541185, 34372570, 40179575, 14999288, 7273386 and 32988539. For example: `https://www.pexels.com/photo/17368716/`. Replace all sample photography with your own appropriately licensed assets for a production brand.

The earlier ivory campaign image `public/images/campaign-ivory.jpg` remains available as a journal illustration. Additional replaceable editorial Pexels images use photo IDs 6262837, 6262840, 33629667, 37376167, 6752306, 6200977, 15952896, 2849742 and 9428790. These images do not document a real GEMORA workshop or customer base. Social links are explicitly demo destinations and should be replaced with your brand profiles.

## Shopping refinements

- A guided gift finder matches occasion and style while respecting the selected budget. Questions and matching rules are in `src/data/gifting.js`; the interface is in `src/components/GiftFinder.jsx`.
- Product quick views require an explicit ring-size choice. The in-place size guide estimates the nearest sample US size from finger circumference. It is not a professional fitting tool.
- Bag selections can be edited without losing customization details. Removal can be undone from the confirmation notice. Quantities are limited to nine per configuration.
- Prices, wrapping, coupons and delivery use shared calculations rounded to cents. No crossed-out sale prices or invented stock-scarcity messages are shown.
- Every filter, search term, sort order and grid/list choice is preserved in the catalog URL. Removing one filter does not reset the others.
- The customization studio can save a draft locally. Demo confirmation links survive reloads, and a clearly labeled text receipt can be downloaded.
- Native modal dialogs provide inert backgrounds and Escape dismissal, supplemented with keyboard focus containment, focus restoration and a shared scroll lock. Animations respect reduced-motion preferences.

## Comparison and fitting

- Select **Compare** from catalog, wishlist or homepage product cards, or from a product detail page. `/compare` remembers up to three products and their selected finishes. Prices use the same configuration rules as the bag.
- The comparison table includes a differences-only view, an in-page product picker, removal and undo, and links into the existing purchase flow. Mobile tables scroll within their own labeled region; the whole page does not scroll horizontally.
- **Share this edit** creates a URL containing only sample product IDs and finish names. Opening the link imports those selections into the receiving browser's local comparison. No profile, address, gift note or checkout information is included. Invalid IDs are ignored, and malformed links do not clear an existing comparison.
- Ring fitting supports finger circumference or inside ring diameter, in millimeters or inches. Bracelet fitting uses wrist circumference in centimeters or inches plus a chosen allowance. Necklace fitting includes a clearly labeled, non-scale length illustration.
- Sizing tables and calculation rules are centralized in `src/data/sizing.js`; `src/data/variants.js` derives its size choices from them. These are sample tools, not professional fitting advice or physical product measurements.
- A guide size is saved only when the visitor checks **Remember my guide size in this browser** and applies the result. Saved notes can be applied explicitly on product pages and forgotten in the guide or the account preferences page.
- Back and forward navigation restore browsing position, including filtered catalog views. New page navigation starts at the top and moves focus to the main content where appropriate. Scroll positions are stored in the current tab's SessionStorage, limited to 50 history entries.

The additional browser suite in `scripts/refinement-test.mjs` covers comparison limits, sharing, selected-finish pricing, all fitting tools, saved-note controls, malformed data recovery, mobile layouts and exact back/forward scroll restoration.

## Journal content

The journal contains 40 sample stories, including 24 additional articles with distinct introductions and three substantive sections each. The additions cover all six editorial categories and are editable in `src/data/journalExpansion.js`. The original entries remain in `src/data/articles.js`, which combines and sorts the complete catalog, computes reading estimates from word counts, and exports featured and homepage selections.

Each additional article defines a stable `slug`, title, category, excerpt, local image and alt text, ISO publication date, topic tags, opening `body` paragraphs, and `sections` with a title and paragraphs. Optional `shopping` rules select relevant sample products. Keep slugs unique so existing links continue to work. Dates and bylines are demonstration editorial metadata, not claims of real publication.

`src/utils/journal.js` handles full-text search, category filtering, topic-based related stories and product recommendations. The journal initially shows 12 stories; **Show more stories** adds the next 12. Category, search and expanded-list state are preserved in the URL, so returning from an article restores the same edit.

The additional editorial photographs are replaceable Pexels images: `journal-silver.jpg` is photo 9430982 by cottonbro studio, and `journal-color.jpg` is photo 29967978 by The Glorious Studio. They are illustrative and do not represent physical GEMORA products. Review the current Pexels license and replace imagery as appropriate before commercial release.

Run `node scripts/journal-test.mjs` against the development server, or set `BASE_URL` to a production preview. It validates article data, unique content, local images, reading estimates, all 40 detail routes, search, categories, load-more behavior, related content, metadata and responsive layouts.

## Editorial design

The current visual direction pairs a portrait-led charcoal campaign with warm ivory still-life photography. The homepage is deliberately free of floating promotional cards, fabricated statistics, or auto-rotating hero content. All comparison, fitting, gifting, bag, checkout and journal functionality is retained.

- `src/pages/Home.jsx` defines the full-bleed responsive campaign. Its `<picture>` uses `campaign-muse.jpg` on desktop and `campaign-muse-mobile.jpg` on smaller screens. Keep the two crops appropriate for their text positions when replacing them.
- `src/components/CollectionChapters.jsx` presents three signature collections as accessible tabs. Arrow keys follow the desktop vertical or mobile horizontal arrangement; Home and End select the first and last chapter. All chapters link to their existing collection routes, and content changes only on user interaction.
- Category photography and alternative text are configured in `src/data/categories.js`. The coordinated images are `category-rings-limestone.jpg`, `category-necklaces-limestone.jpg`, `category-earrings-limestone.jpg`, and `category-bracelets-limestone.jpg`.
- `celeste-shadow.jpg` provides the darker editorial ring illustration. `src/components/BrandMark.jsx` contains the decorative monogram used with the enlarged footer wordmark.
- The journal cover uses the current `featuredArticle` image, title and excerpt. Filtering, full-text search, expanded-list memory and article routes are unchanged.
- The home header overlaps the campaign and becomes a light navigation surface while scrolling. If changing header heights, keep the home header's negative bottom margin in `src/styles/editorial.css` aligned with the desktop and mobile navigation heights.

All seven photographs listed above were generated as replaceable editorial demo artwork. They do not document real GEMORA products, models, customers or endorsements. The earlier `campaign-ivory.jpg` remains in use as a journal illustration. Review asset rights and replace demo imagery with your own approved materials before a commercial launch.

`scripts/visual-test.mjs` checks campaign composition, responsive image selection, collection-tab links and keyboard behavior, footer sizing, the journal cover, reduced-motion behavior, and automated accessibility states at desktop and mobile breakpoints.

## Local demo data

Wishlist, bag, gift options, discount code, profile, demo order history, recently viewed pieces, comparison selections, explicitly saved fitting notes, a saved studio design, and the demo newsletter choice persist in browser LocalStorage under keys prefixed `gemora:`. Stored data is validated on load, and changes synchronize across tabs. If storage is unavailable, the current page remains usable in memory. To reset, clear site data in browser developer tools or run:

```js
Object.keys(localStorage)
  .filter((key) => key.startsWith('gemora:'))
  .forEach((key) => localStorage.removeItem(key))
sessionStorage.removeItem('gemora:scrollPositions')
location.reload()
```

Demo coupon codes: `GEMORA10` (10% off) and `WELCOME25` ($25 off, capped at the subtotal). Delivery and gift wrapping are sample calculations.

## Demo limitations

There is no database, backend, authentication, inventory service, payment processor or real order fulfillment. Checkout never requests payment details or places an order. Contact and newsletter forms only show local confirmations and do not send information. Account details and demo orders stay in the current browser and are not secure storage. All products, prices, reviews, policies and brand claims are fictional; reviews are labeled as demonstration content. Do not use this template as a live store without adding the services, legal policies, accessibility review and security controls appropriate to your business.

## License

`LICENSE` is an editable placeholder. Replace it with your chosen terms before distributing the template. Dependencies and imagery have separate licenses.
"# Gimora" 
