# Themika Weerasuriya Portfolio

## Add or edit content (local editor)

Needs [Node.js](https://nodejs.org) 18 or newer. From this folder:

```bash
node admin/server.mjs
```

Open http://localhost:4321/admin/. Saving writes to `js/project-catalog.js`, `js/experience-catalog.js`, and `assets/projects/`. Preview at http://localhost:4321/, then commit and push (or redeploy) to publish. Press `Ctrl+C` to stop.

The editor only listens on your own computer. If `admin/` is deployed with the site, the page loads there but cannot read or save anything through it. The previous version of each content file is kept in `admin/backups/`.

## Move entries saved by the old browser editor

Do this once. Open the site at the **same address and browser** where you added them, open DevTools (F12) > Console, and run:

```js
(()=>{const g=k=>JSON.parse(localStorage.getItem('themika-portfolio-'+k)||'[]');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({projects:g('projects'),experience:g('experience'),categories:g('categories')})],{type:'application/json'}));a.download='portfolio-export.json';a.click()})()
```

Then in the local editor choose **Import from old browser editor** and pick `portfolio-export.json`. Entries with the same title are replaced by the imported ones.

## Edit the rest of the site

- Main page text and navigation: `index.html`
- Colors, spacing, typography, and responsive layout: `css/styles.css`
- Project rendering and filters: `js/projects.js`
- Theme, mobile menu, scroll states, and copy-email behavior: `js/main.js`
