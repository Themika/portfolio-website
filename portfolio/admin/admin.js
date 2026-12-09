import { projects, categories, experience, about, loadContent, saveContent } from './store.js';
import { createProject, createExperience } from '../js/defaults.js';

const admin = document.querySelector('[data-admin]');
const form = document.querySelector('[data-project-form]');
const projectList = document.querySelector('[data-editor-list]');
const toast = document.querySelector('[data-toast]');
const categoryForm = document.querySelector('[data-category-form]');
const categoryList = document.querySelector('[data-category-list]');
const currentPdf = document.querySelector('[data-current-pdf]');
const currentImage = document.querySelector('[data-current-image]');
const imagePreview = document.querySelector('[data-image-preview]');
const newProjectButton = document.querySelector('[data-new-project]');
const experienceForm = document.querySelector('[data-experience-form]');
const experienceList = document.querySelector('[data-experience-editor-list]');
const editorTitle = document.querySelector('#editor-title');
const categoryPicker = document.querySelector('[data-category-picker]');
const categoryEntry = document.querySelector('[data-category-entry]');
const tagPicker = document.querySelector('[data-tag-picker]');
const tagEntry = document.querySelector('[data-tag-entry]');
let selectedCategoryValues = [];
let selectedTagValues = [];
let currentImageObjectUrl;

function setEditorMode(mode) {
  document.querySelector('[data-new-project]').hidden = mode !== 'projects';
  document.querySelectorAll('[data-editor-tab]').forEach(tab => tab.classList.toggle('is-active', tab.dataset.editorTab === mode));
  document.querySelectorAll('[data-editor-panel]').forEach(panel => panel.classList.toggle('is-active', panel.dataset.editorPanel === mode));
  editorTitle.textContent = mode === 'experience' ? 'Manage experience' : 'Manage projects';
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`);

async function save(changes) {
  admin.inert = true;
  try {
    await saveContent(changes);
    return true;
  } catch (error) {
    showToast(`Not saved: ${error.message}`);
    return false;
  } finally {
    admin.inert = false;
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

// Drag or use the sliders to choose which part of a photo shows. The file itself is not changed.
function createCropper(image, aspect) {
  const frame = Object.assign(document.createElement('div'), { className: 'crop-frame' });
  frame.style.aspectRatio = aspect;
  const controls = Object.assign(document.createElement('div'), { className: 'crop-controls' });
  image.before(frame, controls);
  frame.append(image);
  image.draggable = false;
  let crop;
  const sliders = {};

  function update(changes) {
    crop = { ...crop, ...changes };
    for (const key of ['x', 'y']) crop[key] = Math.round(Math.min(100, Math.max(0, crop[key])) * 10) / 10;
    for (const key in sliders) sliders[key].value = crop[key];
    const position = `${crop.x}% ${crop.y}%`;
    Object.assign(image.style, { objectPosition: position, transformOrigin: position, transform: `scale(${crop.zoom})` });
  }

  for (const [key, text, min, max, step] of [['zoom', 'Zoom', 1, 3, 0.01], ['x', 'Left / right', 0, 100, 0.1], ['y', 'Up / down', 0, 100, 0.1]]) {
    const label = document.createElement('label');
    sliders[key] = Object.assign(document.createElement('input'), { type: 'range', min, max, step });
    sliders[key].addEventListener('input', () => update({ [key]: Number(sliders[key].value) }));
    label.append(text, sliders[key]);
    controls.append(label);
  }
  const reset = Object.assign(document.createElement('button'), { type: 'button', className: 'text-button', textContent: 'Reset position' });
  controls.append(reset);

  const set = value => update({ x: 50, y: 50, zoom: 1, ...value });
  reset.addEventListener('click', () => set());

  frame.addEventListener('pointerdown', event => {
    event.preventDefault();
    frame.setPointerCapture(event.pointerId);
    let { clientX, clientY } = event;
    const move = next => {
      const { clientWidth: width, clientHeight: height } = frame;
      const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight) * crop.zoom;
      const spareX = image.naturalWidth * cover - width;
      const spareY = image.naturalHeight * cover - height;
      update({
        x: spareX > 1 ? crop.x - (next.clientX - clientX) / spareX * 100 : crop.x,
        y: spareY > 1 ? crop.y - (next.clientY - clientY) / spareY * 100 : crop.y
      });
      ({ clientX, clientY } = next);
    };
    frame.addEventListener('pointermove', move);
    frame.addEventListener('lostpointercapture', () => frame.removeEventListener('pointermove', move), { once: true });
  });

  const syncVisibility = () => { frame.hidden = controls.hidden = image.hidden; };
  new MutationObserver(syncVisibility).observe(image, { attributes: true, attributeFilter: ['hidden'] });
  syncVisibility();
  set();
  return { set, get: () => ({ ...crop }) };
}

const projectCropper = createCropper(imagePreview, '2 / 1');

function showImagePreview(source, label) {
  if (source?.startsWith('assets/')) source = `/${source}`;
  if (currentImageObjectUrl) {
    URL.revokeObjectURL(currentImageObjectUrl);
    currentImageObjectUrl = null;
  }
  imagePreview.hidden = !source;
  if (source) imagePreview.src = source;
  else imagePreview.removeAttribute('src');
  currentImage.textContent = label;
}

function refreshImagePreview() {
  const imagePath = form.elements.image.value.trim();
  if (imagePath) {
    showImagePreview(imagePath, 'Using image path or URL');
    return;
  }
  const index = form.elements.index.value;
  const project = index === '' ? null : projects[Number(index)];
  showImagePreview(project?.image || '', project?.imageName ? `Current photo: ${project.imageName}` : 'No photo attached');
}

function resetForm() {
  form.reset();
  form.elements.index.value = '';
  form.elements.link.value = '#contact';
  currentPdf.textContent = 'No PDF attached';
  showImagePreview('', 'No photo attached');
  projectCropper.set();
  selectedCategoryValues = [];
  selectedTagValues = [];
  renderPickers();
}

function startNewProject() {
  resetForm();
  form.elements.title.focus();
}

function resetExperienceForm() {
  experienceForm.reset();
  experienceForm.elements.index.value = '';
}

function fillExperienceForm(index) {
  const entry = experience[index];
  experienceForm.elements.index.value = index;
  experienceForm.elements.date.value = entry.date;
  experienceForm.elements.company.value = entry.company;
  experienceForm.elements.title.value = entry.title;
  experienceForm.elements.description.value = entry.description;
  experienceForm.elements.tags.value = (entry.tags || []).join(', ');
  experienceForm.elements.title.focus();
}

function projectCategoryValues(project) {
  return project.categories?.length ? project.categories : [project.type].filter(Boolean);
}

function renderPickers() {
  const categoryOptions = [...new Set([...categories, ...projects.flatMap(projectCategoryValues), ...selectedCategoryValues])];
  const tagOptions = [...new Set([...projects.flatMap(project => project.tags || []), ...selectedTagValues])].sort();
  categoryPicker.innerHTML = categoryOptions.map(category => `<button class="choice-pill ${selectedCategoryValues.includes(category) ? 'is-selected' : ''}" type="button" data-choice-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join('');
  tagPicker.innerHTML = tagOptions.map(tag => `<button class="choice-pill ${selectedTagValues.includes(tag) ? 'is-selected' : ''}" type="button" data-choice-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join('');
}

function addChoice(kind, value) {
  const cleanValue = value.trim();
  if (!cleanValue) return;
  const values = kind === 'category' ? selectedCategoryValues : selectedTagValues;
  if (!values.some(value => value.toLowerCase() === cleanValue.toLowerCase())) values.push(cleanValue);
  renderPickers();
}

function toggleChoice(kind, value) {
  const values = kind === 'category' ? selectedCategoryValues : selectedTagValues;
  const index = values.indexOf(value);
  if (index === -1) values.push(value);
  else values.splice(index, 1);
  renderPickers();
}

function fillForm(index) {
  const project = projects[index];
  selectedCategoryValues = [...projectCategoryValues(project)];
  selectedTagValues = [...(project.tags || [])];
  renderPickers();
  form.elements.index.value = index;
  form.elements.title.value = project.title;
  form.elements.label.value = project.label;
  form.elements.year.value = project.year;
  form.elements.description.value = project.description;
  form.elements.image.value = project.image || '';
  form.elements.imageFile.value = '';
  form.elements.removeImage.checked = false;
  showImagePreview(project.image, project.imageName ? `Current photo: ${project.imageName}` : 'Current image');
  projectCropper.set(project.crop);
  form.elements.accent.value = project.accent;
  form.elements.resources.value = (project.resources || []).map(resource => `${resource.label} | ${resource.url}`).join('\n');
  form.elements.pdf.value = '';
  form.elements.removePdf.checked = false;
  currentPdf.textContent = project.pdf?.name ? `Attached: ${project.pdf.name}` : 'No PDF attached';
  form.elements.link.value = project.link;
  form.elements.title.focus();
}

categoryPicker.addEventListener('click', event => {
  const choice = event.target.closest('[data-choice-category]');
  if (choice) toggleChoice('category', choice.dataset.choiceCategory);
});

tagPicker.addEventListener('click', event => {
  const choice = event.target.closest('[data-choice-tag]');
  if (choice) toggleChoice('tag', choice.dataset.choiceTag);
});

form.elements.image.addEventListener('input', () => {
  projectCropper.set();
  form.elements.imageFile.value = '';
  if (form.elements.image.value.trim()) form.elements.removeImage.checked = false;
  refreshImagePreview();
});

form.elements.imageFile.addEventListener('change', () => {
  const file = form.elements.imageFile.files[0];
  if (!file) return;
  form.elements.image.value = '';
  form.elements.removeImage.checked = false;
  if (currentImageObjectUrl) URL.revokeObjectURL(currentImageObjectUrl);
  currentImageObjectUrl = URL.createObjectURL(file);
  imagePreview.src = currentImageObjectUrl;
  imagePreview.hidden = false;
  currentImage.textContent = `Selected photo: ${file.name}`;
  projectCropper.set();
});

form.elements.removeImage.addEventListener('change', () => {
  if (form.elements.removeImage.checked) {
    form.elements.image.value = '';
    form.elements.imageFile.value = '';
    showImagePreview('', 'Photo will be removed when saved');
  } else {
    refreshImagePreview();
  }
});

categoryEntry.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    addChoice('category', categoryEntry.value);
    categoryEntry.value = '';
  }
});

tagEntry.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ',') {
    event.preventDefault();
    addChoice('tag', tagEntry.value);
    tagEntry.value = '';
  }
});

function renderEditorList() {
  projectList.innerHTML = projects.length
    ? projects.map((project, index) => `
      <article class="editor-project">
        <div><span class="editor-project-number">0${index + 1}</span><strong>${escapeHtml(project.title)}</strong><small>${escapeHtml(project.label)}${project.year ? ` · ${escapeHtml(project.year)}` : ''}</small></div>
        <div class="editor-project-actions"><button type="button" data-edit-project="${index}">Edit</button><button type="button" data-delete-project="${index}" aria-label="Delete ${escapeHtml(project.title)}">Delete</button></div>
      </article>`).join('')
    : '<p class="editor-empty">No projects yet. Add your first project using the form.</p>';
}

function renderExperienceEditorList() {
  experienceList.innerHTML = experience.length
    ? experience.map((entry, index) => `
      <article class="editor-project">
        <div><span class="editor-project-number">0${index + 1}</span><strong>${escapeHtml(entry.title)}</strong><small>${escapeHtml(entry.company)} · ${escapeHtml(entry.date)}</small></div>
        <div class="editor-project-actions"><button type="button" data-edit-experience="${index}">Edit</button><button type="button" data-delete-experience="${index}" aria-label="Delete ${escapeHtml(entry.title)}">Delete</button></div>
      </article>`).join('')
    : '<p class="editor-empty">No experience yet. Add your first entry using the form.</p>';
}

function renderCategoryList() {
  const projectCategories = projects.flatMap(projectCategoryValues);
  const visibleCategories = [...new Set([...categories, ...projectCategories])];
  categoryList.innerHTML = visibleCategories.length
    ? visibleCategories.map(category => `
      <div class="category-item">
        <span>${escapeHtml(category)}</span>
        <div class="editor-project-actions"><button type="button" data-edit-category="${escapeHtml(category)}">Rename</button><button type="button" data-delete-category="${escapeHtml(category)}">Delete</button></div>
      </div>`).join('')
    : '<p class="editor-empty">No categories yet.</p>';
}

document.querySelectorAll('[data-editor-tab]').forEach(tab => tab.addEventListener('click', () => {
  const mode = tab.dataset.editorTab;
  setEditorMode(mode);
  if (mode === 'experience') {
    resetExperienceForm();
    renderExperienceEditorList();
  } else {
    startNewProject();
    renderEditorList();
  }
}));

newProjectButton.addEventListener('click', startNewProject);

function readPdf(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve({ name: file.name, data: reader.result }));
    reader.addEventListener('error', reject);
    reader.readAsDataURL(file);
  });
}

async function readProjectImage(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const maxDimension = 1600;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image processing is unavailable in this browser.');

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let quality = 0.82;
    let compressedImage;
    do {
      compressedImage = await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not resize this image.')), 'image/jpeg', quality);
      });
      quality -= 0.1;
    } while (compressedImage.size > 1024 * 1024 && quality >= 0.52);

    if (compressedImage.size > 1024 * 1024) {
      throw new Error('This photo is still too large after resizing. Try a smaller image.');
    }

    const reader = new FileReader();
    const data = await new Promise((resolve, reject) => {
      reader.addEventListener('load', () => resolve(reader.result));
      reader.addEventListener('error', () => reject(new Error('Could not read this image file.')));
      reader.readAsDataURL(compressedImage);
    });
    return { name: file.name, data };
  } finally {
    bitmap.close();
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const formData = new FormData(form);
  if (!selectedCategoryValues.length) {
    showToast('Select at least one category');
    return;
  }
  const index = formData.get('index');
  const existingProject = index === '' ? null : projects[Number(index)];
  const selectedImage = form.elements.imageFile.files[0];
  if (selectedImage && (!['image/jpeg', 'image/png', 'image/webp'].includes(selectedImage.type) || selectedImage.size > 20 * 1024 * 1024)) {
    showToast('Choose a JPG, PNG, or WebP photo smaller than 20 MB');
    return;
  }

  let image = formData.get('image').trim();
  let imageName = existingProject?.imageName || '';
  if (image && image !== existingProject?.image) imageName = '';
  if (form.elements.removeImage.checked) {
    image = '';
    imageName = '';
  } else if (!image && existingProject?.image) {
    image = existingProject.image;
  }
  if (selectedImage) {
    try {
      const processedImage = await readProjectImage(selectedImage);
      image = processedImage.data;
      imageName = processedImage.name;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not process this photo');
      return;
    }
  }

  const details = {
    title: formData.get('title').trim(),
    type: selectedCategoryValues[0],
    categories: [...selectedCategoryValues],
    label: formData.get('label').trim(),
    description: formData.get('description').trim(),
    year: formData.get('year').trim(),
    image,
    imageName,
    crop: projectCropper.get(),
    imageAlt: `${formData.get('title').trim()} project preview`,
    accent: formData.get('accent'),
    tags: [...selectedTagValues],
    resources: formData.get('resources').split('\n').map(line => {
      const separatorIndex = line.indexOf('|');
      if (separatorIndex === -1) return null;
      const label = line.slice(0, separatorIndex).trim();
      const url = line.slice(separatorIndex + 1).trim();
      return label && url ? { label, url } : null;
    }).filter(Boolean),
    link: formData.get('link').trim() || '#contact'
  };
  const selectedPdf = form.elements.pdf.files[0];
  if (selectedPdf && (selectedPdf.type !== 'application/pdf' || selectedPdf.size > 20 * 1024 * 1024)) {
    showToast('Choose a PDF smaller than 20 MB');
    return;
  }
  let pdf = index === '' ? null : projects[Number(index)]?.pdf || null;
  if (form.elements.removePdf.checked) pdf = null;
  if (selectedPdf) pdf = await readPdf(selectedPdf);
  details.pdf = pdf;
  const nextProjects = index === ''
    ? [...projects, createProject(details)]
    : projects.map((project, projectIndex) => projectIndex === Number(index) ? createProject(details) : project);
  const nextCategories = [...new Set([...categories, ...selectedCategoryValues])];
  if (!await save({ projects: nextProjects, categories: nextCategories })) return;
  renderPickers();
  renderEditorList();
  renderCategoryList();
  resetForm();
  showToast(index === '' ? 'Project added' : 'Project updated');
});

projectList.addEventListener('click', async event => {
  const editButton = event.target.closest('[data-edit-project]');
  const deleteButton = event.target.closest('[data-delete-project]');
  if (editButton) fillForm(Number(editButton.dataset.editProject));
  if (deleteButton) {
    const index = Number(deleteButton.dataset.deleteProject);
    if (window.confirm(`Delete ${projects[index].title}?`)) {
      if (!await save({ projects: projects.filter((_, projectIndex) => projectIndex !== index) })) return;
      renderPickers();
      renderEditorList();
      renderCategoryList();
      resetForm();
      showToast('Project deleted');
    }
  }
});

experienceList.addEventListener('click', async event => {
  const editButton = event.target.closest('[data-edit-experience]');
  const deleteButton = event.target.closest('[data-delete-experience]');
  if (editButton) fillExperienceForm(Number(editButton.dataset.editExperience));
  if (deleteButton) {
    const index = Number(deleteButton.dataset.deleteExperience);
    if (window.confirm(`Delete ${experience[index].title}?`)) {
      if (!await save({ experience: experience.filter((_, entryIndex) => entryIndex !== index) })) return;
      renderExperienceEditorList();
      resetExperienceForm();
      showToast('Experience deleted');
    }
  }
});

experienceForm.addEventListener('submit', async event => {
  event.preventDefault();
  const formData = new FormData(experienceForm);
  const details = createExperience({
    date: formData.get('date').trim(),
    company: formData.get('company').trim(),
    title: formData.get('title').trim(),
    description: formData.get('description').trim(),
    tags: formData.get('tags').split(',').map(tag => tag.trim()).filter(Boolean)
  });
  const index = formData.get('index');
  const nextExperience = index === ''
    ? [...experience, details]
    : experience.map((entry, entryIndex) => entryIndex === Number(index) ? details : entry);
  if (!await save({ experience: nextExperience })) return;
  renderExperienceEditorList();
  resetExperienceForm();
  showToast(index === '' ? 'Experience added' : 'Experience updated');
});

categoryForm.addEventListener('submit', async event => {
  event.preventDefault();
  const category = new FormData(categoryForm).get('category').trim();
  if (categories.some(existing => existing.toLowerCase() === category.toLowerCase())) {
    showToast('That category already exists');
    return;
  }
  if (!await save({ categories: [...categories, category] })) return;
  categoryForm.reset();
  renderCategoryList();
  renderPickers();
  showToast('Category added');
});

categoryList.addEventListener('click', async event => {
  const renameButton = event.target.closest('[data-edit-category]');
  const deleteButton = event.target.closest('[data-delete-category]');
  if (renameButton) {
    const oldCategory = renameButton.dataset.editCategory;
    const newCategory = window.prompt('Rename category:', oldCategory)?.trim();
    if (!newCategory || newCategory === oldCategory) return;
    if (categories.some(category => category.toLowerCase() === newCategory.toLowerCase())) {
      showToast('That category already exists');
      return;
    }
    const renamed = categories.map(category => category === oldCategory ? newCategory : category);
    const moved = projects.map(project => {
      const nextCategories = projectCategoryValues(project).map(category => category === oldCategory ? newCategory : category);
      return { ...project, type: nextCategories[0], categories: nextCategories };
    });
    if (!await save({ categories: renamed, projects: moved })) return;
    renderCategoryList();
    renderEditorList();
    renderPickers();
    showToast('Category renamed');
  }
  if (deleteButton) {
    const category = deleteButton.dataset.deleteCategory;
    if (projects.some(project => projectCategoryValues(project).includes(category))) {
      showToast('Edit or move its projects before deleting');
      return;
    }
    if (!await save({ categories: categories.filter(existing => existing !== category) })) return;
    renderCategoryList();
    showToast('Category deleted');
  }
});

document.querySelector('[data-import]').addEventListener('change', async event => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    const merge = (current, incoming = [], key) => [...new Map([...current, ...incoming].map(item => [key(item), item])).values()];
    const saved = await save({
      projects: merge(projects, (imported.projects || []).map(createProject), project => project.title),
      experience: merge(experience, imported.experience, entry => `${entry.title}|${entry.company}`),
      categories: [...new Set([...categories, ...(imported.categories || [])])]
    });
    if (!saved) return;
    resetForm();
    renderEditorList();
    renderCategoryList();
    renderExperienceEditorList();
    showToast('Import complete');
  } catch {
    showToast('That file is not a portfolio export');
  } finally {
    input.value = '';
  }
});

// About me tab
const aboutTab = Object.assign(document.createElement('button'), { type: 'button', className: 'editor-tab', textContent: 'About me' });
aboutTab.dataset.editorTab = 'about';
document.querySelector('.editor-tabs').append(aboutTab);
const aboutPanel = document.createElement('div');
aboutPanel.className = 'editor-panel';
aboutPanel.dataset.editorPanel = 'about';
aboutPanel.innerHTML = `<div class="editor-layout">
  <form class="project-form">
    <label>About me<textarea name="intro" rows="6" required></textarea></label>
    <label>Status line<input name="availability" required></label>
    <label>Your picture <span class="field-hint">JPG, PNG, or WebP</span><input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
    <label class="remove-image"><input name="removePhoto" type="checkbox"> Remove current picture</label>
    <div class="form-actions"><button class="button" type="submit">Save about me</button></div>
  </form>
  <div class="editor-list"><img class="photo-preview" alt="Current picture" hidden><p class="editor-empty">No picture yet.</p></div>
</div>`;
admin.append(aboutPanel);
const aboutForm = aboutPanel.querySelector('form');
const aboutPreview = aboutPanel.querySelector('img');
const aboutCropper = createCropper(aboutPreview, '506 / 430');

aboutForm.elements.photo.addEventListener('change', () => {
  const file = aboutForm.elements.photo.files[0];
  if (!file) return;
  aboutPreview.src = URL.createObjectURL(file);
  aboutPreview.hidden = false;
  aboutPanel.querySelector('.editor-empty').hidden = true;
  aboutForm.elements.removePhoto.checked = false;
  aboutCropper.set();
});

function fillAboutForm() {
  aboutForm.reset();
  aboutForm.elements.intro.value = about.intro;
  aboutForm.elements.availability.value = about.availability;
  const preview = aboutPanel.querySelector('img');
  preview.hidden = !about.photo;
  if (about.photo) preview.src = new URL(about.photo, `${location.origin}/`);
  aboutPanel.querySelector('.editor-empty').hidden = Boolean(about.photo);
  aboutCropper.set(about.crop);
}

aboutTab.addEventListener('click', () => {
  setEditorMode('about');
  editorTitle.textContent = 'About me';
  fillAboutForm();
});

aboutForm.addEventListener('submit', async event => {
  event.preventDefault();
  const { intro, availability, photo, removePhoto } = aboutForm.elements;
  try {
    let picture = removePhoto.checked ? '' : about.photo;
    if (photo.files[0]) picture = (await readProjectImage(photo.files[0])).data;
    if (!await save({ about: { intro: intro.value.trim(), availability: availability.value.trim(), photo: picture, crop: aboutCropper.get() } })) return;
    fillAboutForm();
    showToast('About me saved');
  } catch (error) {
    showToast(error.message);
  }
});

loadContent().then(() => {
  resetForm();
  renderEditorList();
  renderCategoryList();
  renderExperienceEditorList();
  admin.inert = false;
}).catch(() => showToast('Start the editor with: node admin/server.mjs'));