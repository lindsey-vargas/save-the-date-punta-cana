/**
 * Único archivo que debes editar para un cliente nuevo.
 * Coloca la foto en `public/portada.jpg` y la música en `public/musica.mp3`.
 */
export const evento = {
  nombres: ["Lindsey", "Gemerson"],
  fechaISO: "2027-05-22T17:00:00-05:00",
  fechaTexto: "22 de mayo de 2027",
  horaTexto: "5:00 p. m.",
  destino: "Punta Cana, República Dominicana",
  fraseBienvenida:
    "Por encima de todo, vístanse de amor, que es el vínculo perfecto. — Colosenses 3:14",
  whatsapp: "https://wa.me/59173701620",
  foto: "/portada.jpeg",
  video: "/video.mp4",
  musica: "/musica.mp3",
  volumenMusica: 0.5,
  calendario: {
    titulo: "Boda de Lindsey y Gemerson",
    descripcion:
      "Reserva la fecha para celebrar nuestra boda en Punta Cana. ¡Pronto recibirás la invitación oficial!",
    ubicacion: "Punta Cana, República Dominicana",
    duracionHoras: 6,
  },
  paleta: {
    crema: "#F4EFE6",
    cremaProfunda: "#E8DCCB",
    marfil: "#FBF8F3",
    dorado: "#A68456",
    doradoSuave: "#C6A46E",
    tinta: "#2C241E",
    tintaSuave: "#6E6258",
  },
  textos: {
    tituloPagina: "Gemerson y Lindsey · Reserva la fecha",
    descripcionPagina:
      "Reserva la fecha de la celebración de Gemerson y Lindsey.",
    etiqueta: "Reserva la fecha",
    abrir: "Abrir",
    pista: "Toca el sello",
    conjuncion: "y",
    dias: "Días",
    horas: "Horas",
    minutos: "Minutos",
    segundos: "Segundos",
    tituloCuenta: "La cuenta regresiva",
    yaEsElDia: "Hoy es el día",
    agendar: "Agendar en Google Calendar",
    nota: "Pronto recibirás la invitación oficial con todos los detalles.",
    whatsapp: "Confirmar recepción",
    mensajeWhatsapp:
      "Hola, confirmo que recibí la reserva de fecha. ¡Gracias por avisarme!",
    reproducir: "Reproducir música",
    pausar: "Pausar música",
    altFoto: "Retrato de Lindsey y Gemerson",
  },
} as const;