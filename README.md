# Ali Berrehail — Personal Portfolio

Static personal portfolio for **Ali Berrehail**, Founder of MARKETFLUX and E-Commerce Marketing Specialist.
Visual concept: a futuristic "digital Roman empire" — imperial navy and gold, Roman inscription type,
and a scroll-driven 3D scene (a holographic temple at the end of a colonnade, with a trade-network globe rising above it).

Plain HTML, CSS and JavaScript, no build step. The only library is Three.js (vendored in `assets/vendor/`, MIT licence),
loaded after the page content so text appears first. The page uses no images: everything is CSS, inline SVG icons or generated 3D geometry.
Visitors with "reduce motion" enabled get a still scene; browsers without WebGL get a CSS background instead.

## Structure

```
index.html                 All page sections (hero, about, skills, experience,
                           registered activities, project, languages, contact)
404.html                   Not-found page
assets/css/styles.css      Design tokens, components, responsive layout (mobile-first)
assets/js/main.js          Mobile menu, active-section nav, scroll-driven 3D card motion, contact form
assets/js/scene.js         Three.js scene and scroll-linked camera path
assets/vendor/             three.module.min.js (r160) + licence
assets/img/                favicon.svg, apple-touch-icon.png, og-image.png
robots.txt, sitemap.xml    SEO
.nojekyll                  Tells GitHub Pages to serve files as-is
```

## Run locally

Any static file server works, for example:

```bash
python3 -m http.server 4173
# then open http://localhost:4173
```

or `npx serve .`

## Live site

https://malother.github.io/ali-berrehail-portfolio/

## Still to configure

1. **Contact form (Web3Forms, free).**
   Go to https://web3forms.com, enter `a.ecommerce@outlook.fr`, and you receive an access key by email.
   In `index.html`, replace `YOUR_WEB3FORMS_ACCESS_KEY` with that key.
   Until then, the form validates input and offers to send the message by email instead (no fake success).
   Submissions are delivered to the email used to create the key.
2. **Site URL.** The site is set to `https://malother.github.io/ali-berrehail-portfolio/`.
   If you move it to a custom domain, replace that address in `index.html`, `robots.txt` and `sitemap.xml`.
3. **Social preview.** `assets/img/og-image.png` is only used by social networks when the link is shared; it is not shown on the page.

## Deploy

**GitHub Pages:** push to a repo, then Settings → Pages → Source: *Deploy from a branch* → `main` / root.

**Netlify:** drag the folder onto https://app.netlify.com/drop, or connect the repo (build command: none, publish directory: `.`).

**Vercel:** import the repo, framework preset *Other*, no build command, output directory `.`.
