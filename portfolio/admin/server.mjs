// Local-only portfolio editor. Run from the project folder:  node admin/server.mjs
import { createServer } from 'node:http';
import { readFile, writeFile, rename, mkdir, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT) || 4321;
const hosts = [`localhost:${port}`, `127.0.0.1:${port}`];
const projectFile = path.join(root, 'js/project-catalog.js');
const experienceFile = path.join(root, 'js/experience-catalog.js');
const pageFile = path.join(root, 'index.html');
// The About me text and picture live directly in index.html.
const aboutParts = {
  intro: /(<p class="hero-intro">)([\s\S]*?)(<\/p>)/,
  availability: /(<span data-availability>)([\s\S]*?)(<\/span>)/,
  picture: /(<!-- photo -->)([\s\S]*?)(<!-- \/photo -->)/
};
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`);
const unescapeHtml = value => value.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code)).replace(/&amp;/g, '&');

function readCrop(value = '50,50,1') {
  const [x, y, zoom] = value.split(',').map(Number);
  return { x, y, zoom };
}

function cropAttributes({ x = 50, y = 50, zoom = 1 } = {}) {
  const [left, top, scale] = [x, y, zoom].map(Number);
  const position = `${left}% ${top}%`;
  return `data-crop="${left},${top},${scale}" style="object-position: ${position}; transform-origin: ${position}; transform: scale(${scale});"`;
}

function readAbout(page) {
  const part = name => {
    const match = aboutParts[name].exec(page);
    if (!match) throw new Error(`index.html is missing the ${name} section. Copy in the latest index.html.`);
    return match[2];
  };
  return {
    intro: unescapeHtml(part('intro')),
    availability: unescapeHtml(part('availability')),
    photo: /src="([^"]*)"/.exec(part('picture'))?.[1] || '',
    crop: readCrop(/data-crop="([^"]*)"/.exec(part('picture'))?.[1])
  };
}
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.pdf': 'application/pdf' };
const uploadTypes = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };

async function readContent() {
  const sources = await Promise.all([projectFile, experienceFile, pageFile].map(file => readFile(file, 'utf8')));
  const [p, e] = await Promise.all(sources.slice(0, 2).map(source => import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)));
  return {
    projects: p.projectCatalog,
    categories: p.categoryCatalog || [...new Set(p.projectCatalog.flatMap(project => project.categories || []))],
    experience: e.experienceCatalog,
    about: readAbout(sources[2]),
    revision: createHash('sha1').update(sources.join('\0')).digest('hex')
  };
}

// Turns an uploaded data: URL into a real file in assets/projects/ and returns its path.
async function storeUpload(value, title) {
  const match = /^data:([\w/+.-]+);base64,(.*)$/s.exec(value || '');
  if (!match) return value;
  const extension = uploadTypes[match[1]];
  if (!extension) throw new Error(`Unsupported file type: ${match[1]}`);
  const bytes = Buffer.from(match[2], 'base64');
  const slug = String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'project';
  const name = `${slug}-${createHash('sha1').update(bytes).digest('hex').slice(0, 8)}.${extension}`;
  await mkdir(path.join(root, 'assets/projects'), { recursive: true });
  await writeFile(path.join(root, 'assets/projects', name), bytes);
  return `assets/projects/${name}`;
}

async function replaceFile(file, text) {
  await mkdir(path.join(root, 'admin/backups'), { recursive: true });
  await copyFile(file, path.join(root, 'admin/backups', `${path.basename(file)}.bak`));
  await writeFile(`${file}.tmp`, text);
  await rename(`${file}.tmp`, file);
}

async function writeContent({ projects, categories, experience, about }) {
  if (![projects, categories, experience].every(Array.isArray)) throw new Error('Invalid content');
  if (!projects.every(project => typeof project?.title === 'string')) throw new Error('Every project needs a title');
  for (const project of projects) {
    project.image = await storeUpload(project.image, project.title);
    if (project.pdf?.data) project.pdf.data = await storeUpload(project.pdf.data, project.title);
  }
  const photo = await storeUpload(about.photo, 'profile');
  const parts = {
    intro: escapeHtml(about.intro),
    availability: escapeHtml(about.availability),
    picture: photo ? `<img class="hero-photo" src="${escapeHtml(photo)}" alt="Themika Weerasuriya" ${cropAttributes(about.crop)}>` : '<span class="photo-placeholder">TW</span>'
  };
  let page = await readFile(pageFile, 'utf8');
  for (const [name, value] of Object.entries(parts)) page = page.replace(aboutParts[name], (_, open, old, close) => open + value + close);
  const header = '// Written by the local editor (node admin/server.mjs). Hand edits are fine; keep the values as plain data.\n';
  const json = value => JSON.stringify(value, null, 2);
  await replaceFile(projectFile, `${header}\nexport const projectCatalog = ${json(projects)};\n\nexport const categoryCatalog = ${json(categories)};\n`);
  await replaceFile(experienceFile, `${header}\nexport const experienceCatalog = ${json(experience)};\n`);
  await replaceFile(pageFile, page);
}

let queue = Promise.resolve();

createServer(async (request, response) => {
  const send = (status, body, type = 'application/json') => {
    response.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    response.end(type === 'application/json' ? JSON.stringify(body) : body);
  };
  try {
    // Reject other hostnames so another website cannot reach this server through DNS tricks.
    if (!hosts.includes(request.headers.host)) return send(403, { error: 'Forbidden' });
    const url = new URL(request.url, `http://${request.headers.host}`);

    if (url.pathname === '/api/content') {
      if (request.method === 'GET') return send(200, await readContent());
      if (request.method !== 'PUT') return send(405, { error: 'Method not allowed' });
      if (request.headers.origin !== `http://${request.headers.host}`) return send(403, { error: 'Forbidden' });
      const chunks = [];
      let size = 0;
      for await (const chunk of request) {
        size += chunk.length;
        if (size > 60 * 1024 * 1024) return send(413, { error: 'Upload too large' });
        chunks.push(chunk);
      }
      const content = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      const result = queue.then(async () => {
        if (content.revision !== (await readContent()).revision) return [409, { error: 'The files changed since this page loaded. Reload and try again.' }];
        await writeContent(content);
        return [200, await readContent()];
      });
      queue = result.catch(() => {});
      return send(...await result);
    }

    if (url.pathname === '/admin') { response.writeHead(302, { Location: '/admin/' }); return response.end(); }
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';
    const file = path.join(root, pathname);
    const relative = path.relative(root, file);
    if (relative.startsWith('..') || relative.split(path.sep).some(part => part.startsWith('.'))) return send(404, { error: 'Not found' });
    return send(200, await readFile(file), types[path.extname(file).toLowerCase()] || 'application/octet-stream');
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') return send(404, { error: 'Not found' });
    console.error(error);
    return send(500, { error: error.message });
  }
}).listen(port, '127.0.0.1', () => console.log(`Editor:  http://localhost:${port}/admin/\nPreview: http://localhost:${port}/`));