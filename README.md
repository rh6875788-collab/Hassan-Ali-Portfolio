# Hassan Ali | Web Development

**[Visit the live portfolio](https://hassan-web-development.vercel.app/)** — responsive business websites, full-stack development, Shopify storefronts, e-commerce and website repairs. [Services](https://hassan-web-development.vercel.app/services.html) · [Projects](https://hassan-web-development.vercel.app/projects.html) · [Contact](https://hassan-web-development.vercel.app/contact.html)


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

Vercel deploys the `main` branch. The build copies the static site and assets and rewrites SEO URLs for the production `SITE_URL`. The live domain is https://hassan-web-development.vercel.app/.

## Client inquiries

The contact form prepares a message in the visitor’s email application. Visitors must send it themselves; direct email and WhatsApp links remain available. Automatic server-side inquiry delivery is not configured.

## Before publishing

- The two testimonial summaries are based on feedback supplied by Hassan. Confirm exact client-approved wording and attribution before publishing them as direct quotes or named testimonials.
- The About page's CV download links to `assets/Hassan_Ali_Resume.pdf`, converted from the supplied `Hassan_Ali_Resume_Improved.docx`. Check the document's public contact details before publishing.
- LinkedIn profile is linked in the About page and footers: https://www.linkedin.com/in/hassan-ali-161b85449/.
- The publicly inaccessible private store GitHub repository is not offered as a client-facing link; visitors can view the live store instead.
- Replace social-sharing images or project screenshots if you supply more suitable originals. Existing project images are WebP and already sized to reduce layout shift.


## Client-focused content update
Original navigation, hero art, page structure and animations retained. The four before/after images are illustrative concepts, not actual client work. Starting prices apply to small defined scopes. Free review selects the appropriate project type on the contact page.


## Additional projects
Rana Leather Co. and Glowing Beauty by RH are listed on Home and Work, with matching detail pages and filters. Covers are illustrative, not live screenshots. The Glowing Beauty public URL is inferred from the supplied Netlify project slug; confirm it in Netlify before deploying. Both external sites could not be independently opened during this update.


## Storefront showcase update

Replaced both illustrated covers with WebP presentation mockups based on supplied storefront screenshots. The Shopify demo visitor password is intentionally public in the homepage, Work page and Rana Leather case study; it is not an account/admin credential. Confirm demo access and the public Glowing Beauty URL after deployment. Existing project pricing and mobile comparisons are retained.


## SEO and deployment checks

- Production: https://hassan-web-development.vercel.app/
- Sitemap: https://hassan-web-development.vercel.app/sitemap.xml
- Robots: https://hassan-web-development.vercel.app/robots.txt
- Preserve the Google Search Console HTML verification file.
- Check public pages, contact links and mobile performance after changes. Monitor Search Console impressions and indexing. No ranking or conversion is guaranteed.
