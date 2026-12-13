import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Shield, Truck, Banknote, Clock, MapPin, Zap, Wrench, Hammer, Ruler, HardHat, Link2, Droplets, CookingPot, type LucideIcon } from "lucide-react";
import { BestSellers } from "@/components/BestSellers";
import { FeaturedProducts } from "@/components/FeaturedProducts";
import { products, categories } from "@/data/products";
import { useMemo } from "react";
import { getWebpSrc } from "@/lib/imageSrc";
import { HeroWrench } from "@/components/HeroWrench";
import { HomeLocationMap } from "@/components/HomeLocationMap";
import { GoogleReviews } from "@/components/GoogleReviews";

const categoryIcons: Record<string, LucideIcon> = {
  "Herramientas Manuales": Hammer,
  "Herramientas Eléctricas": Zap,
  "Sujeción": Link2,
  "Medición": Ruler,
  "Seguridad": HardHat,
  "Bombas e Hidrolavadoras": Droplets,
  "Hogar": CookingPot,
};

const Home = () => {
  // Categorías con su número real de productos y una foto representativa
  const categoryCards = useMemo(
    () =>
      categories.map((name) => {
        const items = products.filter((p) => p.category === name);
        const cover = items.find((p) => p.image && (p.image.startsWith("/") || p.image.startsWith("http")));
        return { name, count: items.length, cover: cover?.image };
      }),
    [],
  );

  // Mensajes verificables: cada uno corresponde a una condición publicada en Términos o Devoluciones
  const features: { icon: LucideIcon; title: string; text: string; to?: string }[] = [
    { icon: Truck, title: "Envío gratis en Villavicencio", text: "Resto del país: según destino, peso y tamaño" },
    { icon: Shield, title: "Garantía legal", text: "Respondemos como vendedor", to: "/devoluciones#garantia" },
    { icon: Banknote, title: "Contra entrega en Villavicencio", text: "Efectivo, Nequi, Daviplata, Bancolombia, Bre-B" },
    { icon: MapPin, title: "Tienda física", text: "Villavicencio, Meta", to: "/contacto" },
  ];

  // Mayor descuento real del catálogo (no un valor fijo)
  const maxDiscount = Math.max(
    0,
    ...products
      .filter((p) => p.isOnSale && p.originalPrice && p.originalPrice > p.price)
      .map((p) => Math.round(((p.originalPrice! - p.price) / p.originalPrice!) * 100)),
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-ink pt-6 pb-14 md:pt-16 md:pb-28">
        {/* Soft brand glow */}
        <div className="pointer-events-none absolute -top-32 -right-32 h-[28rem] w-[28rem] rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-[24rem] w-[24rem] rounded-full bg-secondary/10 blur-3xl" />

        {/* Geometric pattern using primary color */}
        <div className="absolute inset-0 opacity-[0.05]">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, hsl(30 100% 50%) 1px, transparent 0)`,
            backgroundSize: '32px 32px',
          }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 sm:gap-10 lg:gap-16 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              {/* Urgency Badge */}
              <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 mb-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-700">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                <Clock className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs sm:text-sm font-semibold text-primary">¡Ofertas especiales en herramientas!</span>
              </div>

              <h1 className="font-display text-[1.9rem] leading-[1.1] sm:text-5xl lg:text-6xl font-extrabold mb-3 sm:mb-5 text-ink-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 duration-1000">
                Compra <span className="text-primary">herramientas profesionales</span> con garantía
              </h1>

              <p className="text-base sm:text-lg md:text-xl leading-relaxed mb-5 sm:mb-8 text-ink-foreground/75 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-5 duration-1000 delay-150 max-w-xl mx-auto lg:mx-0">
                Taladros, pulidoras, pistolas de pintura y más. Pago contra entrega en Villavicencio y envíos a toda Colombia.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 duration-1000 delay-300">
                <Button size="lg" className="shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30" asChild>
                  <Link to="/tienda">
                    Ver productos
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border border-ink-foreground/25 bg-ink-foreground/5 text-ink-foreground hover:bg-ink-foreground/10 hover:border-ink-foreground/35 hover:text-ink-foreground hover:shadow-none" asChild>
                  <Link to="/ofertas">
                    <Zap className="h-5 w-5 text-secondary" />
                    Ofertas activas
                  </Link>
                </Button>
              </div>

              {/* Datos verificables (desde tablet; en celular están en la franja de abajo) */}
              <div className="mt-8 hidden sm:flex flex-wrap justify-center lg:justify-start gap-x-5 gap-y-2 text-sm text-ink-foreground/80">
                <div className="flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-primary" />
                  <span className="font-medium">Pago contra entrega</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <span className="font-medium">Garantía legal</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium">Tienda en Villavicencio</span>
                </div>
              </div>
            </div>

            {/* Llave mixta horizontal formada por productos reales: en celular va debajo de los botones */}
            <div className="relative pb-3 md:pb-0">
              <HeroWrench>
                {/* Insignia con el mayor descuento real del catálogo */}
                {maxDiscount > 0 && (
                <div className="relative z-30 mx-auto mt-3 w-fit rounded-full bg-secondary px-3 py-1.5 md:absolute md:bottom-0 md:left-1/2 md:mt-0 md:-translate-x-1/2 text-secondary-foreground shadow-xl shadow-black/30 ring-4 ring-ink xl:px-4 xl:py-2">
                  <div className="flex items-center gap-1.5 xl:gap-2">
                    <Zap className="h-3.5 w-3.5 xl:h-4 xl:w-4" aria-hidden="true" />
                    <span className="whitespace-nowrap text-xs font-bold">Hasta {maxDiscount}% OFF</span>
                  </div>
                </div>
                )}
              </HeroWrench>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 -mt-8 md:-mt-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 rounded-2xl border border-border/70 bg-card shadow-xl shadow-black/[0.06] overflow-hidden">
            {features.map(({ icon: Icon, title, text, to }, i) => {
              const cellClass = `flex flex-row items-center gap-3 sm:gap-4 p-3 sm:p-6 ${
                  i % 2 === 1 ? "border-l border-border/60" : ""
                } ${i >= 2 ? "border-t lg:border-t-0 border-border/60" : ""} ${i === 2 ? "lg:border-l" : ""}`;
              const content = (
                <>
                  <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-sm sm:text-base leading-tight">{title}</h2>
                    <p className="hidden sm:block text-xs sm:text-sm text-muted-foreground mt-0.5">{text}</p>
                  </div>
                </>
              );
              return to ? (
                <Link
                  key={title}
                  to={to}
                  className={`${cellClass} transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring`}
                >
                  {content}
                </Link>
              ) : (
                <div key={title} className={cellClass}>
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <BestSellers />

      {/* Categories */}
      <section className="pt-16 md:pt-24" aria-labelledby="home-categories">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between gap-6 mb-6 md:mb-8">
            <h2 id="home-categories" className="font-display text-[1.75rem] leading-tight sm:text-3xl md:text-4xl font-extrabold">
              Categorías
            </h2>
            <Link to="/tienda" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:text-primary">
              Ver Todos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {categoryCards.map(({ name, count, cover }, i) => {
              const Icon = categoryIcons[name] ?? Wrench;
              const wide = i === categoryCards.length - 1 && categoryCards.length % 2 === 1;
              return (
                <Link
                  key={name}
                  to={`/tienda?category=${encodeURIComponent(name)}`}
                  className={`group relative flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-soft transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-primary/30 hover:shadow-soft-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                    wide ? "col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <div className={`relative overflow-hidden bg-muted/50 dark:bg-white ${wide ? "aspect-[8/3] sm:aspect-[4/3]" : "aspect-[4/3]"}`}>
                    {cover && (
                      <img
                        src={getWebpSrc(cover, 400)}
                        alt=""
                        width={400}
                        height={300}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain p-3 mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                    )}
                    <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-background/90 text-primary shadow-sm ring-1 ring-border/60 backdrop-blur-sm transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:ring-primary">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3 sm:p-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-sm sm:text-base font-bold leading-tight">{name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                        {count} {count === 1 ? "producto" : "productos"}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <FeaturedProducts />

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-12 sm:px-12 md:py-16 text-center">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-primary/30 blur-3xl" />
            <div className="relative">
              <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
                <Wrench className="h-6 w-6" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-ink-foreground mb-4">
                ¿Necesitas asesoría para tu proyecto?
              </h2>
              <p className="text-base sm:text-lg text-ink-foreground/75 mb-8 max-w-2xl mx-auto leading-relaxed">
                Escríbenos por WhatsApp o visítanos en la tienda y te ayudamos a elegir la herramienta adecuada
              </p>
              <Button size="lg" variant="secondary" asChild>
                <Link to="/contacto">
                  Contáctanos Ahora
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Ubicación */}
      <HomeLocationMap />

      {/* Reseñas del local en Google (justo encima del pie de página) */}
      <GoogleReviews />
    </div>
  );
};

export default Home;
