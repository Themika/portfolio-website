import { experience } from './data.js';

const timeline = document.querySelector('[data-experience]');

function experienceTemplate(entry) {
  return `
    <article class="timeline-item">
      <div class="timeline-date">${entry.date}</div>
      <div><h3>${entry.title} <span>@ ${entry.company}</span></h3><p>${entry.description}</p><div class="tag-list">${entry.tags.map(tag => `<span>${tag}</span>`).join('')}</div></div>
    </article>`;
}

export function renderExperience() {
  timeline.innerHTML = experience.map(experienceTemplate).join('');
}

renderExperience();