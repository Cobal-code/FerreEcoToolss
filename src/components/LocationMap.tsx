import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, ExternalLink, Clock, Phone } from "lucide-react";

import { BUSINESS_ADDRESS, BUSINESS_NAME, EMBED_URL, GOOGLE_MAPS_URL } from "@/data/businessLocation";
import { MapPlaceholder } from "@/components/MapConsent";
import { useMapConsent } from "@/hooks/useMapConsent";
import { BUSINESS_HOURS, PHONES } from "@/data/businessInfo";

export const LocationMap = () => {
  const { allowed: mapAllowed, allow: allowMap } = useMapConsent();
  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black mb-2">Visítanos en Tienda</h2>
            <p className="text-muted-foreground">
              Te esperamos en nuestra ubicación en Villavicencio, Meta
            </p>
          </div>

          <Card className="border-2 overflow-hidden shadow-lg">
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 bg-card">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-primary/10 shrink-0">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Dirección</h3>
                    <p className="text-sm text-muted-foreground">
                      {BUSINESS_ADDRESS}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-primary/10 shrink-0">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Teléfono</h3>
                    {PHONES.map((phone) => (
                      <p key={phone} className="text-sm text-muted-foreground">
                        {phone}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-primary/10 shrink-0">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Horario</h3>
                    {BUSINESS_HOURS.map((h) => (
                      <p key={h.days} className="text-sm text-muted-foreground">
                        {h.days}: {h.hours}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative w-full h-[350px] bg-muted">
                {mapAllowed ? (
                  <iframe
                    title={`${BUSINESS_NAME} en Google Maps`}
                    src={EMBED_URL}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full border-0"
                  />
                ) : (
                  <MapPlaceholder onAllow={allowMap} />
                )}
                {/* Permanent business name label overlay */}
                <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-10 max-w-[92%]">
                  <div className="flex items-center gap-2 rounded-full bg-card/95 backdrop-blur border-2 border-primary/40 shadow-lg px-4 py-2">
                    <MapPin className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-sm font-bold text-foreground truncate">
                      {BUSINESS_NAME}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-card border-t flex justify-center">
                <Button asChild size="lg" className="gap-2">
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Abrir en Google Maps
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
