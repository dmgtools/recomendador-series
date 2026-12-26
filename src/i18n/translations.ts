import type {
  EnergyLevel,
  Language,
  MediaFilter,
  RecommendationSlot,
  SelectionMode,
  TimeBudget,
} from '../types';

export interface Translations {
  documentTitle: string;
  skipToContent: string;
  brandSubtitleTmdb: string;
  brandSubtitleDemo: string;
  navAriaLabel: string;
  nav: {
    today: string;
    library: string;
    profile: string;
    settings: string;
  };
  themeToggleToLight: string;
  themeToggleToDark: string;
  languageSwitchLabel: string;
  searchBar: {
    regionLabel: string;
    ctaIdle: string;
    ctaRelaunch: string;
    ctaSearching: string;
    statusIdle: string;
    statusSearching: (sourceLabel: string, mediaLabel: string, count: number) => string;
    statusSuccess: (
      found: number,
      candidateCount: number,
      sourceLabel: string,
      mediaLabel: string,
      time: string,
    ) => string;
    statusEmpty: (sourceLabel: string, mediaLabel: string, time: string) => string;
    statusError: (time: string) => string;
    inProgressBannerTitle: string;
    inProgressBannerDetail: (sourceLabel: string, mediaLabel: string, count: number) => string;
  };
  sources: {
    tmdb: string;
    demo: string;
    watchlist: string;
  };
  mediaFilterLabels: Record<MediaFilter, string>;
  today: {
    heading: string;
    subtitleWithResults: (shown: number, candidateCount: number) => string;
    subtitleEmpty: string;
    connectTmdbCta: string;
    errorHeading: string;
    errorFallback: string;
    emptyTitle: string;
    emptyBody: string;
  };
  toast: {
    addedWatching: (title: string) => string;
    openedAndWatching: (title: string, platform: string) => string;
    markedWatched: (title: string) => string;
    restoredWatched: (title: string) => string;
    rated: (title: string, rating: number) => string;
    ratedAndAddedRef: (title: string, rating: number, mediaType: 'movie' | 'tv') => string;
    markedFavorite: (title: string, mediaType: 'movie' | 'tv') => string;
    hated: (title: string) => string;
    undidHate: (title: string) => string;
    dismissed: (title: string) => string;
    restored: (title: string) => string;
    finished: (title: string) => string;
    undo: string;
    close: string;
  };
  selector: {
    ariaLabel: string;
    heading: string;
    subtitle: (count: number) => string;
    mediaLegend: string;
    countLegend: string;
    countOption: (n: number) => string;
    timeLegend: string;
    energyLegend: string;
    modeLegend: string;
    moodLabel: string;
    moodPlaceholder: string;
    submitLoading: string;
    submitWithResults: (count: number) => string;
    submitFirst: (count: number) => string;
    autoReloadLabel: string;
    autoReloadHint: string;
    autoReloadOn: string;
    autoReloadOff: string;
    timeOptions: Record<TimeBudget, { label: string; hint: string }>;
    energyOptions: Record<EnergyLevel, { label: string; hint: string }>;
    modeOptions: Record<SelectionMode, { label: string; hint: string }>;
  };
  card: {
    movie: string;
    series: string;
    watchNow: string;
    watchNowTitle: (platform: string) => string;
    markWatched: string;
    markWatchedTitle: string;
    dismiss: string;
    dismissTitle: string;
    hateIt: string;
    hateItTitle: string;
    ratingLabel: string;
    ratingAria: (title: string) => string;
    ratingValueText: (rating: number) => string;
    unrated: string;
    favoriteBtn: string;
    favoriteActive: string;
    favoriteTitle: (mediaType: 'movie' | 'tv') => string;
    posterAlt: (title: string) => string;
    catalogFallback: string;
  };
  slots: Record<Exclude<RecommendationSlot, 'extra'>, string> & {
    resumeWildcard: string;
    extra: (index: number) => string;
  };
  library: {
    heading: string;
    subtitle: string;
    addFormTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    searchTmdbAria: string;
    formatLabel: string;
    platformLabel: string;
    progressLabel: string;
    tmdbResultsHint: string;
    runtimeLabel: string;
    addButton: string;
    emptyWatching: string;
    bumpEpisode: string;
    finished: string;
    remove: string;
    removeWatchingAria: (title: string) => string;
    savedHeading: (count: number) => string;
    emptySaved: string;
    removeSavedAria: (title: string) => string;
    watchedHeading: (count: number) => string;
    emptyWatched: string;
    dismissedHeading: (count: number) => string;
    emptyDismissed: string;
    restore: string;
    defaultProgressTv: string;
    defaultProgressMovie: string;
    startedMovie: string;
  };
  profile: {
    heading: string;
    subtitle: string;
    importAria: string;
    importBtn: string;
    exportBtn: string;
    savedFeedback: string;
    exportedFeedback: string;
    importedFeedback: string;
    invalidJsonFeedback: string;
    resetFeedback: string;
    platformsLegend: string;
    excludeRentBuy: string;
    genresLabel: string;
    moviesLabel: string;
    seriesLabel: string;
    valuesLabel: string;
    redLinesLabel: string;
    resetBtn: string;
    saveBtn: string;
  };
  settings: {
    heading: string;
    subtitleBeforeCode: string;
    subtitleAfterCode: string;
    localBannerTitle: string;
    localBannerBody: string;
    tmdbLabel: string;
    tmdbLink: string;
    tmdbPlaceholder: string;
    tmdbHint: string;
    testBtn: string;
    testingBtn: string;
    clearBtn: string;
    saveBtn: string;
    savedStatus: string;
    clearedStatus: string;
    enterTokenFirst: string;
    tmdbVerified: string;
    tmdbRejected: string;
    tmdbConnectError: string;
  };
  recommender: {
    watchlistOverviewFallback: string;
    watchlistFewNotice: string;
    tmdbEmptyNotice: string;
    demoNotice: string;
    noCandidatesNotice: string;
    tmdbErrorFallback: string;
    reasonWatchlist: (progress: string) => string;
    reasonFilmin: (genres: string, rating: string) => string;
    reasonUnwind: (genres: string, platform: string, runtime: string) => string;
    reasonDense: (genres: string, platform: string, rating: string) => string;
    reasonDefault: (genres: string, platform: string, runtime: string) => string;
    yourCatalog: string;
    yourProfile: string;
    andConnector: string;
  };
  tmdb: {
    invalidToken401: string;
    httpError: (status: number) => string;
    noPlatformActive: string;
    untitled: string;
    seasonShort: (seasons: number, mins: number) => string;
  };
  footer: {
    left: string;
    right: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  es: {
    documentTitle: 'Cartelera — Qué ver hoy',
    skipToContent: 'Saltar al contenido principal',
    brandSubtitleTmdb: 'TMDB ES · Motor local',
    brandSubtitleDemo: 'Catálogo base local',
    navAriaLabel: 'Navegación principal',
    nav: {
      today: 'Hoy',
      library: 'En curso',
      profile: 'Mi perfil',
      settings: 'Ajustes',
    },
    themeToggleToLight: 'Cambiar a modo claro',
    themeToggleToDark: 'Cambiar a modo oscuro',
    languageSwitchLabel: 'Idioma de la interfaz',
    searchBar: {
      regionLabel: 'Barra de búsqueda rápida y estado',
      ctaIdle: 'Buscar ahora',
      ctaRelaunch: 'Relanzar búsqueda',
      ctaSearching: 'Relanzar',
      statusIdle: 'Sin búsquedas lanzadas aún.',
      statusSearching: (sourceLabel, mediaLabel, count) =>
        `Buscando en ${sourceLabel} (${mediaLabel} · hasta ${count})…`,
      statusSuccess: (found, candidateCount, sourceLabel, mediaLabel, time) =>
        `Última búsqueda (${time}): ${found} ${found === 1 ? 'resultado' : 'resultados'} de ${candidateCount} candidatos · ${sourceLabel} · ${mediaLabel}`,
      statusEmpty: (sourceLabel, mediaLabel, time) =>
        `Última búsqueda (${time}): 0 resultados · ${sourceLabel} · ${mediaLabel}`,
      statusError: (time) => `Última búsqueda (${time}): error al consultar el catálogo`,
      inProgressBannerTitle: 'Realizando búsqueda…',
      inProgressBannerDetail: (sourceLabel, mediaLabel, count) =>
        `Consultando ${sourceLabel} (${mediaLabel}, hasta ${count} resultados) con tus filtros activos.`,
    },
    sources: {
      tmdb: 'TMDB ES',
      demo: 'Catálogo base',
      watchlist: 'En curso',
    },
    mediaFilterLabels: {
      all: 'Pelis + Series',
      movie: 'Pelis',
      tv: 'Series',
    },
    today: {
      heading: 'Tu cartelera de hoy',
      subtitleWithResults: (shown, candidateCount) =>
        `${shown} ${shown === 1 ? 'propuesta filtrada' : 'propuestas filtradas'} sobre ${candidateCount} candidatos en tus plataformas.`,
      subtitleEmpty: 'Ajusta el selector para recibir propuestas sin ruido.',
      connectTmdbCta: 'Conectar catálogo real (TMDB)',
      errorHeading: 'No se pudo completar la consulta',
      errorFallback: 'No se pudieron obtener recomendaciones en este momento.',
      emptyTitle: 'No quedan títulos que encajen con estos filtros',
      emptyBody:
        'Prueba a ampliar el tipo de contenido a «Pelis + Series», cambiar la duración a «Sin límite», activar más plataformas en tu perfil o restaurar algún título desde «En curso».',
    },
    toast: {
      addedWatching: (title) => `«${title}» añadida a tu lista En curso.`,
      openedAndWatching: (title, platform) =>
        `«${title}» abierta en ${platform} y añadida a En curso.`,
      markedWatched: (title) => `«${title}» marcada como ya vista.`,
      restoredWatched: (title) => `«${title}» quitada de Ya vistas.`,
      rated: (title, rating) => `«${title}» valorada con ${rating.toString().replace('.', ',')} ★.`,
      ratedAndAddedRef: (title, rating, mediaType) =>
        `«${title}» valorada con ${rating.toString().replace('.', ',')} ★ y guardada en ${
          mediaType === 'movie' ? 'Películas de referencia' : 'Series de referencia'
        }.`,
      markedFavorite: (title, mediaType) =>
        `«${title}» marcada como ¡Favorita! (5 ★) y guardada en ${
          mediaType === 'movie' ? 'Películas de referencia' : 'Series de referencia'
        }.`,
      hated: (title) =>
        `«${title}» marcada con 0 ★ y añadida a tus Líneas rojas a evitar.`,
      undidHate: (title) => `«${title}» retirada de Líneas rojas y restaurada.`,
      dismissed: (title) => `«${title}» marcada como «No me interesa» (no volverá a salir).`,
      restored: (title) => `«${title}» restaurada al catálogo.`,
      finished: (title) => `«${title}» marcada como terminada.`,
      undo: 'Deshacer',
      close: 'Cerrar',
    },
    selector: {
      ariaLabel: 'Selector Cero Pensar',
      heading: '¿Qué te apetece hoy?',
      subtitle: (count) =>
        `Ajusta tus filtros y recibe hasta ${count} opciones en tus plataformas de España.`,
      mediaLegend: 'Tipo de contenido',
      countLegend: 'Número de resultados',
      countOption: (n) => `${n}`,
      timeLegend: 'Tiempo disponible',
      energyLegend: 'Energía',
      modeLegend: 'Modo',
      moodLabel: 'Matiz opcional para hoy',
      moodPlaceholder: 'Ej. ciencia ficción espacial o thriller británico',
      submitLoading: 'Buscando…',
      submitWithResults: (count) => `Buscar ${count} opciones`,
      submitFirst: (count) => `Elegir ${count} opciones`,
      autoReloadLabel: 'Recarga automática de resultados',
      autoReloadHint: 'Actualiza el listado al cambiar cualquier filtro.',
      autoReloadOn: 'ON',
      autoReloadOff: 'OFF',
      timeOptions: {
        short: { label: 'Menos de 45 min', hint: 'Un episodio' },
        medium: { label: '90 a 120 min', hint: 'Película o 2 ep.' },
        any: { label: 'Sin límite', hint: 'Cualquier duración' },
      },
      energyOptions: {
        unwind: { label: 'Desconectar', hint: 'Ágil o comedia inteligente' },
        hooked: { label: 'Engancharme', hint: 'Tensión, thriller o crimen' },
        dense: { label: 'Cine denso', hint: 'Atmósfera, autoría o Filmin' },
      },
      modeOptions: {
        new: { label: 'Algo nuevo', hint: 'Catálogo sin ver' },
        resume: { label: 'Retomar a medias', hint: 'Tu lista en curso' },
        surprise: { label: 'Sorpréndeme', hint: 'Joyas menos obvias' },
      },
    },
    card: {
      movie: 'Película',
      series: 'Serie',
      watchNow: 'Ver ahora',
      watchNowTitle: (platform) =>
        `Abre ${platform} en una pestaña nueva y añade el título a «En curso»`,
      markWatched: 'Ya vista',
      markWatchedTitle: 'Marca este título como ya visto para que no vuelva a recomendarse',
      dismiss: 'No me interesa',
      dismissTitle: 'Oculta este título permanentemente porque no encaja contigo',
      hateIt: '¡La odio!',
      hateItTitle: 'Asigna 0 estrellas y añade este título a tus Líneas rojas a evitar',
      ratingLabel: 'Tu valoración',
      ratingAria: (title) => `Valoración en estrellas para ${title}`,
      ratingValueText: (rating) => `${rating.toString().replace('.', ',')} de 5 estrellas`,
      unrated: 'Sin valorar',
      favoriteBtn: '¡Favorita!',
      favoriteActive: '¡Favorita! (5 ★)',
      favoriteTitle: (mediaType) =>
        `Asigna 5 estrellas y añade a ${
          mediaType === 'movie' ? 'Películas de referencia' : 'Series de referencia'
        }`,
      posterAlt: (title) => `Cartel de ${title}`,
      catalogFallback: 'Catálogo ES',
    },
    slots: {
      primary: 'Elección directa para hoy',
      alternative: 'Alternativa o joya menos obvia',
      wildcard: 'Comodín',
      resumeWildcard: 'Para retomar hoy',
      extra: (index) => `Opción #${index}`,
    },
    library: {
      heading: 'En curso y biblioteca local',
      subtitle:
        'Lo que añadas aquí alimenta el modo «Retomar a medias». Todo se guarda en tu navegador.',
      addFormTitle: 'Añadir serie o película a medias',
      titleLabel: 'Título',
      titlePlaceholder: 'Ej. Severance',
      searchTmdbAria: 'Buscar título en TMDB',
      formatLabel: 'Formato',
      platformLabel: 'Plataforma',
      progressLabel: 'Progreso (ej. T2 · Ep 4)',
      tmdbResultsHint: 'Resultados de TMDB (elige uno para rellenar datos):',
      runtimeLabel: 'Duración aprox. (min):',
      addButton: 'Añadir a En curso',
      emptyWatching:
        'Todavía no tienes series ni películas en curso. Cuando pulses «Ver ahora» en una recomendación o añadas un título arriba, aparecerá aquí.',
      bumpEpisode: '+1 episodio',
      finished: 'Terminada',
      remove: 'Quitar',
      removeWatchingAria: (title) => `Quitar ${title} de En curso`,
      savedHeading: (count) => `Guardadas para luego (${count})`,
      emptySaved: 'No hay títulos guardados para más tarde.',
      removeSavedAria: (title) => `Eliminar ${title} de guardadas`,
      watchedHeading: (count) => `Ya vistas (${count})`,
      emptyWatched:
        'Todavía no has marcado ningún título como ya visto. Los títulos vistos no volverán a sugerirse.',
      dismissedHeading: (count) => `No me interesa (${count})`,
      emptyDismissed:
        'Ningún título marcado todavía. Lo que marques como «No me interesa» no volverá a sugerirse.',
      restore: 'Restaurar',
      defaultProgressTv: 'T1 · Ep 1',
      defaultProgressMovie: 'A medias',
      startedMovie: 'Empezada',
    },
    profile: {
      heading: 'Mi perfil de gustos',
      subtitle:
        'Solo se guarda en tu navegador. Puedes importar tu archivo JSON privado o editarlo aquí.',
      importAria: 'Importar archivo JSON de perfil',
      importBtn: 'Importar JSON',
      exportBtn: 'Exportar JSON',
      savedFeedback: 'Perfil guardado en este navegador.',
      exportedFeedback: 'Perfil exportado como perfil_gustos.json.',
      importedFeedback: 'Perfil importado y aplicado solo en este navegador.',
      invalidJsonFeedback: 'El archivo seleccionado no es un JSON de perfil válido.',
      resetFeedback: 'Perfil restablecido a la plantilla genérica.',
      platformsLegend: 'Plataformas activas (catálogo de España)',
      excludeRentBuy: 'Excluir títulos de alquiler o compra adicional (solo tarifa plana incluida)',
      genresLabel: 'Géneros preferidos (uno por línea)',
      moviesLabel: 'Películas de referencia (una por línea)',
      seriesLabel: 'Series de referencia (una por línea)',
      valuesLabel: 'Qué valoras en una obra',
      redLinesLabel: 'Líneas rojas a evitar siempre (una por línea)',
      resetBtn: 'Restablecer plantilla',
      saveBtn: 'Guardar perfil',
    },
    settings: {
      heading: 'Ajustes y claves API',
      subtitleBeforeCode: 'Esta aplicación es 100 % estática. Tu clave de TMDB se guarda únicamente en el navegador (',
      subtitleAfterCode:
        ') y solo viaja directamente a TMDB cuando consultas el catálogo disponible en España.',
      localBannerTitle: 'Selección 100 % local y determinista',
      localBannerBody:
        'La app consulta la disponibilidad real en España en TMDB y aplica tus plataformas, duración, preferencias y líneas rojas con el motor interno local, sin llamadas a servicios de IA externos ni costes por petición.',
      tmdbLabel: 'TMDB (Read Access Token o API Key)',
      tmdbLink: 'Obtener clave gratuita en TMDB',
      tmdbPlaceholder: 'Pega aquí tu API Read Access Token (v4) o API Key (v3)',
      tmdbHint:
        'Imprescindible para consultar disponibilidad real en España (región ES). Sin clave se utiliza el catálogo base local.',
      testBtn: 'Probar conexión',
      testingBtn: 'Probando…',
      clearBtn: 'Borrar clave',
      saveBtn: 'Guardar ajustes',
      savedStatus: 'Clave guardada en localStorage de este navegador.',
      clearedStatus: 'Clave eliminada de este navegador.',
      enterTokenFirst: 'Introduce primero un Read Access Token o una API Key de TMDB.',
      tmdbVerified: 'Conexión con TMDB verificada correctamente.',
      tmdbRejected: 'TMDB rechazó las credenciales. Comprueba el token.',
      tmdbConnectError: 'No se pudo conectar con TMDB.',
    },
    recommender: {
      watchlistOverviewFallback: 'Título de tu lista «En curso» pendiente de retomar.',
      watchlistFewNotice:
        'Mostrando tus títulos en curso. Puedes añadir más en la pestaña «En curso».',
      tmdbEmptyNotice:
        'TMDB no devolvió títulos nuevos con estos filtros exactos; prueba a ampliar el tipo de contenido, la duración o revisar tus descartes.',
      demoNotice:
        'Catálogo base local: añade tu token gratuito de TMDB en Ajustes para consultar la disponibilidad real en España.',
      noCandidatesNotice:
        'No quedan candidatos con los filtros y plataformas activas. Prueba a cambiar los filtros o restaurar descartes.',
      tmdbErrorFallback: 'Error consultando TMDB.',
      reasonWatchlist: (progress) =>
        `Ya la tienes empezada (${progress}) y encaja con el tiempo que tienes hoy.`,
      reasonFilmin: (genres, rating) =>
        `Joya de ${genres} en Filmin con nota media ${rating}, ideal para salir de lo obvio.`,
      reasonUnwind: (genres, platform, runtime) =>
        `Opción ágil de ${genres} en ${platform} (${runtime}) para desconectar sin perder calidad.`,
      reasonDense: (genres, platform, rating) =>
        `Propuesta con peso narrativo (${genres}) disponible en ${platform}, bien valorada (${rating}).`,
      reasonDefault: (genres, platform, runtime) =>
        `Buen encaje de ${genres} en ${platform} (${runtime}) con sólido pulso narrativo.`,
      yourCatalog: 'tu catálogo',
      yourProfile: 'tu perfil',
      andConnector: ' y ',
    },
    tmdb: {
      invalidToken401: 'La clave o token de TMDB no es válido (401). Revísalo en Ajustes.',
      httpError: (status) => `TMDB devolvió error HTTP ${status}.`,
      noPlatformActive:
        'Activa al menos una plataforma con catálogo en TMDB (Netflix, Prime Video, Filmin, SkyShowtime o HBO Max) en tu perfil.',
      untitled: 'Sin título',
      seasonShort: (seasons, mins) => `${seasons} temp. · ~${mins} min/ep.`,
    },
    footer: {
      left: 'Cartelera · dmgtools · Datos de catálogo proporcionados por TMDB (región ES)',
      right: 'Las claves y preferencias permanecen exclusivamente en tu navegador.',
    },
  },
  en: {
    documentTitle: 'Cartelera — What to watch tonight',
    skipToContent: 'Skip to main content',
    brandSubtitleTmdb: 'TMDB ES · Local engine',
    brandSubtitleDemo: 'Built-in local catalog',
    navAriaLabel: 'Main navigation',
    nav: {
      today: 'Today',
      library: 'Watching',
      profile: 'My profile',
      settings: 'Settings',
    },
    themeToggleToLight: 'Switch to light mode',
    themeToggleToDark: 'Switch to dark mode',
    languageSwitchLabel: 'Interface language',
    searchBar: {
      regionLabel: 'Quick search and status bar',
      ctaIdle: 'Search now',
      ctaRelaunch: 'Run search again',
      ctaSearching: 'Restart',
      statusIdle: 'No searches launched yet.',
      statusSearching: (sourceLabel, mediaLabel, count) =>
        `Searching ${sourceLabel} (${mediaLabel} · up to ${count})…`,
      statusSuccess: (found, candidateCount, sourceLabel, mediaLabel, time) =>
        `Last search (${time}): ${found} ${found === 1 ? 'result' : 'results'} from ${candidateCount} candidates · ${sourceLabel} · ${mediaLabel}`,
      statusEmpty: (sourceLabel, mediaLabel, time) =>
        `Last search (${time}): 0 results · ${sourceLabel} · ${mediaLabel}`,
      statusError: (time) => `Last search (${time}): error querying catalog`,
      inProgressBannerTitle: 'Running search…',
      inProgressBannerDetail: (sourceLabel, mediaLabel, count) =>
        `Querying ${sourceLabel} (${mediaLabel}, up to ${count} results) with your active filters.`,
    },
    sources: {
      tmdb: 'TMDB ES',
      demo: 'Base catalog',
      watchlist: 'Watching',
    },
    mediaFilterLabels: {
      all: 'Movies + Series',
      movie: 'Movies',
      tv: 'Series',
    },
    today: {
      heading: 'Your lineup for tonight',
      subtitleWithResults: (shown, candidateCount) =>
        `${shown} ${shown === 1 ? 'pick filtered' : 'picks filtered'} from ${candidateCount} candidates on your platforms.`,
      subtitleEmpty: 'Adjust the selector to get noise-free recommendations.',
      connectTmdbCta: 'Connect real catalog (TMDB)',
      errorHeading: 'Could not complete the search',
      errorFallback: 'Could not fetch recommendations right now.',
      emptyTitle: 'No titles match these filters',
      emptyBody:
        'Try widening content type to “Movies + Series”, setting duration to “No limit”, enabling more platforms in your profile, or restoring dismissed titles in “Watching”.',
    },
    toast: {
      addedWatching: (title) => `“${title}” added to your Watching list.`,
      openedAndWatching: (title, platform) =>
        `“${title}” opened on ${platform} and added to Watching.`,
      markedWatched: (title) => `“${title}” marked as watched.`,
      restoredWatched: (title) => `“${title}” removed from Watched.`,
      rated: (title, rating) => `“${title}” rated ${rating} ★.`,
      ratedAndAddedRef: (title, rating, mediaType) =>
        `“${title}” rated ${rating} ★ and saved to ${
          mediaType === 'movie' ? 'Reference movies' : 'Reference series'
        }.`,
      markedFavorite: (title, mediaType) =>
        `“${title}” marked as Favorite! (5 ★) and saved to ${
          mediaType === 'movie' ? 'Reference movies' : 'Reference series'
        }.`,
      hated: (title) => `“${title}” rated 0 ★ and added to your Red lines to avoid.`,
      undidHate: (title) => `“${title}” removed from Red lines and restored.`,
      dismissed: (title) => `“${title}” marked as “Not interested” (won’t be shown again).`,
      restored: (title) => `“${title}” restored to the catalog.`,
      finished: (title) => `“${title}” marked as finished.`,
      undo: 'Undo',
      close: 'Close',
    },
    selector: {
      ariaLabel: 'Zero-Friction Selector',
      heading: 'What are you in the mood for?',
      subtitle: (count) =>
        `Tune your filters and get up to ${count} picks available on your platforms in Spain.`,
      mediaLegend: 'Content type',
      countLegend: 'Number of results',
      countOption: (n) => `${n}`,
      timeLegend: 'Available time',
      energyLegend: 'Energy',
      modeLegend: 'Mode',
      moodLabel: 'Optional mood note for tonight',
      moodPlaceholder: 'e.g. space sci-fi or British thriller',
      submitLoading: 'Searching…',
      submitWithResults: (count) => `Search ${count} picks`,
      submitFirst: (count) => `Pick ${count} options`,
      autoReloadLabel: 'Auto-reload results',
      autoReloadHint: 'Refreshes the lineup whenever you change any filter.',
      autoReloadOn: 'ON',
      autoReloadOff: 'OFF',
      timeOptions: {
        short: { label: 'Under 45 min', hint: 'One episode' },
        medium: { label: '90 to 120 min', hint: 'Movie or 2 ep.' },
        any: { label: 'No limit', hint: 'Any length' },
      },
      energyOptions: {
        unwind: { label: 'Unwind', hint: 'Breezy or smart comedy' },
        hooked: { label: 'Get hooked', hint: 'Tension, thriller or crime' },
        dense: { label: 'Deep cinema', hint: 'Atmosphere, auteur or Filmin' },
      },
      modeOptions: {
        new: { label: 'Something new', hint: 'Unseen catalog' },
        resume: { label: 'Resume watching', hint: 'Your Watching list' },
        surprise: { label: 'Surprise me', hint: 'Hidden gems' },
      },
    },
    card: {
      movie: 'Movie',
      series: 'Series',
      watchNow: 'Watch now',
      watchNowTitle: (platform) =>
        `Opens ${platform} in a new tab and adds this title to “Watching”`,
      markWatched: 'Watched',
      markWatchedTitle: 'Marks this title as watched so it will not be recommended again',
      dismiss: 'Not interested',
      dismissTitle: 'Permanently hides this title because it does not match your taste',
      hateIt: 'I hate it!',
      hateItTitle: 'Sets 0 stars and adds this title to your Red lines to avoid',
      ratingLabel: 'Your rating',
      ratingAria: (title) => `Star rating for ${title}`,
      ratingValueText: (rating) => `${rating} out of 5 stars`,
      unrated: 'Unrated',
      favoriteBtn: 'Favorite!',
      favoriteActive: 'Favorite! (5 ★)',
      favoriteTitle: (mediaType) =>
        `Sets 5 stars and saves to ${
          mediaType === 'movie' ? 'Reference movies' : 'Reference series'
        }`,
      posterAlt: (title) => `Poster for ${title}`,
      catalogFallback: 'ES Catalog',
    },
    slots: {
      primary: 'Top pick for tonight',
      alternative: 'Alternative or hidden gem',
      wildcard: 'Wildcard',
      resumeWildcard: 'Pick up tonight',
      extra: (index) => `Pick #${index}`,
    },
    library: {
      heading: 'Watching & local library',
      subtitle:
        'Titles added here power the “Resume watching” mode. Everything stays in your browser.',
      addFormTitle: 'Add an in-progress series or movie',
      titleLabel: 'Title',
      titlePlaceholder: 'e.g. Severance',
      searchTmdbAria: 'Search title on TMDB',
      formatLabel: 'Format',
      platformLabel: 'Platform',
      progressLabel: 'Progress (e.g. S2 · Ep 4)',
      tmdbResultsHint: 'TMDB results (pick one to autofill details):',
      runtimeLabel: 'Approx. runtime (min):',
      addButton: 'Add to Watching',
      emptyWatching:
        'No series or movies in progress yet. Click “Watch now” on a recommendation or add a title above.',
      bumpEpisode: '+1 episode',
      finished: 'Finished',
      remove: 'Remove',
      removeWatchingAria: (title) => `Remove ${title} from Watching`,
      savedHeading: (count) => `Saved for later (${count})`,
      emptySaved: 'No titles saved for later.',
      removeSavedAria: (title) => `Remove ${title} from saved`,
      watchedHeading: (count) => `Watched (${count})`,
      emptyWatched:
        'No titles marked as watched yet. Watched titles will not be recommended again.',
      dismissedHeading: (count) => `Not interested (${count})`,
      emptyDismissed:
        'No titles marked yet. Titles marked as “Not interested” will not be recommended again.',
      restore: 'Restore',
      defaultProgressTv: 'S1 · Ep 1',
      defaultProgressMovie: 'In progress',
      startedMovie: 'Started',
    },
    profile: {
      heading: 'My taste profile',
      subtitle:
        'Stored only in your browser. You can import your private JSON file or edit it here.',
      importAria: 'Import profile JSON file',
      importBtn: 'Import JSON',
      exportBtn: 'Export JSON',
      savedFeedback: 'Profile saved in this browser.',
      exportedFeedback: 'Profile exported as perfil_gustos.json.',
      importedFeedback: 'Profile imported and applied locally in this browser.',
      invalidJsonFeedback: 'The selected file is not a valid profile JSON.',
      resetFeedback: 'Profile reset to the default template.',
      platformsLegend: 'Active platforms (Spain catalog)',
      excludeRentBuy: 'Exclude rent or buy titles (flatrate subscription only)',
      genresLabel: 'Preferred genres (one per line)',
      moviesLabel: 'Reference movies (one per line)',
      seriesLabel: 'Reference series (one per line)',
      valuesLabel: 'What you value most',
      redLinesLabel: 'Red lines to always avoid (one per line)',
      resetBtn: 'Reset template',
      saveBtn: 'Save profile',
    },
    settings: {
      heading: 'Settings & API keys',
      subtitleBeforeCode: 'This app is 100% static. Your TMDB key is stored exclusively in your browser (',
      subtitleAfterCode:
        ') and only goes directly to TMDB when querying availability in Spain.',
      localBannerTitle: '100% local deterministic selection',
      localBannerBody:
        'The app checks real flatrate availability in Spain on TMDB and ranks picks locally using your platforms, duration, preferences and red lines—with no external AI calls or per-request fees.',
      tmdbLabel: 'TMDB (Read Access Token or API Key)',
      tmdbLink: 'Get a free TMDB key',
      tmdbPlaceholder: 'Paste your API Read Access Token (v4) or API Key (v3) here',
      tmdbHint:
        'Required to query real availability in Spain (ES region). Without a key, the built-in local catalog is used.',
      testBtn: 'Test connection',
      testingBtn: 'Testing…',
      clearBtn: 'Clear key',
      saveBtn: 'Save settings',
      savedStatus: 'Key saved in this browser’s localStorage.',
      clearedStatus: 'Key removed from this browser.',
      enterTokenFirst: 'Enter a TMDB Read Access Token or API Key first.',
      tmdbVerified: 'TMDB connection verified successfully.',
      tmdbRejected: 'TMDB rejected the credentials. Check your token.',
      tmdbConnectError: 'Could not connect to TMDB.',
    },
    recommender: {
      watchlistOverviewFallback: 'Title from your Watching list ready to resume.',
      watchlistFewNotice: 'Showing your in-progress titles. You can add more in the “Watching” tab.',
      tmdbEmptyNotice:
        'TMDB returned no new titles with these exact filters; try widening content type, duration, or reviewing dismissed titles.',
      demoNotice:
        'Built-in local catalog: add your free TMDB token in Settings to query real availability in Spain.',
      noCandidatesNotice:
        'No candidates left with your active filters and platforms. Try adjusting filters or restoring dismissed titles.',
      tmdbErrorFallback: 'Error querying TMDB.',
      reasonWatchlist: (progress) =>
        `Already in progress (${progress}) and fits your available time tonight.`,
      reasonFilmin: (genres, rating) =>
        `Standout ${genres} gem on Filmin (${rating} avg.), great for going beyond the obvious.`,
      reasonUnwind: (genres, platform, runtime) =>
        `Breezy ${genres} pick on ${platform} (${runtime}) to unwind without dropping quality.`,
      reasonDense: (genres, platform, rating) =>
        `Substantive ${genres} choice available on ${platform}, well rated (${rating}).`,
      reasonDefault: (genres, platform, runtime) =>
        `Strong ${genres} match on ${platform} (${runtime}) with solid narrative drive.`,
      yourCatalog: 'your catalog',
      yourProfile: 'your profile',
      andConnector: ' & ',
    },
    tmdb: {
      invalidToken401: 'The TMDB key or token is invalid (401). Check it in Settings.',
      httpError: (status) => `TMDB returned HTTP error ${status}.`,
      noPlatformActive:
        'Enable at least one platform with TMDB catalog (Netflix, Prime Video, Filmin, SkyShowtime or HBO Max) in your profile.',
      untitled: 'Untitled',
      seasonShort: (seasons, mins) =>
        `${seasons} ${seasons === 1 ? 'season' : 'seasons'} · ~${mins} min/ep.`,
    },
    footer: {
      left: 'Cartelera · dmgtools · Catalog data provided by TMDB (ES region)',
      right: 'Keys and preferences stay exclusively in your browser.',
    },
  },
};
