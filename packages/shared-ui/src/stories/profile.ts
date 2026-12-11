import profile from '../../../../perfil-publico.json';

const required = <Value>(value: Value | undefined): Value => {
  if (value === undefined) throw new Error('Missing entry in perfil-publico.json');
  return value;
};

const [role = '', stack = ''] = profile.headlineVariants_es.default.split(' | ');

export const identity = {
  name: profile.meta.name,
  location: profile.meta.location_es,
  role,
  stack,
  summary: `${required(profile.summaryVariants_es.default.split('. ')[0])}.`,
};

const colliers = required(
  profile.experience.flatMap((employer) => employer.projects).find(({ id }) => id === 'colliers'),
);

export const sector = {
  client: colliers.client,
  role: colliers.role,
  years: colliers.years,
  technology: 'Mapbox GL',
  brief: required(colliers.bullets[0]).text_es.replaceAll('**', ''),
};

const hiberus = required(profile.experience.find(({ id }) => id === 'hiberus'));

export const employer = {
  company: hiberus.company,
  jobTitle: hiberus.role,
  location: required(hiberus.location_es),
  period: hiberus.dates,
};

const maps = required(profile.skillGroups.find(({ id }) => id === 'maps'));

export const skillGroup = { title: maps.label_es, items: maps.items };
