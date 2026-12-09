import { projects, categories } from './data.js';

const projectGrid = document.querySelector('[data-projects]');
const filterBar = document.querySelector('[data-filter-bar]');
const projectModal = document.querySelector('[data-project-modal]');
const modalVisual = document.querySelector('[data-modal-visual]');
const modalLabel = document.querySelector('[data-modal-label]');
const modalTitle = document.querySelector('[data-modal-title]');
const modalYear = document.querySelector('[data-modal-year]');
const modalDescription = document.querySelector('[data-modal-description]');
const modalTags = document.querySelector('[data-modal-tags]');
const modalResources = document.querySelector('[data-modal-resources]');
const modalPdf = document.querySelector('[data-modal-pdf]');
const modalLink = document.querySelector('[data-modal-link]');
let lastFocusedProject;
let activeFilter = 'all';

function categoryLabel(category) {
  const labels = { product: 'Product / machine', systems: 'Systems', web: 'Technical web' };
  return labels[category] || category.replace(/[-_]/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
}

function projectCategories(project) {
  return project.categories?.length ? project.categories : [project.type].filter(Boolean);
}

function renderFilters() {
  filterBar.hidden = projects.length === 0;
  const usedCategories = projects.flatMap(projectCategories);
  const filterCategories = [...new Set([...categories, ...usedCategories])];
  if (activeFilter !== 'all' && !filterCategories.includes(activeFilter)) activeFilter = 'all';
  filterBar.innerHTML = ['all', ...filterCategories].map(category => `
    <button class="filter-button ${activeFilter === category ? 'is-selected' : ''}" type="button" data-filter="${category}">${category === 'all' ? 'All Projects' : categoryLabel(category)}</button>
  `).join('');
}

function projectTemplate(project, index) {
  const imageClass = project.image ? 'has-image' : '';
  const imageStyle = project.image ? ` style="background-image: url('${project.image}')"` : '';
  return `
    <article class="project-card reveal" style="--delay: ${index * 80}ms">
      <a class="project-visual ${project.accent} ${imageClass}"${imageStyle} href="#project-modal" data-project-index="${projects.indexOf(project)}" aria-label="View ${project.title} project">
        <div class="visual-window"><span>PROJECT / ${String(projects.indexOf(project) + 1).padStart(2, '0')}</span></div>
        <div class="visual-content"><strong>${project.title}</strong><small>${project.label}</small><div class="visual-lines"><i></i><i></i><i></i></div></div>
        <span class="project-arrow">↗</span>
      </a>
      <div class="project-info"><div><p class="project-label">${project.label}</p><h3>${project.title}</h3></div>${project.year ? `<span class="project-year">${project.year}</span>` : ''}</div>
      <p class="project-description">${project.description}</p>
      <div class="tag-list">${projectCategories(project).map(category => `<span class="category-tag">${categoryLabel(category)}</span>`).join('')}${project.tags.map(tag => `<span>${tag}</span>`).join('')}</div>
    </article>`;
}

/*
  Image framing tool.
  Open the site with ?adjust on the end of the URL (for example
  https://themika.github.io/portfolio-website/?adjust), open a project,
  and drag the sliders. Copy the line shown under the sliders into that
  project in project-catalog.js.
*/
function addAdjustTools(project) {
  const img = modalVisual.querySelector('img');
  if (!img) return;
  const panel = document.createElement('div');
  panel.style.cssText = 'position:absolute;left:8px;bottom:8px;z-index:5;background:rgba(0,0,0,.8);color:#fff;padding:8px 10px;font:12px sans-serif;border-radius:6px;display:grid;gap:4px;';
  panel.innerHTML = `
    <label>Zoom <input data-z type="range" min="1" max="3" step="0.05" value="${project.imageZoom || 1}"></label>
    <label>X <input data-x type="range" min="0" max="100" value="${project.imageX ?? 50}"></label>
    <label>Y <input data-y type="range" min="0" max="100" value="${project.imageY ?? 50}"></label>
    <code data-out></code>`;
  modalVisual.style.position = 'relative';
  modalVisual.appendChild(panel);
  const update = () => {
    const z = panel.querySelector('[data-z]').value;
    const x = panel.querySelector('[data-x]').value;
    const y = panel.querySelector('[data-y]').value;
    img.style.objectPosition = `${x}% ${y}%`;
    img.style.transformOrigin = `${x}% ${y}%`;
    img.style.transform = `scale(${z})`;
    panel.querySelector('[data-out]').textContent = `imageZoom: ${z}, imageX: ${x}, imageY: ${y},`;
  };
  panel.addEventListener('input', update);
  update();
}

function openProjectModal(project) {
  lastFocusedProject = document.activeElement;
  modalLabel.textContent = project.year ? `${project.label} / ${project.year}` : project.label;
  modalTitle.textContent = project.title;
  modalYear.textContent = project.year || '';
  modalDescription.textContent = project.description;
  modalTags.innerHTML = `${projectCategories(project).map(category => `<span class="category-tag">${categoryLabel(category)}</span>`).join('')}${project.tags.map(tag => `<span>${tag}</span>`).join('')}`;
  modalResources.innerHTML = (project.resources || []).length
    ? `<p class="resource-heading">Project references</p>${project.resources.map(resource => `<a class="resource-link" href="${resource.url}" target="_blank" rel="noreferrer">${resource.label}<span aria-hidden="true">↗</span></a>`).join('')}`
    : '';
  modalPdf.innerHTML = project.pdf?.data
    ? `<a class="pdf-link" href="${project.pdf.data}" download="${project.pdf.name}" target="_blank" rel="noreferrer"><span aria-hidden="true">PDF</span> Open project PDF <strong>↗</strong></a>`
    : '';
  const hasExternalProjectLink = /^https?:\/\//i.test(project.link || '');
  modalLink.hidden = !hasExternalProjectLink;
  modalLink.href = hasExternalProjectLink ? project.link : '#';
  modalVisual.className = `modal-visual ${project.accent} ${project.image ? 'has-image' : ''}`;

  const zoom = project.imageZoom || 1;
  const posX = project.imageX ?? 50;
  const posY = project.imageY ?? 50;
  modalVisual.style.overflow = 'hidden';
  modalVisual.innerHTML = project.image
    ? `<img src="${project.image}" alt="${project.imageAlt || project.title}" style="width:100%;height:100%;object-fit:cover;object-position:${posX}% ${posY}%;transform:scale(${zoom});transform-origin:${posX}% ${posY}%;" />`
    : `<div class="modal-fallback"><span>Selected work</span><strong>${project.title}</strong><i>✦</i></div>`;

  if (project.image && new URLSearchParams(location.search).has('adjust')) addAdjustTools(project);

  projectModal.classList.add('is-open');
  projectModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  projectModal.querySelector('.modal-close').focus();
}

function closeProjectModal() {
  projectModal.classList.remove('is-open');
  projectModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  lastFocusedProject?.focus();
}

projectGrid.addEventListener('click', event => {
  const projectLink = event.target.closest('[data-project-index]');
  if (!projectLink) return;
  event.preventDefault();
  openProjectModal(projects[Number(projectLink.dataset.projectIndex)]);
});

projectModal.addEventListener('click', event => {
  if (event.target.matches('[data-modal-close]')) closeProjectModal();
});

modalLink.addEventListener('click', closeProjectModal);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && projectModal.classList.contains('is-open')) closeProjectModal();
});

export function renderProjects(filter = 'all') {
  activeFilter = filter;
  renderFilters();
  const filtered = filter === 'all' ? projects : projects.filter(project => projectCategories(project).includes(filter));
  projectGrid.innerHTML = filtered.length
    ? filtered.map(projectTemplate).join('')
    : `<div class="projects-empty"><p class="eyebrow">${projects.length ? 'More work coming soon' : 'Your project showcase starts here'}</p><h3>${projects.length ? 'No projects in this category yet.' : 'Add a project to bring this space to life.'}</h3><p>${projects.length ? 'Choose another category to explore the work.' : 'Share what you built, the challenge behind it, and what you learned along the way. Use “Add a project” to get started.'}</p></div>`;
  requestAnimationFrame(() => projectGrid.querySelectorAll('.reveal').forEach(card => card.classList.add('is-visible')));
}

filterBar.addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (button) renderProjects(button.dataset.filter);
});

renderProjects();