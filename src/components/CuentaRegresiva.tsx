"use client";

import { evento } from "@/data/evento";
import { useEffect, useState } from "react";

type Tiempo = {
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
  llego: boolean;
};

function calcular(fechaISO: string): Tiempo {
  const destino = new Date(fechaISO).getTime();
  const diferencia = destino - Date.now();

  if (Number.isNaN(destino) || diferencia <= 0) {
    return { dias: 0, horas: 0, minutos: 0, segundos: 0, llego: true };
  }

  const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
  const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
  const minutos = Math.floor((diferencia / (1000 * 60)) % 60);
  const segundos = Math.floor((diferencia / 1000) % 60);

  return { dias, horas, minutos, segundos, llego: false };
}

export function CuentaRegresiva() {
  const [tiempo, setTiempo] = useState<Tiempo | null>(null);

  useEffect(() => {
    setTiempo(calcular(evento.fechaISO));
    const intervalo = setInterval(() => {
      setTiempo(calcular(evento.fechaISO));
    }, 1000);

    return () => clearInterval(intervalo);
  }, []);

  if (tiempo?.llego) {
    return (
      <div className="text-center">
        <p className="font-script text-4xl text-dorado">
          {evento.textos.yaEsElDia}
        </p>
      </div>
    );
  }

  const bloques = [
    { valor: tiempo ? tiempo.dias : "--", etiqueta: evento.textos.dias },
    { valor: tiempo ? String(tiempo.horas).padStart(2, "0") : "--", etiqueta: evento.textos.horas },
    { valor: tiempo ? String(tiempo.minutos).padStart(2, "0") : "--", etiqueta: evento.textos.minutos },
    { valor: tiempo ? String(tiempo.segundos).padStart(2, "0") : "--", etiqueta: evento.textos.segundos },
  ];

  return (
    <div className="text-center">
      <p className="text-[0.68rem] tracking-[0.34em] text-dorado uppercase">
        {evento.textos.tituloCuenta}
      </p>
      <div className="mt-6 grid grid-cols-4 gap-3 sm:gap-4">
        {bloques.map((bloque) => (
          <div
            key={bloque.etiqueta}
            className="border border-dorado/35 bg-marfil/60 px-2 py-4"
          >
            <p className="font-serif text-3xl text-tinta sm:text-4xl">
              {bloque.valor}
            </p>
            <p className="mt-1 text-[0.6rem] tracking-[0.2em] text-tinta-suave uppercase">
              {bloque.etiqueta}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}