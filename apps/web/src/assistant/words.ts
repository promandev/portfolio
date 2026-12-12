// Lower case, without accents or punctuation. Dots, hashes and hyphens stay where they belong to a
// name, as in ".net", "c#" or "in-day".
export const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}.#+-]+/gu, ' ')
    .replace(/\.(?![\p{L}\p{N}])/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const list = (words: string) => new Set(words.split(' '));

// Words that say nothing about what is being asked, in either language.
export const fillers = list(
  'a al algo como con conoces cual cuales cuanta cuanto cuantos de del dime donde el en es ha has ' +
    'haces he hay la las lo los me mi muestra o para por que quien sabe sabes se sobre su sus te ' +
    'tiene tienes trabajado trabajas tu tus un una usado usas ver y ya about an and any are can ' +
    'did do does ever for from has have how i in is it know many me much my of on or show tell ' +
    'the there to used what where which with work worked you your',
);

export const topics = [
  ['contact', list('contact contacto contactar contratar correo email hire mail phone telefono')],
  ['availability', list('availability available disponibilidad disponible libre')],
  ['education', list('degree education estudios formacion studies titulacion')],
  ['languages', list('english espanol idiomas ingles languages spanish')],
  [
    'experience',
    list(
      'anos career companies curriculum cv empleos empresas experience experiencia jobs resume ' +
        'trabajos trayectoria years',
    ),
  ],
  [
    'stack',
    list('arsenal herramientas skills stack tecnologia tecnologias technologies technology tools'),
  ],
  ['projects', list('project projects proyecto proyectos sectores sectors')],
  ['help', list('ayuda commands comandos help')],
] as const;
