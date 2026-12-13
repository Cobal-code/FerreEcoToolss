// Cabeceras de seguridad del sitio. Al compilar se escribe dist/_headers (formato de
// Cloudflare Pages y Netlify) y `vite preview` las aplica igual para probarlas en local.
// El hash del único script en línea (tema claro/oscuro de index.html) se calcula del HTML
// compilado, así la política siempre coincide con el código publicado.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

const inlineScriptHashes = (html: string): string[] =>
  [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map(
    // El navegador normaliza CRLF a LF al leer el HTML: el hash se calcula sobre ese texto
    (m) => `'sha256-${crypto.createHash("sha256").update(m[1].replace(/\r\n?/g, "\n"), "utf8").digest("base64")}'`,
  );

export const buildSecurityHeaders = (html: string): Record<string, string> => {
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${inlineScriptHashes(html).join(" ")}`.trim(),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://*.supabase.co https://*.googleusercontent.com",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
    "frame-src https://www.google.com https://maps.google.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
  return {
    "Content-Security-Policy": csp,
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "Cross-Origin-Opener-Policy": "same-origin",
  };
};

export const securityHeaders = (): Plugin => ({
  name: "ferreecotools-security-headers",
  closeBundle: {
    order: "post",
    handler() {
      const dist = path.join(process.cwd(), "dist");
      const indexPath = path.join(dist, "index.html");
      if (!fs.existsSync(indexPath)) return;
      const headers = buildSecurityHeaders(fs.readFileSync(indexPath, "utf8"));
      const lines = ["/*", ...Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`)];
      // Archivos con hash en el nombre: se pueden guardar en caché indefinidamente
      lines.push("", "/assets/*", "  Cache-Control: public, max-age=31536000, immutable", "");
      fs.writeFileSync(path.join(dist, "_headers"), lines.join("\n"));
    },
  },
  configurePreviewServer(server) {
    const indexPath = path.join(process.cwd(), "dist", "index.html");
    server.middlewares.use((_req, res, next) => {
      if (fs.existsSync(indexPath)) {
        const headers = buildSecurityHeaders(fs.readFileSync(indexPath, "utf8"));
        // HSTS no aplica a http://localhost
        delete headers["Strict-Transport-Security"];
        for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
      }
      next();
    });
  },
});
