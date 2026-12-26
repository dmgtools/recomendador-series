import { getTmdbGenreName } from './platforms';
import type { CatalogItem, Language } from '../types';

interface BilingualDemoItem extends CatalogItem {
  titleEn: string;
  overviewEn: string;
}

/**
 * Catálogo de demostración local (20 títulos: 10 películas y 10 series) sin peticiones a red,
 * para probar la interfaz con hasta 20 resultados antes de introducir una clave de TMDB.
 */
const BILINGUAL_DEMO_CATALOG: BilingualDemoItem[] = [
  {
    id: 'demo-movie-arrival',
    mediaType: 'movie',
    title: 'La llegada',
    titleEn: 'Arrival',
    year: 2016,
    platforms: ['prime', 'netflix'],
    runtimeMinutes: 116,
    runtimeLabel: '116 min',
    genres: ['Ciencia ficción', 'Drama', 'Misterio'],
    genreIds: [878, 18, 9648],
    voteAverage: 7.9,
    voteCount: 17800,
    overview:
      'Cuando naves alienígenas descienden en doce puntos del planeta, una lingüista lidera el intento de descifrar su idioma antes de que estalle un conflicto global.',
    overviewEn:
      'When mysterious spacecraft touch down across twelve global sites, a linguist leads the effort to decode their language before global conflict erupts.',
    source: 'demo',
  },
  {
    id: 'demo-movie-stalker',
    mediaType: 'movie',
    title: 'Stalker',
    titleEn: 'Stalker',
    year: 1979,
    platforms: ['filmin'],
    runtimeMinutes: 162,
    runtimeLabel: '162 min',
    genres: ['Ciencia ficción', 'Drama'],
    genreIds: [878, 18],
    voteAverage: 8.1,
    voteCount: 2200,
    overview:
      'Un guía conduce a un escritor y a un profesor por la Zona, un territorio restringido donde supuestamente existe una habitación que cumple el deseo más íntimo.',
    overviewEn:
      'A guide leads a writer and a professor through the Zone, a restricted area rumored to hold a room that grants one’s innermost desire.',
    source: 'demo',
  },
  {
    id: 'demo-tv-chernobyl',
    mediaType: 'tv',
    title: 'Chernobyl',
    titleEn: 'Chernobyl',
    year: 2019,
    platforms: ['max'],
    runtimeMinutes: 60,
    runtimeLabel: '1 temp. · ~60 min/ep.',
    seasonsCount: 1,
    genres: ['Drama', 'Historia', 'Suspense'],
    genreIds: [18, 36, 53],
    voteAverage: 8.7,
    voteCount: 6400,
    overview:
      'Reconstrucción de la catástrofe nuclear de 1986 y del esfuerzo científico y humano por contener sus consecuencias frente al hermetismo político.',
    overviewEn:
      'Dramatization of the 1986 nuclear disaster and the scientific and human effort to contain its fallout amid political secrecy.',
    source: 'demo',
  },
  {
    id: 'demo-tv-the-bear',
    mediaType: 'tv',
    title: 'Slow Horses',
    titleEn: 'Slow Horses',
    year: 2022,
    platforms: ['skyshowtime'],
    runtimeMinutes: 42,
    runtimeLabel: '4 temp. · ~42 min/ep.',
    seasonsCount: 4,
    genres: ['Suspense', 'Crimen', 'Drama'],
    genreIds: [53, 80, 18],
    voteAverage: 8.0,
    voteCount: 1100,
    overview:
      'Un equipo de agentes relegados a la oficina más gris del espionaje británico acaba investigando conspiraciones que nadie más quiere ver.',
    overviewEn:
      'A team of sidelined British intelligence agents stuck in a dead-end department ends up untangling conspiracies nobody else wants to face.',
    source: 'demo',
  },
  {
    id: 'demo-tv-fargo',
    mediaType: 'tv',
    title: 'Fargo',
    titleEn: 'Fargo',
    year: 2014,
    platforms: ['prime'],
    runtimeMinutes: 52,
    runtimeLabel: '5 temp. · ~52 min/ep.',
    seasonsCount: 5,
    genres: ['Crimen', 'Drama', 'Suspense'],
    genreIds: [80, 18, 53],
    voteAverage: 8.3,
    voteCount: 2900,
    overview:
      'Antología de crimen con humor negro ambientada en el frío medio oeste estadounidense, donde decisiones torpes desencadenan cadenas de violencia.',
    overviewEn:
      'Dark-humored crime anthology set in the frozen American Midwest, where clumsy decisions spiral into chains of violence.',
    source: 'demo',
  },
  {
    id: 'demo-movie-exmachina',
    mediaType: 'movie',
    title: 'Ex Machina',
    titleEn: 'Ex Machina',
    year: 2014,
    platforms: ['netflix', 'skyshowtime'],
    runtimeMinutes: 108,
    runtimeLabel: '108 min',
    genres: ['Ciencia ficción', 'Suspense'],
    genreIds: [878, 53],
    voteAverage: 7.6,
    voteCount: 13200,
    overview:
      'Un programador es invitado a una finca aislada para someter a una prueba de Turing a una inteligencia artificial con cuerpo humanoide.',
    overviewEn:
      'A programmer is invited to a secluded estate to run a Turing test on a humanoid artificial intelligence.',
    source: 'demo',
  },
  {
    id: 'demo-movie-anatomy',
    mediaType: 'movie',
    title: 'Anatomía de una caída',
    titleEn: 'Anatomy of a Fall',
    year: 2023,
    platforms: ['filmin'],
    runtimeMinutes: 151,
    runtimeLabel: '151 min',
    genres: ['Drama', 'Suspense', 'Crimen'],
    genreIds: [18, 53, 80],
    voteAverage: 7.7,
    voteCount: 2700,
    overview:
      'Tras la muerte de un hombre junto a un chalé aislado en los Alpes, el juicio contra su esposa disecciona cada grieta de la verdad.',
    overviewEn:
      'After a man dies outside an isolated Alpine chalet, the trial against his wife dissects every fracture in their shared truth.',
    source: 'demo',
  },
  {
    id: 'demo-tv-silicon',
    mediaType: 'tv',
    title: 'Silicon Valley',
    titleEn: 'Silicon Valley',
    year: 2014,
    platforms: ['max'],
    runtimeMinutes: 28,
    runtimeLabel: '6 temp. · ~28 min/ep.',
    seasonsCount: 6,
    genres: ['Comedia'],
    genreIds: [35],
    voteAverage: 8.1,
    voteCount: 1950,
    overview:
      'Sátira afilada sobre un grupo de ingenieros que crea un algoritmo revolucionario y choca de frente con la cultura del capital riesgo.',
    overviewEn:
      'Sharp satire about a group of engineers who build a breakthrough algorithm and collide head-on with venture capital culture.',
    source: 'demo',
  },
  {
    id: 'demo-tv-fleabag',
    mediaType: 'tv',
    title: 'Fleabag',
    titleEn: 'Fleabag',
    year: 2016,
    platforms: ['prime'],
    runtimeMinutes: 26,
    runtimeLabel: '2 temp. · ~26 min/ep.',
    seasonsCount: 2,
    genres: ['Comedia', 'Drama'],
    genreIds: [35, 18],
    voteAverage: 8.3,
    voteCount: 1650,
    overview:
      'Comedia británica ácida y vertiginosa que rompe la cuarta pared para exponer las contradicciones de su protagonista en episodios breves.',
    overviewEn:
      'Razor-sharp British comedy breaking the fourth wall to expose its protagonist’s contradictions in brisk episodes.',
    source: 'demo',
  },
  {
    id: 'demo-movie-memories',
    mediaType: 'movie',
    title: 'Memories of Murder',
    titleEn: 'Memories of Murder',
    year: 2003,
    platforms: ['filmin'],
    runtimeMinutes: 131,
    runtimeLabel: '131 min',
    genres: ['Crimen', 'Drama', 'Suspense'],
    genreIds: [80, 18, 53],
    voteAverage: 8.1,
    voteCount: 3900,
    overview:
      'En la Corea rural de 1986, dos detectives locales y un investigador llegado de Seúl intentan atrapar al primer asesino en serie del país.',
    overviewEn:
      'In 1986 rural Korea, two local detectives and a Seoul investigator struggle to catch the country’s first serial killer.',
    source: 'demo',
  },
  {
    id: 'demo-tv-dark',
    mediaType: 'tv',
    title: 'Dark',
    titleEn: 'Dark',
    year: 2017,
    platforms: ['netflix'],
    runtimeMinutes: 53,
    runtimeLabel: '3 temp. · ~53 min/ep.',
    seasonsCount: 3,
    genres: ['Ciencia ficción y fantasía', 'Misterio', 'Drama'],
    genreIds: [10765, 9648, 18],
    voteAverage: 8.4,
    voteCount: 6800,
    overview:
      'La desaparición de dos niños en un pueblo alemán saca a la luz una trama intergeneracional ligada a anomalías temporales.',
    overviewEn:
      'The disappearance of two children in a German town uncovers an intergenerational web tied to time anomalies.',
    source: 'demo',
  },
  {
    id: 'demo-movie-nightcrawler',
    mediaType: 'movie',
    title: 'Nightcrawler',
    titleEn: 'Nightcrawler',
    year: 2014,
    platforms: ['netflix', 'filmin'],
    runtimeMinutes: 117,
    runtimeLabel: '117 min',
    genres: ['Crimen', 'Drama', 'Suspense'],
    genreIds: [80, 18, 53],
    voteAverage: 7.7,
    voteCount: 10900,
    overview:
      'Un hombre obsesivo descubre el negocio nocturno de grabar sucesos en Los Ángeles y empieza a cruzar cada límite ético por la exclusiva.',
    overviewEn:
      'An obsessive drifter discovers the nocturnal business of filming Los Angeles crime scenes and crosses every ethical line for the scoop.',
    source: 'demo',
  },
  {
    id: 'demo-movie-prisoners',
    mediaType: 'movie',
    title: 'Prisioneros',
    titleEn: 'Prisoners',
    year: 2013,
    platforms: ['max', 'prime'],
    runtimeMinutes: 153,
    runtimeLabel: '153 min',
    genres: ['Suspense', 'Crimen', 'Drama'],
    genreIds: [53, 80, 18],
    voteAverage: 8.1,
    voteCount: 11700,
    overview:
      'Cuando dos niñas desaparecen en una localidad lluviosa de Pensilvania, un detective metódico y un padre desesperado siguen pistas opuestas.',
    overviewEn:
      'When two young girls vanish in a rainy Pennsylvania town, a methodical detective and a desperate father pursue conflicting leads.',
    source: 'demo',
  },
  {
    id: 'demo-movie-zodiac',
    mediaType: 'movie',
    title: 'Zodiac',
    titleEn: 'Zodiac',
    year: 2007,
    platforms: ['netflix', 'skyshowtime'],
    runtimeMinutes: 157,
    runtimeLabel: '157 min',
    genres: ['Crimen', 'Misterio', 'Suspense'],
    genreIds: [80, 9648, 53],
    voteAverage: 7.5,
    voteCount: 10300,
    overview:
      'Periodistas, detectives y un dibujante quedan atrapados durante años en la investigación obsesiva de un asesino que envía cartas cifradas.',
    overviewEn:
      'Journalists, detectives, and a cartoonist become consumed over decades by the hunt for a killer taunting San Francisco with ciphers.',
    source: 'demo',
  },
  {
    id: 'demo-movie-children-of-men',
    mediaType: 'movie',
    title: 'Hijos de los hombres',
    titleEn: 'Children of Men',
    year: 2006,
    platforms: ['skyshowtime', 'filmin'],
    runtimeMinutes: 109,
    runtimeLabel: '109 min',
    genres: ['Ciencia ficción', 'Suspense', 'Drama'],
    genreIds: [878, 53, 18],
    voteAverage: 7.6,
    voteCount: 7200,
    overview:
      'En una Gran Bretaña distópica marcada por décadas de infertilidad humana, un burócrata desencantado escolta a la única mujer embarazada.',
    overviewEn:
      'In a dystopian Britain after decades of global infertility, a disillusioned bureaucrat helps escort the world’s only pregnant woman.',
    source: 'demo',
  },
  {
    id: 'demo-movie-sicario',
    mediaType: 'movie',
    title: 'Sicario',
    titleEn: 'Sicario',
    year: 2015,
    platforms: ['prime', 'netflix'],
    runtimeMinutes: 121,
    runtimeLabel: '121 min',
    genres: ['Acción', 'Crimen', 'Suspense'],
    genreIds: [28, 80, 53],
    voteAverage: 7.4,
    voteCount: 8900,
    overview:
      'Una agente idealista del FBI es reclutada por un grupo táctico de élite en la frontera entre Estados Unidos y México donde las reglas se difuminan.',
    overviewEn:
      'An idealistic FBI agent is enlisted by an elite task force along the US-Mexico border where legal boundaries quickly dissolve.',
    source: 'demo',
  },
  {
    id: 'demo-tv-true-detective',
    mediaType: 'tv',
    title: 'True Detective',
    titleEn: 'True Detective',
    year: 2014,
    platforms: ['max'],
    runtimeMinutes: 58,
    runtimeLabel: '4 temp. · ~58 min/ep.',
    seasonsCount: 4,
    genres: ['Crimen', 'Drama', 'Misterio'],
    genreIds: [80, 18, 9648],
    voteAverage: 8.3,
    voteCount: 3400,
    overview:
      'Antología policiaca de atmósfera densa donde investigaciones complejas dejan huella permanente en los detectives que las lideran.',
    overviewEn:
      'Atmospheric police anthology where dark investigations leave lasting scars on the detectives pursuing them.',
    source: 'demo',
  },
  {
    id: 'demo-tv-expanse',
    mediaType: 'tv',
    title: 'The Expanse',
    titleEn: 'The Expanse',
    year: 2015,
    platforms: ['prime'],
    runtimeMinutes: 46,
    runtimeLabel: '6 temp. · ~46 min/ep.',
    seasonsCount: 6,
    genres: ['Ciencia ficción y fantasía', 'Drama', 'Misterio'],
    genreIds: [10765, 18, 9648],
    voteAverage: 8.1,
    voteCount: 2600,
    overview:
      'Con la humanidad colonizando el sistema solar, una desaparición enlaza una conspiración política entre la Tierra, Marte y el Cinturón.',
    overviewEn:
      'With humanity settled across the solar system, a missing-person case links a high-stakes conspiracy between Earth, Mars, and the Belt.',
    source: 'demo',
  },
  {
    id: 'demo-tv-mindhunter',
    mediaType: 'tv',
    title: 'Mindhunter',
    titleEn: 'Mindhunter',
    year: 2017,
    platforms: ['netflix'],
    runtimeMinutes: 54,
    runtimeLabel: '2 temp. · ~54 min/ep.',
    seasonsCount: 2,
    genres: ['Crimen', 'Drama', 'Suspense'],
    genreIds: [80, 18, 53],
    voteAverage: 8.1,
    voteCount: 2500,
    overview:
      'A finales de los setenta, dos agentes del FBI y una psicóloga entrevistan a asesinos encarcelados para fundar la ciencia de perfiles criminales.',
    overviewEn:
      'In the late 1970s, two FBI agents and a psychologist interview imprisoned killers to pioneer criminal profiling.',
    source: 'demo',
  },
  {
    id: 'demo-tv-barry',
    mediaType: 'tv',
    title: 'Barry',
    titleEn: 'Barry',
    year: 2018,
    platforms: ['max'],
    runtimeMinutes: 32,
    runtimeLabel: '4 temp. · ~32 min/ep.',
    seasonsCount: 4,
    genres: ['Comedia', 'Crimen', 'Drama'],
    genreIds: [35, 80, 18],
    voteAverage: 8.0,
    voteCount: 1500,
    overview:
      'Un sicario desmotivado viaja a Los Ángeles para un encargo y termina fascinado por una clase de interpretación que intenta cambiar su vida.',
    overviewEn:
      'A disillusioned hitman travels to Los Angeles for a job and gets unexpectedly drawn into an acting class while trying to leave his past behind.',
    source: 'demo',
  },
];

export const DEMO_CATALOG: CatalogItem[] = BILINGUAL_DEMO_CATALOG.map(
  ({ titleEn: _t, overviewEn: _o, ...item }) => item,
);

export function getDemoCatalog(lang: Language = 'es'): CatalogItem[] {
  if (lang === 'es') return DEMO_CATALOG;

  return BILINGUAL_DEMO_CATALOG.map(({ titleEn, overviewEn, ...item }) => {
    const seasons = item.seasonsCount ?? 1;
    const runtimeLabel =
      item.mediaType === 'tv'
        ? `${seasons} ${seasons === 1 ? 'season' : 'seasons'} · ~${item.runtimeMinutes} min/ep.`
        : `${item.runtimeMinutes} min`;
    const genres = item.genreIds
      .map((gid) => getTmdbGenreName(gid, 'en'))
      .filter((name): name is string => Boolean(name));

    return {
      ...item,
      title: titleEn,
      overview: overviewEn,
      runtimeLabel,
      genres: genres.length > 0 ? genres : item.genres,
    };
  });
}
