import { SmartImage } from "@/components/SmartImage";

interface ProductCardImageProps {
  src: string;
  alt: string;
  sizes: string;
}

/**
 * Foto de tarjeta que llena el cuadro sin recortar el producto ni dejar franjas.
 * - Detrás: la misma foto ampliada y desenfocada cubre todo el cuadro (mismo archivo, sin descarga extra).
 * - Delante: la foto completa con object-contain, a su resolución original.
 * Las fotos cuadradas se ven exactamente igual que antes.
 */
export const ProductCardImage = ({ src, alt, sizes }: ProductCardImageProps) => (
  <>
    <SmartImage
      src={src}
      alt=""
      aria-hidden="true"
      sizes={sizes}
      className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-xl opacity-70 pointer-events-none"
    />
    <SmartImage
      src={src}
      alt={alt}
      sizes={sizes}
      className="relative w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-105"
    />
  </>
);
