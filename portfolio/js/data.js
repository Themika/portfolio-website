// Content lives in project-catalog.js and experience-catalog.js.
// Edit it with the local editor: node admin/server.mjs
import { projectCatalog, categoryCatalog } from './project-catalog.js';
import { experienceCatalog } from './experience-catalog.js';
import { createProject, createExperience } from './defaults.js';

export const projects = projectCatalog.map(createProject);
export const categories = categoryCatalog;
export const experience = experienceCatalog.map(createExperience);
