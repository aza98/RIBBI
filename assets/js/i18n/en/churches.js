/*
 * English texts used only on the churches page (see i18n/en/common.js).
 */
(function (RIBBI) {
  'use strict';

  RIBBI.i18n.add('en', {
    texts: {
      "Nuestros 9 misioneros: Arreola, Barbosa, Danka, Gómez, Brown Karam, Zamarrón Carmona, Zamarrón López, Belenguer y Yeni Chaires.": "Our 9 missionaries: Arreola, Barbosa, Danka, Gómez, Brown Karam, Zamarrón Carmona, Zamarrón López, Belenguer and Yeni Chaires.",
      "Iglesias · RIBBI": "Churches · RIBBI",
      "Encuentra una iglesia": "Find a church",
      "Directorio de iglesias": "Churches directory",
      "Cargando iglesias…": "Loading churches…",
      "Filtrar el directorio": "Filter the directory",
      "Todos": "All",
      "Cerca de mí": "Near me",
      "Tu ubicación no sale de este dispositivo: solo ordena las iglesias por cercanía.": "Your location never leaves this device: it only sorts the churches by distance.",
      "Buscando tu ubicación…": "Finding your location…",
      "Ordenadas por distancia desde tu ubicación.": "Sorted by distance from your location.",
      "No pudimos obtener tu ubicación. Busca en el mapa o en la lista.": "We couldn't get your location. Browse the map or the list.",
      "a menos de 1 km": "less than 1 km away",
      "Mapa de iglesias": "Churches map",
      "Iglesias de la Red": "Network churches",
      "Iglesia anterior": "Previous church",
      "Siguiente iglesia": "Next church",
      "Todavía no hay fichas de iglesias publicadas.": "No church listings have been published yet.",
      "Por ahora, conoce el propósito de RIBBI y descubre qué significa formar parte de una red de colaboración.": "For now, learn about RIBBI's purpose and discover what it means to be part of a network of collaboration.",
      "Conocer una iglesia es solo el comienzo.": "Getting to know a church is only the beginning.",
      "Encuentra una iglesia cerca de ti. Directorio de iglesias de la Red.": "Find a church near you. Directory of the Network's churches.",
      "Mapa no disponible. Consulta las fichas y los enlaces de cómo llegar.": "Map unavailable. See the listings and the directions links.",
      "No pudimos cargar las iglesias. Revisa tu conexión y vuelve a intentarlo.": "We couldn't load the churches. Check your connection and try again.",
      "Pastor:": "Pastor:",
      "Horario": "Schedule",
      "Ver en el mapa": "Show on map",
      "Llamar": "Call",
      "Ir a una iglesia": "Go to a church",
      "Ir a una iglesia…": "Go to a church…",
      "Correo": "Email",
      "Sitio web": "Website",
      "Familia": "Family",
      "Eslovaquia": "Slovakia",
      "Sydney, Australia": "Sydney, Australia",
      "Europa": "Europe",
      "Oceanía": "Oceania",
      "Pastor de planta": "Resident pastor"
    },
    patterns: [
      [/^a ([\d,]+) km$/, '$1 km away'],
      // Screen-reader labels on the cards ("Horario:", "Desde:") reuse the word's own entry.
      [/^(.+):$/, (match, label) => (RIBBI.i18n.translate(label) ?? label) + ':']
    ]
  });
})(self.RIBBI = self.RIBBI || {});
