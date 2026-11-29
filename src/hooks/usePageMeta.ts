import { useEffect } from "react";
import { DEFAULT_DESCRIPTION, DEFAULT_IMAGE, DEFAULT_TITLE, SITE_URL } from "@/lib/seo";

interface PageMeta {
  title?: string;
  description?: string;
  /** Ruta canónica, p. ej. "/producto/pistola-fulminantes-kit" */
  path?: string;
  image?: string;
}

const setMeta = (attr: "name" | "property", key: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
};

const setCanonical = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
};

const apply = ({ title = DEFAULT_TITLE, description = DEFAULT_DESCRIPTION, path = "/", image = DEFAULT_IMAGE }: PageMeta) => {
  const url = `${SITE_URL}${path}`;
  document.title = title;
  setMeta("name", "description", description);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:url", url);
  setMeta("property", "og:image", image);
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  setMeta("name", "twitter:image", image);
  setCanonical(url);
};

/** Título, meta descripción, canónica y Open Graph de la página; al salir vuelve a los valores generales */
export const usePageMeta = (meta: PageMeta) => {
  const { title, description, path, image } = meta;
  useEffect(() => {
    apply({ title, description, path, image });
    return () => apply({});
  }, [title, description, path, image]);
};
