import { Link } from "react-router-dom";
import { ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GOOGLE_MAPS_URL } from "@/data/businessLocation";

/** Marcador que reemplaza al mapa de Google hasta que la persona decide cargarlo */
export const MapPlaceholder = ({ onAllow }: { onAllow: () => void }) => (
  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
    <MapPin className="h-8 w-8 text-primary" aria-hidden="true" />
    <p className="max-w-sm text-sm text-muted-foreground">
      El mapa lo ofrece Google Maps, que puede usar cookies propias. Cárgalo solo si quieres verlo aquí.{" "}
      <Link to="/privacidad#almacenamiento" className="underline underline-offset-2 hover:text-foreground">
        Más información
      </Link>
    </p>
    <div className="flex flex-wrap justify-center gap-2">
      <Button type="button" size="sm" onClick={onAllow}>
        Cargar mapa
      </Button>
      <Button type="button" size="sm" variant="outline" asChild>
        <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer">
          Abrir en Google Maps
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </Button>
    </div>
  </div>
);
