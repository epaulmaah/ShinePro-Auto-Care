# AGENTS.md — ShinePro Auto Care

Instructions for AI coding agents (and humans) working in this repository. Read this fully before changing anything. Where this file and your assumptions disagree, this file wins; where this file and the code disagree, trust the code and update this file.

## 1. What this project is

A static, multi-page marketing website for **ShinePro Auto Care**, a car wash, detailing and mechanical-services business. There is no backend, no framework and no bundler for JavaScript. Pages are hand-written HTML styled with **Tailwind CSS v4** (compiled to one CSS file) plus a hand-written custom stylesheet.



## 2. Tech stack

| Layer | What is used |
|---|---|
| Markup | Plain HTML, 7 pages, no templating |
| CSS (build) | Tailwind CSS v4 via `@tailwindcss/cli` (Node required only for this build) |
| CSS (hand-written) | `assets/css/styles.css`, `assets/css/responsive.css` |
| JS | jQuery 3.7.1 (local), Slick carousel 1.9.0 (CDN), Owl Carousel 1.3.3 (CDN), AOS 2.3.1 (CDN), `slick-animation.js` (local), vanilla JS in `main.js` |
| Icons | Font Awesome 6.6.0 **and** 4.7.0 (both CDN), Material Icons (Google Fonts) |
| Fonts | `Inter-*` family declared in `styles.css` (see known issues) |

Bootstrap CSS, Bootstrap JS and Popper have been **removed**. Do not reintroduce them.

## 3. Commands

```bash
npm install          # once; installs tailwindcss + @tailwindcss/cli
npm run build        # one-off minified build -> assets/css/tailwind.css
npm run watch        # rebuild on every change to HTML or src/input.css
```

- There is **no `dev` script** unless someone adds one. If you add an alias, update this section.
- There are no tests, no linter and no formatter configured.
- To preview, open `index.html` directly, or serve the folder (`npx serve .`, or VS Code Live Server). A server is only needed for testing relative paths the way a real host would resolve them.
- Node 22 was used when this was set up. Any current LTS should work.

## 4. Repository layout

```
.
├── index.html                  Home page
├── pages/
│   ├── about-us.html
│   ├── Appointments.html       (capital A, linked this way from the navbar; do not rename casually)
│   ├── contact-us.html
│   ├── gallery.html
│   ├── service-detail.html
│   └── services.html
├── src/
│   └── input.css               Tailwind entry: theme, Reboot compat, component compat
├── assets/
│   ├── css/
│   │   ├── tailwind.css        GENERATED. Never edit by hand
│   │   ├── styles.css          Hand-written site styles (~38 KB)
│   │   └── responsive.css      Hand-written media-query overrides
│   ├── js/
│   │   ├── main.js             Site behaviour (jQuery + vanilla)
│   │   ├── slickSlides.js      Initialises `.slider` with slick-animation
│   │   ├── slick-animation.js  Third-party plugin. Do not edit
│   │   └── jquery-3.7.1.js     Third-party. Do not edit
│   ├── images/                 Mostly .webp; also .png, .svg, one .jxl
│   ├── fonts/                  Font Awesome + Material Icons files
│   └── video/Video_Project.mp4 Home-page banner video (~56 MB)
├── package.json
└── package-lock.json
```

Pages inside `pages/` reference assets as `../assets/...`. `index.html` uses `assets/...`. Getting this prefix wrong is the most common way to break a page.

## 5. CSS architecture (read this before touching any style)

Load order in every page's `<head>` is deliberate and must be preserved:

1. Third-party CSS from CDNs (Font Awesome, Owl, Slick)
2. `assets/css/tailwind.css` (compiled)
3. `assets/css/styles.css`
4. `assets/css/responsive.css`

Inside `src/input.css` the cascade layers are `theme, base, components, utilities`:

- **`base`**: Tailwind Preflight, plus a hand-written block restoring Bootstrap Reboot defaults (inline images, heading sizes, list styles, link colour, button cursor, white input backgrounds).
- **`components`**: hand-written replacements for the Bootstrap components that `styles.css`, `responsive.css` and `main.js` still hook into: `.container`, `.row`, `.row > *`, `.btn`, `.fixed-top`, `.navbar`, `.navbar-brand`, `.navbar-nav`, `.nav-link`, `.navbar-collapse`, `.nav-collapse`, `.navbar-toggler`.
- **`utilities`**: Tailwind utilities, imported with the `important` flag.

Consequences you must respect:

1. **Unlayered CSS beats layered CSS.** `styles.css` and `responsive.css` are unlayered, so they beat everything in `base` and `components`. That is intentional: it matches the original behaviour where custom CSS overrode Bootstrap's component styles.
2. **Utilities are `!important`.** This mirrors Bootstrap, whose utilities were also `!important`, and it is why a utility class on an element beats a rule in `styles.css`. To change an element that has a utility, change or remove the utility. Do not try to win with a more specific selector.
3. **Do not move `styles.css` or `responsive.css` into a layer** and do not bundle them into `tailwind.css`. Layered third-party CSS would then lose to unlayered vendor CSS (Slick, Owl, Font Awesome), changing the carousels and icons.
4. **The `container` utility is neutralised** (`@utility container`) and a Bootstrap-sized `.container` lives in the `components` layer instead (padding 0.75rem; max-widths 540/720/960/1140/1320). `styles.css` has selectors such as `.banner-section .container`, so the class name must stay. Do not use Tailwind's own `container` behaviour.
5. **Class-name collisions are dangerous.** Tailwind generates CSS for any token in the scanned files that matches a utility name, and those utilities are `!important`. Never name a custom class `collapse`, `table`, `grid`, `flex`, `block`, `hidden`, `fixed`, `static`, `visible`, `invisible`, `border`, `shadow`, `blur`, `transition` or any other Tailwind utility name. The Bootstrap `collapse` class was already renamed to `nav-collapse` for this reason. **Known risk:** gallery items use a class named `filter`, which is also a Tailwind utility name. It has not been confirmed harmless; see section 11.
6. **Tailwind only scans the files listed with `@source`** in `src/input.css` (`index.html`, `pages/`, `assets/js/main.js`). If you add a page outside `pages/` or put class names in another JS file, add an `@source` line or the utilities will be missing from the build.
7. **Always rebuild and commit `assets/css/tailwind.css`** after changing HTML classes or `src/input.css`. The site is served without a build step, so a stale compiled file means a broken site.

### Theme tokens

- Breakpoints are overridden to **Bootstrap's values** so layouts did not shift: `sm 576px`, `md 768px`, `lg 992px`, `xl 1200px`, `2xl 1400px`. These differ from Tailwind defaults (640/768/1024/1280/1536). Do not "fix" them without checking every page.
- Brand colours live as CSS variables in `styles.css` under `:root`: `--theme-color-1: #ffcb0f` (yellow), `--theme-color-2` and `--theme-color-3` black, `--theme-color-4: #F7F7F7`, `--body-bg`, `--font-color`, `--heading-color`, `--font-white`. Prefer these variables over hard-coded colours.



### Adding a new page

1. Copy the closest existing page in `pages/` and keep the `../assets/` prefixes.
2. Update `<title>` and meta tags.
3. Add the link to the navbar and footer **on every page**.
4. Run `npm run build` so any new classes are compiled.
5. Open it at 375, 576, 768, 992, 1200 and 1400 px wide.

## 7. JavaScript behaviour (`assets/js/main.js`)

Do not add new libraries without asking. Current behaviour, so you know what depends on what:

- **Sticky navbar:** on scroll past 80px, adds `fixed-top` to `#navbar_top`; removes it when scrolling back. `.navbar.fixed-top` is styled in `styles.css`.
- **Mobile nav toggle:** any element with `data-collapse-target="#id"` toggles `.show` on that target and updates `aria-expanded`. The target needs the `nav-collapse` class. This replaced Bootstrap's collapse plugin.
- **Carousels:** Slick on `.center-slider` and on `.carosel.testimonial` (arrows `.carosel-nav-left-testi` / `.carosel-nav-right-testi`); `slickSlides.js` initialises `.slider` with `slickAnimation()`. Note the existing spelling `carosel`; it is used in both HTML and JS, so do not "correct" it in one place.
- **Gallery filter:** `.filter-button[data-filter]` shows and hides `.filter` items by class (jQuery).
- **Back to top:** `#backTop` button, shown after 250px of scroll.
- **Loader:** `.loader` and `#overlayer` slide up 2 seconds after window load.
- **Progress bars:** `.bar[data-size]` animates width to `data-size` percent.
- **Newsletter validation:** `#demo` button validates `#txtEmail` with a regex.
- **Package pre-fill:** `?package=<name>` in the URL sets `#contact-subject` on the contact page to "Car wash package inquiry: <name>". Links from wash-package cards depend on this.

AOS is loaded on every page but no element currently uses `data-aos`.

## 8. Forms

There are 9 `<form>` elements across the site and **none has an `action`, a `method` or a submit handler** (apart from the newsletter email check). They do not send data anywhere. Do not describe them as working, and do not wire them to a service, third-party endpoint or backend without the owner's instruction.

## 9. Assets and performance

- Prefer `.webp` for photos. Keep new images compressed and give them descriptive kebab-case names like the existing ones (`hand-wash.webp`).
- Always include meaningful `alt` text. Use `loading="lazy"` on images below the fold.
- Known heavy files: `assets/video/Video_Project.mp4` (~56 MB), `assets/images/logo1.png` (~1.6 MB), `assets/images/loader.svg` (~230 KB). Do not add more files of this size. Compressing these is a good task, but ask first because the logo and video are brand assets.
- Do not rename or delete anything in `assets/` without searching all 7 HTML files, `styles.css` and `main.js` for references.

## 10. Code conventions

- **Markup:** write Tailwind utilities directly in `class` attributes for layout and spacing. Use the existing semantic class names (`section-heading`, `wash-package-card`, `footer-contact-inner`) as styling hooks for the design in `styles.css`; match that kebab-case naming for new ones.
- **Where to put new styles:** one-off layout and spacing goes in utilities. Reusable visual design goes in `styles.css` using the `:root` variables. Do not add new rules to `src/input.css` except theme tokens or Bootstrap-compat fixes.
- **Do not** use `@apply` to rebuild Bootstrap-style component classes in bulk.
- **Do not** add inline `style` attributes where a utility or class will do.
- **JS:** vanilla JS for new behaviour; jQuery only where a feature already depends on it. Keep new code in `main.js`, wrapped in `DOMContentLoaded`.
- **Accessibility:** keep `aria-label`, `aria-expanded` and `alt` attributes working. The nav toggle button needs `type="button"`.
- **Do not edit** `jquery-3.7.1.js`, `slick-animation.js`, or `assets/css/tailwind.css`.

## 11. Known issues and unverified areas

Verified from the code:

1. `styles.css` declares `@font-face` for `Inter-Regular`, `Inter-Medium`, `Inter-SemiBold` and `Inter-Bold` from `assets/fonts/Inter-*.ttf`, but **those files are not in `assets/fonts/`**. The browser falls back to a default font. Either add the font files or change the declarations.
2. Font Awesome **4.7.0 and 6.6.0 are both loaded** (the markup mixes `fa fa-linkedin` and `fa-brands fa-x-twitter`). Removing either needs a full icon audit.
3. AOS is loaded but unused (no `data-aos` attributes).
4. Shared markup is duplicated across 7 files and has already drifted (section 6).
5. All forms are inert (section 8).
6. No version control, tests, linting or CI were present in the delivered project.

Unverified after the Bootstrap-to-Tailwind migration (check these in a browser before trusting them):

- **Forms:** Tailwind's reset zeroes input borders; only background colour was restored. Check the contact, appointment, newsletter and request forms.
- **Gallery filter buttons:** they rely on `.btn` from the compat layer. Also confirm the `filter` class name issue in section 5 does not affect the gallery items.
- **Heading sizes:** Bootstrap's fluid heading scale was re-created by hand.
- **Navbar:** mobile toggle and desktop layout around 992px, and the sticky state after scrolling.
- **Columns:** confirm no custom rule in `styles.css` sets width or padding on an element that also carries a column utility (footer and service cards are the likeliest places).

## 12. Verification checklist (no automated tests exist)

Before saying a change is done:

1. `npm run build` completes with no errors.
2. Open every page you touched, and the home page, at 375, 576, 768, 992, 1200 and 1400 px wide.
3. Check the browser console for errors on each page. Missing-file 404s count.
4. Exercise: mobile menu open/close, sticky navbar on scroll, each carousel, gallery filter buttons, back-to-top, and any link or form you changed.
5. Confirm links work from both the root and `pages/` (relative paths differ).
6. If you changed shared markup, confirm it is identical across all 7 pages.
7. Search for leftover Bootstrap: `data-bs-`, `col-md-`, `d-flex`, `justify-content-`, `img-fluid`. There should be none.

Report honestly what you checked and what you could not check. Do not claim the site "looks identical" without having compared it.

## 13. Boundaries

**Ask the owner first:**
- Replacing, resizing or deleting brand assets (logo, banner video, photography).
- Adding dependencies, a JS bundler, a framework, a templating system, or a backend.
- Wiring forms to any external service.
- Changing copy, prices, phone numbers, addresses or social links. These are business content, not code.
- Renaming files in `pages/`, including `Appointments.html`, since URLs and links depend on them.

**Never:**
- Edit `assets/css/tailwind.css` by hand.
- Reintroduce Bootstrap CSS or JS.
- Commit `node_modules/`.
- Invent business details (opening hours, prices, testimonials, certifications) to fill a layout.
