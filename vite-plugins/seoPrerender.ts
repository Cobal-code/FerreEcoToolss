// Al compilar, genera para buscadores y redes sociales:
// - dist/producto/<slug>/index.html: la misma app, pero con título, meta descripción,
//   canónica, Open Graph y datos estructurados (Product) propios de cada producto.
//   Así Google, WhatsApp y Facebook ven la información correcta sin ejecutar JavaScript.
// - dist/sitemap.xml con todas las páginas públicas.
// - dist/_redirects: 301 de las direcciones antiguas (/producto/18) a las nuevas.
// Los datos salen de src/data/products.ts y src/lib/seo.ts, igual que en la web.

import fs from "node:fs";
import path from "node:path";
import { createServer, type Plugin } from "vite";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const setTag = (html: string, pattern: RegExp, replacement: string) => {
  if (!pattern.test(html)) throw new Error(`seoPrerender: no se encontró ${pattern} en index.html`);
  return html.replace(pattern, replacement);
};

const STATIC_PAGES = ["/", "/tienda", "/ofertas", "/contacto", "/terminos", "/privacidad", "/devoluciones"];

export const seoPrerender = (alias: Record<string, string>): Plugin => ({
  name: "ferreecotools-seo-prerender",
  apply: "build",
  async closeBundle() {
    const root = process.cwd();
    const dist = path.join(root, "dist");
    const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

    const server = await createServer({
      configFile: false,
      root,
      logLevel: "silent",
      resolve: { alias },
      server: { middlewareMode: true, hmr: false },
      appType: "custom",
      optimizeDeps: { noDiscovery: true, include: [] },
    });
    try {
      const { products } = await server.ssrLoadModule("/src/data/products.ts");
      const seo = await server.ssrLoadModule("/src/lib/seo.ts");

      // El servidor valida precios con su propio catálogo: debe coincidir con el de la tienda
      const { productCatalog } = await server.ssrLoadModule("/supabase/functions/_shared/products.ts");
      const mismatches: string[] = [];
      for (const p of products) {
        const s = productCatalog.find((x: { id: number }) => x.id === p.id);
        if (!s) mismatches.push(`#${p.id} no existe en el catálogo del servidor`);
        else if (s.price !== p.price || s.category !== p.category || s.stock !== p.stock)
          mismatches.push(`#${p.id} precio/categoría/stock distintos (tienda ${p.price}/${p.category}/${p.stock}, servidor ${s.price}/${s.category}/${s.stock})`);
      }
      for (const s of productCatalog) {
        if (!products.some((p: { id: number }) => p.id === s.id)) mismatches.push(`#${s.id} solo existe en el servidor`);
      }
      if (mismatches.length) {
        throw new Error(
          `Catálogo desincronizado entre src/data/products.ts y supabase/functions/_shared/products.ts:\n- ${mismatches.join("\n- ")}`,
        );
      }
      const today = new Date().toISOString().slice(0, 10);
      const urls: string[] = STATIC_PAGES.map((p) => `${seo.SITE_URL}${p}`);
      const redirects: string[] = [];
      const slugs = new Set<string>();

      for (const product of products) {
        const pagePath: string = seo.getProductPath(product);
        const slug = pagePath.split("/").pop()!;
        if (slugs.has(slug)) throw new Error(`seoPrerender: slug repetido "${slug}"`);
        slugs.add(slug);

        const url = `${seo.SITE_URL}${pagePath}`;
        const title = escapeHtml(seo.getProductTitle(product));
        const description = escapeHtml(seo.getProductDescription(product));
        const image = product.image?.startsWith("/") ? `${seo.SITE_URL}${product.image}` : seo.DEFAULT_IMAGE;
        const jsonLd = {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: seo.getProductDescription(product),
          sku: String(product.id),
          image: (product.images?.length ? product.images : [product.image])
            .filter((i: string) => i.startsWith("/") && !i.endsWith(".svg"))
            .map((i: string) => `${seo.SITE_URL}${i}`),
          category: product.category,
          url,
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "COP",
            price: product.price,
            availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: seo.SITE_NAME },
          },
        };

        let html = template;
        html = setTag(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
        html = setTag(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`);
        html = setTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
        html = setTag(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`);
        html = setTag(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`);
        html = setTag(html, /<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="product" />`);
        html = setTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
        html = setTag(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`);
        html = setTag(html, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${escapeHtml(product.name)}" />`);
        html = setTag(html, /<meta name="twitter:card" content="[^"]*" \/>/, `<meta name="twitter:card" content="summary_large_image" />`);
        html = setTag(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`);
        html = setTag(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${description}" />`);
        html = setTag(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${image}" />`);
        html = setTag(html, /<meta name="twitter:image:alt" content="[^"]*" \/>/, `<meta name="twitter:image:alt" content="${escapeHtml(product.name)}" />`);
        html = html.replace(
          "</head>",
          `  <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>\n  </head>`,
        );

        const dir = path.join(dist, "producto", slug);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
        urls.push(url);
        redirects.push(`/producto/${product.id} ${pagePath} 301`);
      }

      // Productos retirados: sus direcciones (por id y por slug) llevan a la categoría en la tienda
      const { RETIRED_PRODUCT_PATHS } = await server.ssrLoadModule("/src/data/productSlugs.ts");
      for (const r of RETIRED_PRODUCT_PATHS as { id: number; slug: string; to: string }[]) {
        if (products.some((p: { id: number }) => p.id === r.id)) throw new Error(`seoPrerender: #${r.id} figura como retirado pero sigue en el catálogo`);
        redirects.push(`/producto/${r.slug} ${r.to} 301`, `/producto/${r.id} ${r.to} 301`);
      }

      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`),
        "</urlset>",
        "",
      ].join("\n");
      fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);
      fs.writeFileSync(path.join(dist, "_redirects"), `${redirects.join("\n")}\n`);
      console.log(`seoPrerender: ${products.length} páginas de producto, sitemap y redirecciones generados`);
    } finally {
      await server.close();
    }
  },
});
