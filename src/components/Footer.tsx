import { Facebook, Mail, Phone, MapPin, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { ADDRESS, BUSINESS_HOURS, CITY, EMAIL, LEGAL_NAME, NIT, PAYMENT_METHODS, PHONES, SIC_URL, SOCIAL_LINKS, TRADE_NAME } from "@/data/businessInfo";
import { GOOGLE_MAPS_URL } from "@/data/businessLocation";

const linkClass =
  "inline-flex py-0.5 text-ink-foreground/65 transition-colors duration-200 hover:text-primary focus-visible:outline-none focus-visible:text-primary";

const socialClass =
  "flex h-10 w-10 items-center justify-center rounded-full bg-ink-foreground/[0.08] text-ink-foreground/80 ring-1 ring-ink-foreground/10 transition-colors duration-200 hover:bg-primary hover:text-primary-foreground hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export const Footer = () => {
  return (
    <footer className="mt-auto bg-ink text-ink-foreground">
      <div className="h-1 bg-gradient-to-r from-primary via-secondary to-primary" />
      <div className="container mx-auto px-4 pt-14 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-10 lg:gap-12">
          {/* Información de Contacto */}
          <div>
            <h3 className="font-display font-extrabold text-xl mb-5 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent w-fit">
              FerreEcoTools
            </h3>
            <div className="space-y-3 text-sm text-ink-foreground/65">
              {PHONES.map((phone) => (
                <a key={phone} href={`tel:${phone.replace(/s/g, "")}`} className="flex items-center gap-3 hover:text-primary transition-colors">
                  <Phone className="h-4 w-4 shrink-0 text-primary" />
                  <span>{phone}</span>
                </a>
              ))}
              <a href={`mailto:${EMAIL}`} className="flex items-center gap-3 hover:text-primary transition-colors break-all">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <span>{EMAIL}</span>
              </a>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                <span className="leading-relaxed">
                  {BUSINESS_HOURS.map((h) => (
                    <span key={h.days} className="block">
                      {h.days}: {h.hours}
                    </span>
                  ))}
                </span>
              </div>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 hover:text-primary transition-colors"
              >
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                <span className="leading-relaxed">{ADDRESS}</span>
              </a>
            </div>
          </div>

          {/* Enlaces Rápidos */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-foreground/45 mb-5">Enlaces Rápidos</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/tienda" className={linkClass}>
                  Todos los Productos
                </Link>
              </li>
              <li>
                <Link to="/ofertas" className={linkClass}>
                  Ofertas Especiales
                </Link>
              </li>
              <li>
                <Link to="/contacto" className={linkClass}>
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          {/* Información Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-foreground/45 mb-5">Información</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/terminos" className={linkClass}>
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link to="/privacidad" className={linkClass}>
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link to="/devoluciones" className={linkClass}>
                  Política de Devoluciones
                </Link>
              </li>
            </ul>
          </div>

          {/* Redes Sociales y Métodos de Pago */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-foreground/45 mb-5">Síguenos</h3>
            <div className="flex gap-3 mb-8">
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className={socialClass}
              >
                <Facebook className="h-[18px] w-[18px]" />
              </a>
              <a
                href={SOCIAL_LINKS.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className={socialClass}
              >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
              </a>
            </div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-foreground/45 mb-3">Métodos de Pago</h4>
            <p className="text-xs text-ink-foreground/55 mb-2.5">Contra entrega en Villavicencio; transferencia en envíos nacionales:</p>
            <ul className="flex gap-2 flex-wrap" aria-label="Medios de pago aceptados">
              {PAYMENT_METHODS.map((method) => (
                <li
                  key={method}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold bg-ink-foreground/[0.08] text-ink-foreground/80 ring-1 ring-ink-foreground/10"
                >
                  {method}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-ink-foreground/10 flex flex-col items-center gap-4 text-center text-sm text-ink-foreground/50">
          {/* Datos del comercio (Ley 1480 de 2011, art. 50) */}
          <p className="text-xs leading-relaxed text-ink-foreground/60">
            {LEGAL_NAME ?? TRADE_NAME}
            {NIT && <> · NIT {NIT}</>} · Domicilio: {CITY}
          </p>
          <a
            href={SIC_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold text-ink-foreground/80 ring-1 ring-ink-foreground/15 transition-colors hover:text-primary hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Superintendencia de Industria y Comercio · www.sic.gov.co
          </a>
          <p>&copy; {new Date().getFullYear()} FerreEcoTools. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};
