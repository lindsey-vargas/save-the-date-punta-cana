import { evento } from "@/data/evento";

function aFormatoGoogle(fecha: Date) {
  return fecha.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function enlaceGoogleCalendar() {
  const inicio = new Date(evento.fechaISO);
  if (Number.isNaN(inicio.getTime())) return "#";

  const fin = new Date(
    inicio.getTime() + evento.calendario.duracionHoras * 60 * 60 * 1000,
  );

  const parametros = new URLSearchParams({
    action: "TEMPLATE",
    text: evento.calendario.titulo,
    dates: `${aFormatoGoogle(inicio)}/${aFormatoGoogle(fin)}`,
    details: evento.calendario.descripcion,
    location: evento.destino,
  });

  return `https://calendar.google.com/calendar/render?${parametros.toString()}`;
}

export function enlaceWhatsApp() {
  const separador = evento.whatsapp.includes("?") ? "&" : "?";
  return `${evento.whatsapp}${separador}text=${encodeURIComponent(evento.textos.mensajeWhatsapp)}`;
}
