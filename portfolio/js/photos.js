import { photoCatalog } from './photo-catalog.js';

// The section and its nav links stay hidden until there is at least one photo.
if (photoCatalog.length) {
  document.querySelector('[data-photo-section]').hidden = false;
  document.querySelectorAll('[data-photo-link]').forEach(link => { link.hidden = false; });
  document.querySelector('[data-photos]').append(...photoCatalog.map(photo => {
    const figure = document.createElement('figure');
    const image = Object.assign(document.createElement('img'), { src: photo.image, alt: photo.caption || 'Photo', loading: 'lazy' });
    figure.append(image);
    if (photo.caption) figure.append(Object.assign(document.createElement('figcaption'), { textContent: photo.caption }));
    return figure;
  }));
}