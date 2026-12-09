// Holds the editor's content and saves it to the site files through the local server.
let revision;
export let projects = [];
export let categories = [];
export let experience = [];
export let about = {};

function apply(content) {
  ({ projects, categories, experience, about, revision } = content);
}

async function request(options) {
  const response = await fetch('/api/content', options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Request failed');
  apply(body);
}

export const loadContent = () => request();

export const saveContent = changes => request({
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ projects, categories, experience, about, revision, ...changes })
});