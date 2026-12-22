"use client";

import { evento } from "@/data/evento";
import { enlaceGoogleCalendar, enlaceWhatsApp } from "@/lib/enlaces";
import { supabase } from "@/lib/supabase";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Aparicion } from "./Aparicion";
import { CuentaRegresiva } from "./CuentaRegresiva";

export function SaveTheDate() {
  const reducir = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [abierto, setAbierto] = useState(false);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [conSonido, setConSonido] = useState(true);
  const [videoDisponible, setVideoDisponible] = useState(true);

  // Estados del formulario RSVP
  const [rsvpEnviado, setRsvpEnviado] = useState(false);
  const [rsvpNombre, setRsvpNombre] = useState("");
  const [rsvpAsistencia, setRsvpAsistencia] = useState("Sí, allí estaré");
  const [rsvpInvitados, setRsvpInvitados] = useState("1 persona");
  const [rsvpNota, setRsvpNota] = useState("");

  useEffect(() => {
    document.body.style.overflow = abierto ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [abierto]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || abierto || !videoDisponible) return;

    video.muted = false;
    video.volume = evento.volumenMusica;
    void video
      .play()
      .then(() => {
        setReproduciendo(true);
        setConSonido(true);
      })
      .catch(() => {
        setReproduciendo(false);
      });
  }, [abierto, videoDisponible]);

  function iniciarConSonido() {
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.volume = evento.volumenMusica;
    void video
      .play()
      .then(() => {
        setReproduciendo(true);
        setConSonido(true);
      })
      .catch(() => {});
  }

  function alternarSonido() {
    const video = videoRef.current;
    if (!video) return;

    const nuevoEstado = !conSonido;
    video.muted = !nuevoEstado;
    video.volume = evento.volumenMusica;
    if (video.paused) {
      void video.play().then(() => setReproduciendo(true)).catch(() => {});
    }
    setConSonido(nuevoEstado);
  }

  function abrirInvitacion() {
    const video = videoRef.current;
    if (video) video.pause();
    setAbierto(true);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function volverAlVideo() {
    setAbierto(false);
    setTimeout(() => {
      const video = videoRef.current;
      if (video) {
        video.currentTime = 0;
        video.muted = false;
        video.volume = evento.volumenMusica;
        void video
          .play()
          .then(() => {
            setReproduciendo(true);
            setConSonido(true);
          })
          .catch(() => setReproduciendo(false));
      }
    }, 100);
  }

  async function enviarRsvp(e: FormEvent) {
    e.preventDefault();

    const { error } = await supabase.from("confirmaciones").insert([
      {
        nombre: rsvpNombre,
        asistencia: rsvpAsistencia,
        personas: rsvpInvitados,
        nota: rsvpNota,
      },
    ]);

    if (error) {
      alert(`Error: ${error.message} | Detalle: ${error.details ?? ""}`);
      console.error("Error Supabase:", error.message, error.details, error.hint);
      return;
    }

    setRsvpEnviado(true);
  }

  function enlaceRsvpWhatsapp() {
    const mensaje = `¡Hola ${evento.nombres.join(" y ")}! Confirmo mi respuesta al Save the Date:\n• Nombre: ${rsvpNombre || "Invitado"}\n• Asistencia: ${rsvpAsistencia}\n• Personas: ${rsvpInvitados}${rsvpNota ? `\n• Nota: ${rsvpNota}` : ""}`;
    const separador = evento.whatsapp.includes("?") ? "&" : "?";
    return `${evento.whatsapp}${separador}text=${encodeURIComponent(mensaje)}`;
  }

  const iniciales = `${evento.nombres[0]?.[0] ?? "L"} & ${evento.nombres[1]?.[0] ?? "G"}`;

  return (
    <>
      {/* =========================================================
          PANTALLA 0: VIDEO INTRO LIMPIO CON SONIDO
      ========================================================== */}
      <AnimatePresence>
        {!abierto ? (
          <motion.section
            key="intro-video"
            className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#221A15]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: reducir ? 1 : 0.985 }}
            transition={{ duration: reducir ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {videoDisponible ? (
              <video
                ref={videoRef}
                src={evento.video}
                poster={evento.foto}
                loop
                playsInline
                preload="auto"
                onError={() => setVideoDisponible(false)}
                className="absolute inset-0 h-full w-full object-contain"
              />
            ) : (
              <div className="absolute inset-0 bg-[#FAF7F2]" />
            )}

            {videoDisponible && !reproduciendo ? (
              <button
                type="button"
                onClick={iniciarConSonido}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#221A15]/50 backdrop-blur-[2px] transition"
              >
                <span className="grid h-20 w-20 place-items-center rounded-full border border-[#C5A059] bg-[#C5A059] text-[#261900] shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition hover:scale-105">
                  <IconoPlayGrande />
                </span>
                <span className="mt-4 text-[0.7rem] font-semibold tracking-[0.28em] text-[#FFEFD7] uppercase">
                  Toca para ver con sonido
                </span>
              </button>
            ) : null}

            <div className="relative z-10 flex w-full justify-end p-5">
              {videoDisponible && reproduciendo ? (
                <button
                  type="button"
                  onClick={alternarSonido}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/70 bg-[#221A15]/70 px-4 py-2 text-[0.68rem] font-semibold tracking-[0.2em] text-[#FFEFD7] uppercase backdrop-blur-sm transition hover:bg-[#221A15]"
                >
                  {conSonido ? <IconoSonidoActivo /> : <IconoSonidoMudo />}
                  <span>{conSonido ? "Silenciar" : "Activar sonido"}</span>
                </button>
              ) : null}
            </div>

            <div className="relative z-30 flex w-full flex-col items-center bg-gradient-to-t from-[#221A15]/90 via-[#221A15]/40 to-transparent px-6 pt-12 pb-10">
              <button
                type="button"
                onClick={abrirInvitacion}
                className="rounded-full bg-[#C5A059] px-10 py-3.5 text-xs font-semibold tracking-[0.24em] text-[#261900] uppercase shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition duration-200 hover:opacity-95 active:scale-95"
              >
                {evento.textos.abrir} invitación
              </button>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {/* =========================================================
          CONTENIDO PRINCIPAL (DISEÑO STITCH)
      ========================================================== */}
      {abierto ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reducir ? 0 : 0.7 }}
          className="min-h-screen w-full bg-[#F3F0EB] text-[#3B322C] antialiased"
        >
          <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col overflow-x-hidden bg-[#FAF7F2] shadow-[0_0_40px_rgba(59,50,44,0.08)]">
            {/* SECCIÓN 1: PORTADA (HERO) */}
            <header className="relative flex min-h-[700px] w-full flex-col justify-between overflow-hidden bg-[#221A15]">
              <div className="absolute inset-0 z-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={evento.foto}
                  alt={evento.textos.altFoto}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#221A15]/90 via-[#221A15]/35 to-[#221A15]/20"
                />
              </div>

              <div className="relative z-10 flex items-center justify-end p-6">
                {videoDisponible ? (
                  <button
                    type="button"
                    onClick={volverAlVideo}
                    className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/70 bg-white/85 px-4 py-2 text-[0.68rem] font-semibold tracking-[0.18em] text-[#3B322C] uppercase backdrop-blur-sm transition hover:bg-white active:scale-95"
                  >
                    <IconoPlay />
                    <span>Ver video</span>
                  </button>
                ) : null}
              </div>

              <div className="relative z-10 flex flex-col items-center gap-4 px-6 pt-12 pb-16 text-center">
                <span className="text-[12px] font-semibold tracking-[2.5px] text-[#FFEFD7] uppercase">
                  {evento.textos.etiqueta}
                </span>

                <h1 className="font-script text-[48px] leading-[54px] font-normal text-white">
                  {evento.nombres.join(" & ")}
                </h1>

                <div aria-hidden="true" className="my-1 h-px w-12 bg-[#C5A059]/80" />

                <div className="flex flex-col items-center gap-1">
                  <p className="font-serif text-[24px] leading-[32px] font-medium text-white">
                    {evento.fechaTexto}
                  </p>
                  <p className="text-[15px] leading-[24px] text-[#FFEFD7]">
                    {evento.destino}
                  </p>
                </div>
              </div>
            </header>

            <main className="flex flex-1 flex-col">
              {/* SECCIÓN 2: VERSÍCULO DE BIENVENIDA */}
              <section className="relative flex flex-col items-center gap-6 overflow-hidden px-6 py-16 text-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 -left-2 text-[#C5A059]/35"
                >
                  <svg width="112" height="112" viewBox="0 0 112 112" fill="none">
                    <path d="M8 6C24 22 38 44 46 72" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                    <path d="M22 20C34 16 44 20 48 28C38 30 28 28 22 20Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M31 36C44 33 54 38 58 46C47 47 37 44 31 36Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M18 32C12 42 12 52 18 59C24 51 24 41 18 32Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M39 54C50 53 60 58 64 66C53 66 44 62 39 54Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                  </svg>
                </div>

                <div aria-hidden="true" className="text-[#C5A059]">
                  <svg width="48" height="20" viewBox="0 0 48 20" fill="none">
                    <path d="M4 10H18" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                    <path d="M30 10H44" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                    <path d="M24 3C26.5 6.5 26.5 13.5 24 17C21.5 13.5 21.5 6.5 24 3Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                    <circle cx="24" cy="10" r="1.5" fill="currentColor" />
                  </svg>
                </div>

                <Aparicion className="relative z-10 flex max-w-xs flex-col items-center gap-4">
                  <p className="font-serif text-[20px] leading-[28px] italic text-[#3B322C]">
                    “{evento.fraseBienvenida}”
                  </p>
                </Aparicion>
              </section>

              {/* SECCIÓN 3: CUENTA REGRESIVA */}
              <section className="px-6 pb-16">
                <Aparicion>
                  <CuentaRegresiva />
                </Aparicion>
              </section>

              {/* SECCIÓN 4: AVISO DE VIAJE (BODA DE DESTINO) */}
              <section className="relative px-6 pb-16">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 right-0 text-[#C5A059]/30"
                >
                  <svg width="96" height="120" viewBox="0 0 96 120" fill="none">
                    <path d="M88 10C68 30 54 58 48 96" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                    <path d="M74 25C58 22 46 28 42 36C54 37 66 34 74 25Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M64 44C49 43 38 49 34 58C46 58 57 53 64 44Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M80 40C86 52 84 64 76 72C72 60 73 49 80 40Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                  </svg>
                </div>

                <Aparicion>
                  <article className="relative z-10 flex flex-col items-center gap-4 rounded-2xl border border-[#C5A059]/50 bg-white px-6 py-8 text-center">
                    <div aria-hidden="true" className="mb-1 text-[#C5A059]">
                      <svg width="48" height="48" viewBox="0 0 44 44" fill="none">
                        <path
                          d="M22 3C26.2 3 28.8 5.2 32.1 6.1C35.5 7 38.6 9.6 39.5 13C40.4 16.3 41 19.1 41 22C41 25.1 39.2 28.2 38.1 31.4C37 34.7 34.1 37.5 30.8 38.7C27.6 39.8 24.9 41 22 41C18.9 41 15.8 39.4 12.6 38.3C9.4 37.1 6.7 34.4 5.5 31.2C4.4 28 3 25.1 3 22C3 18.8 4.7 15.9 5.8 12.7C6.9 9.5 9.7 6.8 12.9 5.7C16.1 4.6 18.9 3 22 3Z"
                          fill="#C5A059"
                          fillOpacity="0.16"
                          stroke="currentColor"
                          strokeWidth="1"
                        />
                        <circle cx="22" cy="22" r="13.5" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 1.5" />
                        <text x="22" y="25.5" textAnchor="middle" fill="#775A19" fontFamily="serif" fontSize="9.5" fontStyle="italic">
                          {iniciales}
                        </text>
                      </svg>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      <IconoAvion />
                      <h2 className="font-serif text-[24px] leading-[32px] font-medium text-[#3B322C]">
                        ¡Prepara tus maletas!
                      </h2>
                    </div>

                    <p className="text-[15px] leading-[24px] text-[#675C55]">
                      En el tiempo perfecto de Dios, hemos decidido unir nuestras vidas frente al mar. Te compartimos esta fecha con anticipación para que puedas planificar tu viaje con calma. ¡Nos llenaría el corazón celebrar esta bendición contigo!
                    </p>
                  </article>
                </Aparicion>
              </section>

              {/* SECCIÓN 5: DETALLES DEL RESORT Y ALOJAMIENTO */}
              <section className="flex flex-col gap-6 px-6 pb-16">
                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-[12px] font-semibold tracking-[2.5px] text-[#775A19] uppercase">
                    HOSPEDAJE SUGERIDO
                  </span>
                  <h2 className="font-serif text-[28px] leading-[34px] font-medium text-[#3B322C]">
                    Detalles del Resort y Alojamiento
                  </h2>
                </div>

                <Aparicion>
                  <article className="flex flex-col gap-6 rounded-2xl border border-[#C5A059]/50 bg-white px-6 py-8">
                    <div className="flex flex-col items-center gap-2 text-center">
                      <IconoHotel />
                      <h3 className="font-serif text-[22px] font-medium text-[#3B322C]">
                        Resort Sede Frente al Mar
                      </h3>
                      <p className="text-[15px] leading-[24px] text-[#675C55]">
                        Contaremos con un bloque preferencial de habitaciones todo incluido en Punta Cana para disfrutar juntos frente al Caribe.
                      </p>
                    </div>

                    <dl className="flex flex-col divide-y divide-[#D1C5B4]/60 border-y border-[#D1C5B4]/60">
                      <div className="flex items-start gap-4 py-4">
                        <span className="mt-1 shrink-0 text-[#C5A059]">✦</span>
                        <div>
                          <dt className="text-[14px] font-semibold text-[#3B322C]">Tarifa Preferencial</dt>
                          <dd className="text-[14px] leading-[22px] text-[#675C55]">
                            Descuento especial para invitados en el resort sede.
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 py-4">
                        <span className="mt-1 shrink-0 text-[#C5A059]">✦</span>
                        <div>
                          <dt className="text-[14px] font-semibold text-[#3B322C]">Estancia Sugerida</dt>
                          <dd className="text-[14px] leading-[22px] text-[#675C55]">
                            Estancia recomendada de 3 a 4 noches alrededor de la fecha de la boda.
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 py-4">
                        <span className="mt-1 shrink-0 text-[#C5A059]">✦</span>
                        <div>
                          <dt className="text-[14px] font-semibold text-[#3B322C]">Traslados desde el Aeropuerto</dt>
                          <dd className="text-[14px] leading-[22px] text-[#675C55]">
                            A 25 minutos del Aeropuerto Internacional de Punta Cana (PUJ).
                          </dd>
                        </div>
                      </div>
                    </dl>

                    <p className="text-center font-serif text-[15px] italic text-[#675C55]">
                      El enlace directo de reserva y las categorías de habitación estarán disponibles próximamente.
                    </p>
                  </article>
                </Aparicion>
              </section>

              {/* SECCIÓN 6: GUÍA DE VIAJE Y VUELOS */}
              <section className="flex flex-col gap-6 px-6 pb-16">
                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-[12px] font-semibold tracking-[2.5px] text-[#775A19] uppercase">
                    PLANIFICA TU LLEGADA
                  </span>
                  <h2 className="font-serif text-[28px] leading-[34px] font-medium text-[#3B322C]">
                    Guía de Viaje y Vuelos
                  </h2>
                </div>

                <Aparicion>
                  <article className="rounded-2xl border border-[#C5A059]/50 bg-white px-6 py-7">
                    <dl className="flex flex-col divide-y divide-[#D1C5B4]/60">
                      <div className="flex items-start gap-4 pb-4">
                        <span className="mt-1 shrink-0 text-[#C5A059]">✈</span>
                        <div>
                          <dt className="text-[14px] font-semibold text-[#3B322C]">Aeropuerto Recomendado</dt>
                          <dd className="text-[14px] leading-[22px] text-[#675C55]">
                            Vuela al Aeropuerto Internacional de Punta Cana (PUJ), el más cercano al resort sede.
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 py-4">
                        <span className="mt-1 shrink-0 text-[#C5A059]">🛂</span>
                        <div>
                          <dt className="text-[14px] font-semibold text-[#3B322C]">Pasaporte y E-Ticket</dt>
                          <dd className="text-[14px] leading-[22px] text-[#675C55]">
                            Asegura al menos 6 meses de vigencia en tu pasaporte y completa el E-Ticket digital antes de abordar.
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 pt-4">
                        <span className="mt-1 shrink-0 text-[#C5A059]">☀</span>
                        <div>
                          <dt className="text-[14px] font-semibold text-[#3B322C]">Clima y Equipaje</dt>
                          <dd className="text-[14px] leading-[22px] text-[#675C55]">
                            Brisa cálida tropical entre 26 °C y 31 °C. Recomendamos prendas frescas, lino y calzado cómodo para la playa.
                          </dd>
                        </div>
                      </div>
                    </dl>
                  </article>
                </Aparicion>
              </section>

              {/* SECCIÓN 7: CONFIRMACIÓN DE ASISTENCIA (RSVP) */}
              <section className="flex flex-col gap-6 px-6 pb-16">
                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-[12px] font-semibold tracking-[2.5px] text-[#775A19] uppercase">
                    CONFIRMA TU LUGAR
                  </span>
                  <h2 className="font-serif text-[28px] leading-[34px] font-medium text-[#3B322C]">
                    Confirmación de Asistencia
                  </h2>
                </div>

                <Aparicion>
                  <article className="rounded-2xl border border-[#C5A059]/50 bg-white px-6 py-8">
                    {!rsvpEnviado ? (
                      <form onSubmit={enviarRsvp} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                          <label htmlFor="rsvp-name" className="text-[14px] font-semibold text-[#3B322C]">
                            Nombre completo
                          </label>
                          <input
                            id="rsvp-name"
                            type="text"
                            required
                            value={rsvpNombre}
                            onChange={(e) => setRsvpNombre(e.target.value)}
                            placeholder="Ej. Sofía Martínez"
                            className="w-full rounded-lg border border-[#D1C5B4] bg-[#FAF7F2] px-4 py-2.5 text-[15px] text-[#3B322C] outline-none focus:border-[#C5A059]"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <span className="text-[14px] font-semibold text-[#3B322C]">
                            ¿Nos acompañarás frente al mar?
                          </span>
                          <div className="grid grid-cols-2 gap-2">
                            {["Sí, allí estaré", "No podré asistir"].map((opcion) => (
                              <button
                                key={opcion}
                                type="button"
                                onClick={() => setRsvpAsistencia(opcion)}
                                className={`rounded-full border px-3 py-2 text-[13px] font-semibold transition ${
                                  rsvpAsistencia === opcion
                                    ? "border-[#C5A059] bg-[#C5A059] text-[#261900]"
                                    : "border-[#D1C5B4] bg-[#FAF7F2] text-[#3B322C]"
                                }`}
                              >
                                {opcion === "No podré asistir" ? "No podré ir" : opcion}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor="rsvp-guests" className="text-[14px] font-semibold text-[#3B322C]">
                            Número de personas
                          </label>
                          <select
                            id="rsvp-guests"
                            value={rsvpInvitados}
                            onChange={(e) => setRsvpInvitados(e.target.value)}
                            className="w-full rounded-lg border border-[#D1C5B4] bg-[#FAF7F2] px-4 py-2.5 text-[15px] text-[#3B322C] outline-none focus:border-[#C5A059]"
                          >
                            <option value="1 persona">1 persona</option>
                            <option value="2 personas">2 personas</option>
                            <option value="3 personas">3 personas</option>
                            <option value="4 personas">4 personas</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor="rsvp-note" className="text-[14px] font-semibold text-[#3B322C]">
                            Nota o mensaje (opcional)
                          </label>
                          <textarea
                            id="rsvp-note"
                            rows={2}
                            value={rsvpNota}
                            onChange={(e) => setRsvpNota(e.target.value)}
                            placeholder="Buenos deseos o consultas..."
                            className="w-full rounded-lg border border-[#D1C5B4] bg-[#FAF7F2] px-4 py-2.5 text-[15px] text-[#3B322C] outline-none focus:border-[#C5A059]"
                          />
                        </div>

                        <button
                          type="submit"
                          className="mt-2 inline-flex w-full items-center justify-center rounded-full bg-[#C5A059] px-4 py-3.5 text-[14px] font-semibold tracking-wide text-[#261900] transition hover:opacity-90 active:scale-95"
                        >
                          Enviar confirmación
                        </button>
                      </form>
                    ) : (
                      <div className="flex flex-col items-center gap-4 py-4 text-center">
                        <span className="text-3xl text-[#C5A059]">✓</span>
                        <h3 className="font-serif text-[24px] font-medium text-[#3B322C]">
                          ¡Gracias por confirmar!
                        </h3>
                        <p className="text-[15px] text-[#675C55]">
                          {rsvpNombre} — {rsvpAsistencia} ({rsvpInvitados}).
                        </p>
                        <a
                          href={enlaceRsvpWhatsapp()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center rounded-full bg-[#C5A059] px-5 py-3 text-[14px] font-semibold text-[#261900] transition hover:opacity-90"
                        >
                          Enviar respuesta por WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => setRsvpEnviado(false)}
                          className="rounded-full border border-[#C5A059] px-6 py-2 text-[13px] font-semibold text-[#3B322C] transition hover:bg-[#F3F0EB]"
                        >
                          Editar respuesta
                        </button>
                      </div>
                    )}
                  </article>
                </Aparicion>
              </section>

              {/* SECCIÓN 8: ACCIONES PRINCIPALES */}
              <section className="flex flex-col items-center gap-4 px-6 pb-16">
                <a
                  href={enlaceGoogleCalendar()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C5A059] px-4 py-4 text-[14px] font-semibold text-[#261900] transition hover:opacity-90 active:scale-95"
                >
                  <IconoCalendario />
                  <span>{evento.textos.agendar}</span>
                </a>

                <a
                  href={enlaceWhatsApp()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C5A059] bg-white px-4 py-4 text-[14px] font-semibold text-[#3B322C] transition hover:bg-[#F3F0EB] active:scale-95"
                >
                  <IconoWhatsApp />
                  <span>Confirmar recepción por WhatsApp</span>
                </a>
              </section>
            </main>

            {/* PIE DE PÁGINA (FOOTER) */}
            <footer className="relative flex flex-col items-center gap-6 overflow-hidden px-6 pt-6 pb-16 text-center">
              <div aria-hidden="true" className="h-px w-16 bg-[#C5A059]/50" />
              <p className="relative z-10 max-w-xs font-serif text-[15px] italic text-[#675C55]">
                {evento.textos.nota}
              </p>
              <span className="relative z-10 font-script text-[44px] leading-[50px] text-[#775A19]">
                {iniciales}
              </span>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -left-2 text-[#C5A059]/30"
              >
                <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
                  <path d="M8 88C24 72 40 54 48 28" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                  <path d="M22 72C34 74 44 70 48 62C38 61 28 64 22 72Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                  <path d="M33 54C44 55 54 50 58 42C47 42 38 46 33 54Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                </svg>
              </div>
            </footer>
          </div>
        </motion.div>
      ) : null}
    </>
  );
}

function IconoPlay() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.5 2.8v10.4L13 8 4.5 2.8Z" fill="currentColor" />
    </svg>
  );
}

function IconoPlayGrande() {
  return (
    <svg width="26" height="26" viewBox="0 0 16 16" className="translate-x-0.5" aria-hidden="true">
      <path d="M4.5 2.8v10.4L13 8 4.5 2.8Z" fill="currentColor" />
    </svg>
  );
}

function IconoSonidoActivo() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function IconoSonidoMudo() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}

function IconoAvion() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C5A059" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 22h20" />
      <path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z" />
    </svg>
  );
}

function IconoHotel() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C5A059" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 21h18" />
      <path d="M5 21V7l8-4v18" />
      <path d="M19 21V11l-6-4" />
      <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
    </svg>
  );
}

function IconoCalendario() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function IconoWhatsApp() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#775A19" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}