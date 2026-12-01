<p align="center"><img src="assets/brand/safora-logo.svg" alt="Safora Browser" width="420" /></p>

# Safora Browser — website

Source of **[saforabrowser.com](https://saforabrowser.com)**, the website of Safora Browser:
a free web browser for Windows that blocks pornography, blurs explicit images with on-device AI,
and helps people stay clean.

The site is plain HTML, CSS and JavaScript (no build step) and is deployed by **Cloudflare Pages**
on every push to `main`.

## Downloads

Safora installers are published in this repository's **[Releases](https://github.com/hichamsatoual/saforabrowser/releases)**.
The website's download button always points to the newest installer, and the download counter shows the
all-time total of installer downloads from these releases (it stays hidden until a release exists).

## Files

| Path | What it is |
|---|---|
| `index.html` | Landing page (English text) |
| `privacy.html` | Privacy policy |
| `js/config.js` | Settings: GitHub repository, version, installer size |
| `js/i18n.js` | Arabic and French translations |
| `js/consent.js` | Cookie banner (EN/AR/FR); loads the tag only after consent |
| `js/meta.js` | Meta Pixel, loaded by Tag Manager after consent |
| `js/privacy.js` | Language switch of the privacy page |
| `js/main.js` | Language switch, download button, download counter, animations |
| `css/style.css` | Design |
| `assets/` | Logo, favicons, screenshots, social sharing image |
| `_headers` | Cloudflare Pages security and cache headers |
| `worker/index.js`, `wrangler.jsonc` | Cloudflare Worker: serves the site and the tag (`GTM_ID` secret) |
| `robots.txt`, `sitemap.xml` | Search engines |

## Updating

- **After changing CSS or JavaScript:** raise the `?v=` number on the `style.css` and `.js` links in `index.html` and `privacy.html` (for example to today's date), so browsers load the new files at once.

- **New version:** publish the installer as a GitHub Release here, then update `version` and `sizeMB` in `js/config.js`.
- **Texts:** English in `index.html`, Arabic and French in `js/i18n.js` (same keys).
- **Screenshots:** replace the files in `assets/screens/` (same names, 1440×900).
