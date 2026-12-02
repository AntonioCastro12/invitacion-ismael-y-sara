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
  dressCode: "Vestimenta por confirmar",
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
  },
  reception: {
    time: "2:30 p. m.",
    venue: "Salón Aurora",
    address: "Calle Aquiles Serdán 202, Pueblo Nuevo, Guanajuato",
    mapsUrl: "",
    wazeUrl: "",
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
      "Su compañía es nuestro mejor regalo. Pronto compartiremos más detalles.",
    links: [], // { label: "Mesa de regalos", url: "https://..." }
  },
  passParameter: "pase", // La lista de familias se valida en Netlify Functions.
  photos: [
    {
      src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1400&q=85",
      alt: "Una pareja celebra su historia juntos en blanco y negro",
      tone: "bw",
    },
    {
      src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85",
      alt: "Un momento especial durante una boda, a color",
      tone: "color",
    },
    {
      src: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1400&q=85",
      alt: "Una pareja comparte un día inolvidable en blanco y negro",
      tone: "bw",
    },
    {
      src: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1400&q=85",
      alt: "Una celebración de amor al aire libre, a color",
      tone: "color",
    },
    {
      src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1400&q=85",
      alt: "Un instante de una celebración de boda en blanco y negro",
      tone: "bw",
    },
  ],
};
