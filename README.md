# Ali Berrehail — Personal Portfolio

Static personal portfolio for **Ali Berrehail**, Founder of MARKETFLUX and E-Commerce Marketing Specialist.
Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.

## Structure

```
index.html                 All page sections (hero, about, skills, experience,
                           registered activities, project, languages, contact)
404.html                   Not-found page
assets/css/styles.css      Design tokens, components, responsive layout (mobile-first)
assets/js/main.js          Mobile menu, active-section nav, scroll reveal, contact form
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

## Before going live

1. **Contact form (Web3Forms, free).**
   Go to https://web3forms.com, enter `a.ecommerce@outlook.fr`, and you receive an access key by email.
   In `index.html`, replace `YOUR_WEB3FORMS_ACCESS_KEY` with that key.
   Until then, the form validates input and offers to send the message by email instead (no fake success).
   Submissions are delivered to the email used to create the key.
2. **Site URL.** Replace every `https://example.com/` (in `index.html`, `robots.txt`, `sitemap.xml`)
   with the final address, e.g. `https://blaitechbond.github.io/ali-berrehail-portfolio/` or a custom domain.
   Open Graph previews need this absolute URL.
3. **Portrait.** Add `assets/img/portrait.jpg` (about 840×1050, under 200 KB, WebP/JPG) and in `index.html`
   replace the `<div class="portrait-placeholder">…</div>` block with:
   `<img src="assets/img/portrait.jpg" alt="Portrait of Ali Berrehail" width="420" height="525">`

## Deploy

**GitHub Pages:** push to a repo, then Settings → Pages → Source: *Deploy from a branch* → `main` / root.

**Netlify:** drag the folder onto https://app.netlify.com/drop, or connect the repo (build command: none, publish directory: `.`).

**Vercel:** import the repo, framework preset *Other*, no build command, output directory `.`.
