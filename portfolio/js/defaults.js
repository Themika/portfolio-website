export const createProject = (details) => ({
  type: 'mechanical-design',
  categories: ['mechanical-design'],
  label: 'Project',
  description: 'Add a short description of this project.',
  year: '',
  image: '',
  imageName: '',
  imageAlt: `${details.title} project preview`,
  accent: 'atlas',
  tags: [],
  resources: [],
  pdf: null,
  link: '#contact',
  ...details,
  categories: details.categories || [details.type || 'mechanical-design']
});

export const createExperience = (details) => ({
  date: '2024 - now',
  title: 'Role title',
  company: 'Company name',
  description: 'Describe the work and its impact.',
  tags: [],
  ...details
});

