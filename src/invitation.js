// Completa aquí los datos públicos de la invitación. No pongas contraseñas ni datos bancarios.
export const invitation = {
  names: ["Sara Lucia Rodríguez Delgado", "Ismael Anda González"],
  displayNames: ["Ismael", "Sara"],
  dateISO: "2027-01-10T14:00:00-06:00",
  dateLabel: "10 DE ENERO DE 2027",
  shortDate: "10 · I · 2027",
  eventDurationHours: 9,
  colors: {
    paper: "#F6F1E7",
    rust: "#B24A2D",
    gold: "#D4AF37",
    champagne: "#F6F1E7",
    sage: "#6B7F6A",
    brown: "#28382B",
    burgundy: "#B24A2D",
  },
  musicUrl: "", // Ruta de un archivo propio, por ejemplo: /audio/cancion.mp3
  rsvpPhone: "5214622854397", // Número que compartieron, con código de país y sin espacios.
  rsvpDeadline: "",
  dressCode: "Elegante",
  godparents: ["Juan Vargas Camacho", "Beatriz Aguilera Rosales"],
  coverPhoto: {
    src: "/images/sara-ismael-principal.png",
    alt: "Sara e Ismael, fotografía de su boda",
  },
  ceremony: {
    time: "2:00 p. m.",
    venue: "Templo Nuevo Nuestra Señora de La Paz",
    address: "Calle Francisco I. Madero s/n, Pueblo Nuevo, Guanajuato",
    mapsUrl: "",
    wazeUrl: "",
    photo: {
      src: "/images/templo-ceremonia.jpg",
      alt: "Fachada del Templo Nuevo Nuestra Señora de La Paz",
      position: "center 45%",
    },
  },
  reception: {
    time: "2:30 p. m.",
    venue: "Salón Aurora",
    address: "Calle Aquiles Serdán 202, Pueblo Nuevo, Guanajuato",
    mapsUrl: "",
    wazeUrl: "",
    photo: {
      src: "/images/salon-recepcion.jpg",
      alt: "Fachada del Salón Aurora",
      position: "center center",
    },
  },
  itinerary: [
    {
      time: "2:00 p. m.",
      title: "Misa",
      description: "Ceremonia religiosa",
    },
    {
      time: "2:30 p. m.",
      title: "Recepción de invitados",
      description: "Bienvenida y recibimiento",
    },
    {
      time: "3:00 p. m.",
      title: "Comida y Banda La Incontrolable",
      description: "",
    },
    {
      time: "5:00 p. m.",
      title: "Sonido El General",
      description: "Equipo de sonido y ambiente",
    },
    {
      time: "6:30 p. m.",
      title: "Pastel",
      description: "Corte de pastel y brindis",
    },
    {
      time: "7:00 p. m.",
      title: "Grupo Ley Kondor y vals",
      description: "Baile y vals tradicional",
    },
    {
      time: "11:00 p. m.",
      title: "Cierre",
      description: "Despedida y cierre de celebración",
    },
  ],
  giftTable: {
    message:
      "El mejor obsequio es compartir este día tan especial con ustedes. Si gustan hacernos un regalo, será recibido con mucha ilusión y agradecimiento.",
    links: [], // { label: "Mesa de regalos", url: "https://..." }
  },
  passParameter: "pase", // La lista de familias se valida en Netlify Functions.
  photos: [
    {
      src: "/images/galeria/galeria-01.jpg",
      alt: "Ismael y Sara en retrato cercano con su anillo de compromiso",
      tone: "color",
      position: "center 22%",
    },
    {
      src: "/images/galeria/galeria-02.jpg",
      alt: "Sara e Ismael mejilla con mejilla sonriendo",
      tone: "color",
      position: "center 25%",
    },
    {
      src: "/images/galeria/galeria-03.jpg",
      alt: "Ismael con traje negro de gala junto a arreglos florales",
      tone: "color",
      position: "center 12%",
    },
    {
      src: "/images/galeria/galeria-04.jpg",
      alt: "Sara con vestido de novia y ramo de rosas blancas",
      tone: "color",
      position: "center 12%",
    },
    {
      src: "/images/galeria/galeria-05.jpg",
      alt: "Retrato de Ismael con traje negro y boutonnière de rosa blanca",
      tone: "color",
      position: "center 18%",
    },
    {
      src: "/images/galeria/galeria-06.jpg",
      alt: "Retrato de Sara con tiara, velo y ramo de rosas",
      tone: "color",
      position: "center 18%",
    },
    {
      src: "/images/galeria/galeria-07.jpg",
      alt: "Manos de Sara e Ismael mostrando sus anillos sobre el ramo",
      tone: "color",
      position: "center center",
    },
    {
      src: "/images/galeria/galeria-08.jpg",
      alt: "Sara e Ismael abrazados bajo un arco de flores blancas",
      tone: "color",
      position: "center 20%",
    },
    {
      src: "/images/galeria/galeria-09.jpg",
      alt: "Sara e Ismael de cuerpo completo bajo arco floral al atardecer",
      tone: "color",
      position: "center 16%",
    },
    {
      src: "/images/galeria/galeria-10.jpg",
      alt: "Retrato de Sara e Ismael con ramo de rosas blancas",
      tone: "color",
      position: "center 20%",
    },
    {
      src: "/images/galeria/galeria-11.jpg",
      alt: "Sara e Ismael paseando juntos en una calle empedrada",
      tone: "color",
      position: "center 16%",
    },
    {
      src: "/images/galeria/galeria-12.jpg",
      alt: "Sara e Ismael en elegante retrato de boda con ramo blanco",
      tone: "color",
      position: "center 16%",
    },
    {
      src: "/images/galeria/galeria-13.jpg",
      alt: "Detalle de retrato de Ismael con esmoquin y moño negro",
      tone: "color",
      position: "center 20%",
    },
  ],
};
