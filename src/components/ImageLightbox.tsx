import { useCallback, useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { getWebpSrc } from "@/lib/imageSrc";

interface ImageLightboxProps {
  images: string[];
  index: number;
  onIndexChange: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  alt: string;
}

const isImageUrl = (img: string) => img.startsWith("/") || img.startsWith("http");

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const STEP = 1.5;
const DOUBLE_TAP_SCALE = 2.5;
const SWIPE_DISTANCE = 50;
const TAP_SLOP = 10;
const DOUBLE_TAP_MS = 300;

type Point = { x: number; y: number };
interface View {
  scale: number;
  x: number;
  y: number;
}
const RESET: View = { scale: 1, x: 0, y: 0 };

const clampNum = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/**
 * Visor ampliado de fotos de producto.
 * - Táctil: pellizcar acerca/aleja; con la foto ampliada, arrastrar con un dedo la desplaza
 *   (sin cambiar la escala); al soltar se conservan posición y escala; doble toque alterna
 *   entre vista completa y ampliada. Sin ampliar, deslizar en horizontal cambia de foto.
 * - Ratón: lupa que sigue al puntero (clic para activar/desactivar).
 * - Teclado: ← / → cambian de foto, + / − acercan y alejan, 0 restablece, Esc cierra.
 * - El desplazamiento se limita para que la foto nunca salga del área visible.
 * - Fuera del visor se conserva el zoom normal del navegador (solo el visor usa touch-action: none).
 */
export const ImageLightbox = ({ images, index, onIndexChange, open, onOpenChange, alt }: ImageLightboxProps) => {
  const [view, setView] = useState<View>(RESET);
  const [animate, setAnimate] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<View>(RESET);
  const count = images.length;
  const current = images[index] ?? images[0];

  // Gestos activos
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<{
    kind: "none" | "pan" | "pinch" | "swipe";
    start: Point;
    startView: View;
    startDist: number;
    moved: boolean;
  }>({ kind: "none", start: { x: 0, y: 0 }, startView: RESET, startDist: 0, moved: false });
  const lastTap = useRef<{ t: number; p: Point } | null>(null);
  const mouseLens = useRef(false);

  // Recuerda qué elemento abrió el visor para devolverle el foco al cerrar
  const lastFocus = useRef<HTMLElement | null>(null);

  const commit = useCallback((next: View, withAnimation: boolean) => {
    viewRef.current = next;
    setAnimate(withAnimation);
    setView(next);
  }, []);

  /** Límite del desplazamiento según el tamaño real de la foto dentro del marco */
  const clampView = useCallback(
    (v: View): View => {
      const frame = frameRef.current?.getBoundingClientRect();
      const scale = clampNum(v.scale, MIN_SCALE, MAX_SCALE);
      if (!frame || scale <= 1) return { scale: Math.max(scale, 1), x: 0, y: 0 };
      let imgW = frame.width;
      let imgH = frame.height;
      if (natural && natural.w > 0 && natural.h > 0) {
        const ratio = natural.w / natural.h;
        imgW = Math.min(frame.width, frame.height * ratio);
        imgH = Math.min(frame.height, frame.width / ratio);
      }
      const maxX = Math.max(0, (imgW * scale - frame.width) / 2);
      const maxY = Math.max(0, (imgH * scale - frame.height) / 2);
      return { scale, x: clampNum(v.x, -maxX, maxX), y: clampNum(v.y, -maxY, maxY) };
    },
    [natural],
  );

  /** Escala alrededor de un punto de la pantalla: ese punto queda fijo bajo el dedo o el cursor */
  const zoomAround = useCallback(
    (from: View, nextScale: number, focus: Point | null): View => {
      const frame = frameRef.current?.getBoundingClientRect();
      const scale = clampNum(nextScale, MIN_SCALE, MAX_SCALE);
      if (!frame) return { ...from, scale };
      const center = { x: frame.left + frame.width / 2, y: frame.top + frame.height / 2 };
      const p = focus ?? center;
      // Punto de la foto (sin escalar) que está bajo p
      const qx = (p.x - center.x - from.x) / from.scale;
      const qy = (p.y - center.y - from.y) / from.scale;
      return clampView({ scale, x: p.x - center.x - scale * qx, y: p.y - center.y - scale * qy });
    },
    [clampView],
  );

  // Cambiar de foto, abrir o cerrar restablece posición y escala
  useEffect(() => {
    pointers.current.clear();
    gesture.current.kind = "none";
    lastTap.current = null;
    mouseLens.current = false;
    viewRef.current = RESET;
    setView(RESET);
    setLoaded(false);
    setNatural(null);
  }, [index, open]);

  // Al girar el teléfono o cambiar el tamaño, se recalculan los límites
  useEffect(() => {
    if (!open) return;
    const onResize = () => commit(clampView(viewRef.current), false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, clampView, commit]);

  const go = (delta: number) => {
    if (count < 2) return;
    onIndexChange((index + delta + count) % count);
  };

  const zoomBy = (factor: number) => {
    mouseLens.current = false;
    commit(zoomAround(viewRef.current, viewRef.current.scale * factor, null), true);
  };
  const reset = () => {
    mouseLens.current = false;
    commit(RESET, true);
  };

  /** Lupa de ratón: la parte de la foto bajo el cursor ocupa la misma posición relativa */
  const lensTo = (p: Point, scale: number) => {
    const frame = frameRef.current?.getBoundingClientRect();
    if (!frame) return;
    const dx = p.x - (frame.left + frame.width / 2);
    const dy = p.y - (frame.top + frame.height / 2);
    commit(clampView({ scale, x: (1 - scale) * dx, y: (1 - scale) * dy }), false);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      if (e.button !== 0) return;
      const p = { x: e.clientX, y: e.clientY };
      if (viewRef.current.scale > 1) {
        mouseLens.current = false;
        commit(RESET, true);
      } else {
        mouseLens.current = true;
        setAnimate(true);
        lensTo(p, DOUBLE_TAP_SCALE);
      }
      return;
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* algunos navegadores no permiten capturar el puntero: el gesto sigue funcionando */
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const g = gesture.current;
    if (pts.length >= 2) {
      g.kind = "pinch";
      g.startDist = distance(pts[0], pts[1]) || 1;
      g.start = midpoint(pts[0], pts[1]);
      g.startView = viewRef.current;
      g.moved = true;
    } else {
      g.kind = viewRef.current.scale > 1 ? "pan" : "swipe";
      g.start = { x: e.clientX, y: e.clientY };
      g.startView = viewRef.current;
      g.moved = false;
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      if (mouseLens.current) lensTo({ x: e.clientX, y: e.clientY }, viewRef.current.scale);
      return;
    }
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    if (g.kind === "pinch" && pts.length >= 2) {
      const mid = midpoint(pts[0], pts[1]);
      const scale = g.startView.scale * (distance(pts[0], pts[1]) / g.startDist);
      // Escala alrededor del punto medio inicial y lo desplaza con los dedos
      const zoomed = zoomAround(g.startView, scale, g.start);
      commit(clampView({ ...zoomed, x: zoomed.x + mid.x - g.start.x, y: zoomed.y + mid.y - g.start.y }), false);
      return;
    }
    const dx = e.clientX - g.start.x;
    const dy = e.clientY - g.start.y;
    if (Math.hypot(dx, dy) > TAP_SLOP) g.moved = true;
    if (g.kind === "pan") {
      // Arrastrar solo desplaza: la escala no cambia
      commit(clampView({ scale: g.startView.scale, x: g.startView.x + dx, y: g.startView.y + dy }), false);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    const had = pointers.current.delete(e.pointerId);
    if (!had) return;
    const g = gesture.current;
    const remaining = [...pointers.current.values()];

    if (g.kind === "pinch") {
      if (remaining.length === 1) {
        // Queda un dedo: continúa como arrastre desde la posición actual
        g.kind = viewRef.current.scale > 1 ? "pan" : "none";
        g.start = remaining[0];
        g.startView = viewRef.current;
      } else if (remaining.length === 0) {
        g.kind = "none";
        lastTap.current = null;
        if (viewRef.current.scale < 1.05) commit(RESET, true);
      }
      return;
    }
    if (remaining.length > 0) return;

    const dx = e.clientX - g.start.x;
    const dy = e.clientY - g.start.y;
    const kind = g.kind;
    g.kind = "none";

    if (e.type === "pointercancel") return;

    // Deslizar en horizontal sin ampliar: cambia de foto
    if (kind === "swipe" && Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.2) {
      lastTap.current = null;
      go(dx < 0 ? 1 : -1);
      return;
    }

    // Toque: el doble toque alterna entre vista completa y ampliada
    if (!g.moved) {
      const now = performance.now();
      const p = { x: e.clientX, y: e.clientY };
      const prev = lastTap.current;
      if (prev && now - prev.t < DOUBLE_TAP_MS && distance(prev.p, p) < 30) {
        lastTap.current = null;
        if (viewRef.current.scale > 1) commit(RESET, true);
        else commit(zoomAround(viewRef.current, DOUBLE_TAP_SCALE, p), true);
      } else {
        lastTap.current = { t: now, p };
      }
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomBy(STEP);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      zoomBy(1 / STEP);
    } else if (e.key === "0") {
      e.preventDefault();
      reset();
    }
  };

  const zoomed = view.scale > 1.001;
  const percent = Math.round(view.scale * 100);

  const controlBtn =
    "flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-95 disabled:opacity-30 disabled:pointer-events-none";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <DialogPrimitive.Content
          onKeyDown={onKeyDown}
          onOpenAutoFocus={() => {
            // Aún no se ha movido el foco al visor: guarda el elemento que lo abrió
            lastFocus.current = document.activeElement as HTMLElement | null;
          }}
          onCloseAutoFocus={(e) => {
            if (lastFocus.current && document.contains(lastFocus.current)) {
              e.preventDefault();
              lastFocus.current.focus();
            }
          }}
          aria-describedby="lightbox-help"
          className="fixed inset-0 z-[60] flex flex-col text-white outline-none overscroll-contain data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
        >
          <DialogPrimitive.Title className="sr-only">{alt}</DialogPrimitive.Title>
          <p id="lightbox-help" className="sr-only">
            Pellizca o usa los botones para acercar y alejar. Con la foto ampliada, arrastra para recorrerla. Doble toque
            para alternar el zoom.
          </p>

          {/* Barra superior: siempre visible y con botones de 48 px */}
          <div className="relative z-10 flex items-center justify-between gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
            <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-medium tabular-nums ring-1 ring-white/15" aria-live="polite">
              {index + 1} / {count}
            </span>
            <div className="flex items-center gap-1.5 sm:gap-2" role="toolbar" aria-label="Controles de zoom">
              <button type="button" className={controlBtn} onClick={() => zoomBy(1 / STEP)} disabled={!zoomed} aria-label="Alejar">
                <ZoomOut className="h-5 w-5" />
              </button>
              <span className="hidden w-12 text-center text-xs tabular-nums text-white/80 sm:inline" aria-live="polite" aria-label={`Zoom ${percent} %`}>
                {percent}%
              </span>
              <button type="button" className={controlBtn} onClick={() => zoomBy(STEP)} disabled={view.scale >= MAX_SCALE} aria-label="Acercar">
                <ZoomIn className="h-5 w-5" />
              </button>
              <button type="button" className={controlBtn} onClick={reset} disabled={!zoomed} aria-label="Restablecer zoom">
                <RotateCcw className="h-5 w-5" />
              </button>
              <DialogPrimitive.Close className={controlBtn} aria-label="Cerrar visor">
                <X className="h-5 w-5" />
              </DialogPrimitive.Close>
            </div>
          </div>

          {/* Imagen */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 py-3 sm:px-20">
            <div
              ref={frameRef}
              className={`relative h-full w-full max-w-5xl overflow-hidden touch-none select-none ${
                zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
              } ${zoomed && !mouseLens.current ? "active:cursor-grabbing" : ""}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onMouseLeave={() => {
                if (mouseLens.current) {
                  mouseLens.current = false;
                  commit(RESET, true);
                }
              }}
            >
              {!loaded && isImageUrl(current) && (
                <div className="absolute inset-0 flex items-center justify-center" role="status" aria-label="Cargando imagen">
                  <span className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white motion-safe:animate-spin" />
                </div>
              )}
              {isImageUrl(current) ? (
                <img
                  key={current}
                  src={getWebpSrc(current, 1200)}
                  alt={`${alt} - imagen ${index + 1}`}
                  onLoad={(e) => {
                    setLoaded(true);
                    setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight });
                  }}
                  onError={(e) => {
                    // Si no existe la variante grande, se usa el original
                    const img = e.currentTarget;
                    if (img.src.indexOf(current) === -1) img.src = current;
                    else setLoaded(true);
                  }}
                  draggable={false}
                  className={`h-full w-full select-none object-contain will-change-transform ${
                    animate ? "transition-[transform,opacity] duration-200 ease-out" : "transition-opacity"
                  } ${loaded ? "opacity-100" : "opacity-0"}`}
                  style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`, transformOrigin: "50% 50%" }}
                />
              ) : (
                <span className="flex h-full items-center justify-center text-[10rem] leading-none">{current}</span>
              )}
            </div>

            {count > 1 && (
              <>
                <button type="button" className={`${controlBtn} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`} onClick={() => go(-1)} aria-label="Imagen anterior">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" className={`${controlBtn} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`} onClick={() => go(1)} aria-label="Imagen siguiente">
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {/* Miniaturas */}
          {count > 1 && (
            <div className="flex justify-center gap-2 overflow-x-auto no-scrollbar px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-6">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onIndexChange(i)}
                  aria-label={`Ver imagen ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white transition-[opacity,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    i === index ? "ring-2 ring-primary opacity-100" : "opacity-50 hover:opacity-90"
                  }`}
                >
                  {isImageUrl(img) ? (
                    <img src={getWebpSrc(img, 400)} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-full w-full object-contain p-0.5" />
                  ) : (
                    <span className="text-2xl">{img}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
