# Hassan Ali Portfolio

The ZIP contains the complete editable website. Keep `index.html`, the other HTML pages, `style.css`, the JavaScript files and the `assets` folder together.

## Preview on Windows

1. Make a copy of your existing portfolio folder before replacing files.
2. Extract the contents of this ZIP directly into your portfolio folder.
3. In VS Code, right-click `index.html` and choose **Open with Live Server**.

There is no build step or package installation. Opening `index.html` directly works with the interactive canvas version of the HA sculpture. VS Code Live Server or static hosting enables the higher-detail, chrome-lit Three.js/WebGL version when supported.

## Edit the site

- Edit each page’s text and links in its corresponding HTML file.
- Change colours, typography and responsive layouts in `style.css`.
- `app.js` handles the menu, motion preference, filters, project brief, and shared 3D depth effects on every page.
- `rh-core.js` controls the continuously animated HA developer sculpture and its local-file canvas fallback. The sculpture has no pause/resume buttons (operating-system reduced-motion preferences are respected).
- `rh-webgl.js` renders the real 3D chrome rings and faceted core with bundled Three.js.
- The older `scene.js` and `webgl.js` are retained as reference code, but the homepage no longer loads the snake sculpture.
- Images, fonts, Three.js and their applicable third-party licenses are included under `assets/`.

## Mobile improvements

The navigation opens as a larger touch-friendly panel, the hero object and technical labels resize for narrow screens, and CTA buttons stack on very small phones. Project, contact, and footer layouts also have tighter mobile spacing. Test the pages at 320px, 390px, and tablet widths before replacing the live site.

## 3D across the portfolio

- **Home:** continuously animated metallic HA system core with three orbital layers. The animation is part of the page, with no playback controls.
- **About, Projects, Services, Contact, and confirmation pages:** animated 3D HA insignia in the page introduction.
- **Case studies:** matching 3D intro accent and depth-enhanced showcase surfaces.
- **All pages:** perspective-based scroll entrances and interactive depth on selected cards, project imagery, service rows, and call-to-action panels.
- **Appearance:** the original charcoal-and-lime theme, enhanced with subtle drifting stars, developer-code glyphs, and a charcoal-blazer portrait. The animated HA core has a transparent canvas and no separate enclosing box/background, so it floats within the homepage itself.
- **Case studies:** the third project is RANA EDITION, presented with the same cinematic laptop-and-mobile device showcase as the first two projects. It includes an honest summary of its GSAP-powered fashion storefront demonstration (no real payments).
- **About photography:** the dedicated About page and homepage About section use the earlier portrait at Hassan's multi-monitor development setup. The compact hero avatar retains the charcoal-blazer portrait.
- **Accessibility:** operating-system reduced-motion preferences limit decorative motion. Touchscreens use calmer, stable layouts; pointer tilt is reserved for desktop hover devices.

## Publish

Deploy the folder containing `index.html` to your existing Netlify project. A manual deployment uses this folder as the finished website.

## Client inquiries

The contact form uses Netlify Forms (`project-inquiry`) and redirects to `thank-you.html` after a successful submission. Keep the form attributes, hidden `form-name` input, and field names intact when editing. The form is collected after this site is deployed through Netlify; a local preview cannot deliver submissions.

## Before publishing

- The two testimonial summaries are based on feedback supplied by Hassan. Confirm exact client-approved wording and attribution before publishing them as direct quotes or named testimonials.
- The About page's CV download links to `assets/Hassan_Ali_Resume.pdf`, converted from the supplied `Hassan_Ali_Resume_Improved.docx`. Check the document's public contact details before publishing.
- LinkedIn profile is linked in the About page and footers: https://www.linkedin.com/in/hassan-ali-161b85449/.
- The publicly inaccessible private store GitHub repository is not offered as a client-facing link; visitors can view the live store instead.
- Replace social-sharing images or project screenshots if you supply more suitable originals. Existing project images are WebP and already sized to reduce layout shift.


## Client-focused content update
Original navigation, hero art, page structure and animations retained. The four before/after images are illustrative concepts, not actual client work. Starting prices apply to small defined scopes. Free review selects the appropriate Netlify form option. Verify Netlify form detection and notification settings after deploying; no new backend required.


## Additional projects
Rana Leather Co. and Glowing Beauty by RH are listed on Home and Work, with matching detail pages and filters. Covers are illustrative, not live screenshots. The Glowing Beauty public URL is inferred from the supplied Netlify project slug; confirm it in Netlify before deploying. Both external sites could not be independently opened during this update.


## Storefront showcase update

Replaced both illustrated covers with WebP presentation mockups based on supplied storefront screenshots. The Shopify demo visitor password is intentionally public in the homepage, Work page and Rana Leather case study; it is not an account/admin credential. Confirm demo access and the public Glowing Beauty URL after deployment. Existing project pricing and mobile comparisons are retained.


## SEO release — deployment checklist

The original 11 HTML pages, five project showcases, CSS, JavaScript and media are retained. Ten public pages have distinct titles, descriptions, canonical URLs, social previews and JSON-LD. The inquiry confirmation page is noindex and omitted from the sitemap.

1. Extract this archive into a folder. Upload the contents of that folder (not the ZIP file) to the root of https://github.com/rh6875788-collab/Hassan-Ali-Portfolio on `main`. Replace the previous README, robots.txt and sitemap.xml. Include `assets`, `_headers`, `_redirects`, `netlify.toml` and `.gitignore`.
2. In the existing Netlify project for `about-hassan-ali.netlify.app`, connect that GitHub repository to continuous deployment (or manually deploy the extracted folder to the existing project). Use branch `main`, repository root, no build command, publish directory `.`. Do not create a second site. For a manual deploy, check that Pretty URLs is disabled so the canonical .html paths match; the Git deployment includes this setting in netlify.toml.
3. Confirm Netlify Forms detection is enabled and redeploy if necessary. In Forms > Submission notifications, configure the preferred email address. Submit a test inquiry, confirm it appears in Netlify, and confirm the email arrives.
4. Open https://search.google.com/search-console/ and add a URL-prefix property for `https://about-hassan-ali.netlify.app/`. Download Google's unique HTML verification file and place it beside index.html, then commit and deploy it. Alternatively use Google's exact supplied meta tag on the homepage. Click Verify. Do not invent a verification token.
5. Submit `sitemap.xml` in Search Console > Sitemaps. Inspect the homepage and key service/project URLs and request indexing where appropriate. Verify live URLs return 200, the canonical is correct, and no production password or noindex blocks the public pages.
6. Run https://pagespeed.web.dev/ for mobile and desktop performance after deployment. Monitor Search Console impressions, clicks and queries. No ranking or client conversion is guaranteed.

Before public upload, check the CV's public contact details and confirm the existing Shopify demo password is intended for visitors and is not reused for any account. No new login credentials, API keys, Google verification tokens or tracking IDs have been included. Verify the external store URLs and any testimonial claims.

Official references: https://docs.netlify.com/manage/forms/setup/ ; https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap ; https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl .
