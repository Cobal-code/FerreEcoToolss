import { useEffect, useState } from "react";

// El mapa incrustado es un servicio de Google que puede usar sus propias cookies.
// No se carga hasta que la persona lo pide; la decisión se recuerda en este navegador.
const KEY = "ferreecotools-maps-consent";
const EVENT = "ferreecotools-maps-consent";

const readConsent = () => {
  try {
    return localStorage.getItem(KEY) === "granted";
  } catch {
    return false;
  }
};

export const useMapConsent = () => {
  const [allowed, setAllowed] = useState(readConsent);
  useEffect(() => {
    const sync = () => setAllowed(readConsent());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const allow = () => {
    try {
      localStorage.setItem(KEY, "granted");
    } catch {
      /* sin almacenamiento: se carga solo en esta visita */
    }
    setAllowed(true);
    window.dispatchEvent(new Event(EVENT));
  };
  return { allowed, allow };
};
