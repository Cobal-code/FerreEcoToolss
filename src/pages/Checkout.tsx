import { useCart } from "@/contexts/CartContext";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { MessageCircle, Package, Check, ChevronsUpDown, Minus, Plus, Trash2, Truck, ExternalLink, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { colombianDepartments } from "@/data/colombianLocations";
import { products } from "@/data/products";
import { buildOrderSummary, formatCOP, saveLastOrder, shortOrderCode } from "@/lib/order";
import { orderTotal, quoteShipping, requestTypeFor, shippingExplanation, shippingLabel, type ShippingQuote } from "@/lib/shipping";
import { setShippingDestination, useShippingDestination } from "@/hooks/useShippingDestination";
import { EMAIL, LEGAL_NAME, PAYMENT_METHODS, PRIVACY_VERSION, TERMS_VERSION, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "@/data/businessInfo";
import { ORDER_CONSENT_VERSION } from "@/lib/consent";
import { usePageMeta } from "@/hooks/usePageMeta";

const ADDI_TERMS_URL = "https://co.addi.com/tyc-0-interes";

const formSchema = z.object({
  fullName: z.string().trim().min(3, { message: "Escribe tu nombre (al menos 3 caracteres)" }).max(100),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length === 10, { message: "Escribe un celular de 10 dígitos" }),
  address: z.string().trim().min(10, { message: "Escribe la dirección completa (al menos 10 caracteres)" }).max(200),
  department: z.string().min(1, { message: "Selecciona un departamento" }),
  city: z.string().min(1, { message: "Selecciona una ciudad" }),
  notes: z.string().max(500).optional(),
  // Única casilla obligatoria: términos + datos para gestionar el pedido. Nunca se marca sola.
  consent: z.boolean().refine((v) => v, {
    message: "Para continuar, marca esta casilla. La necesitamos para gestionar y entregar tu pedido.",
  }),
  // Campo trampa contra envíos automatizados: debe quedar vacío
  website: z.string().max(0).optional(),
});

type FormValues = z.infer<typeof formSchema>;

/** UUID v4 del pedido (crypto.randomUUID solo existe en contextos seguros) */
const newOrderRef = (): string => {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

const linkClass = "font-medium text-primary underline underline-offset-2";
const comboClass =
  "w-full justify-between h-10 border border-input bg-background px-3.5 font-normal text-foreground shadow-sm hover:bg-background hover:text-foreground hover:border-primary/40 hover:shadow-sm";

/** Enlace a un documento legal: se abre en otra pestaña para no perder el carrito ni lo escrito */
const DocLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} target="_blank" rel="noopener" className={linkClass}>
    {children}
    <span className="sr-only"> (se abre en otra pestaña)</span>
  </Link>
);

const Checkout = () => {
  usePageMeta({ title: "Finalizar pedido | FerreEcoTools", path: "/checkout" });
  const { cart, clearCart, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [departmentOpen, setDepartmentOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpeningWhatsApp, setIsOpeningWhatsApp] = useState(false);
  // Identificador del pedido: el mismo en los reintentos, para que el servidor no lo duplique
  const orderRef = useRef(newOrderRef());

  const summary = buildOrderSummary(cart);
  const savedDestination = useShippingDestination();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    // El destino elegido en el carrito llega ya seleccionado
    defaultValues: {
      fullName: "",
      phone: "",
      address: "",
      department: savedDestination.department,
      city: savedDestination.city,
      notes: "",
      consent: false,
      website: "",
    },
  });

  const selectedDepartment = form.watch("department");
  const city = form.watch("city");

  // Envío: se recalcula al cambiar destino, productos o cantidades
  const items = cart.map((i) => ({ id: i.id, quantity: i.quantity }));
  const quote = quoteShipping(items, city ? { department: selectedDepartment, city } : null);
  const total = orderTotal(summary.subtotal, quote);
  const requestType = requestTypeFor(quote);

  const prevDepartment = useRef(selectedDepartment);
  useEffect(() => {
    const dept = colombianDepartments.find((d) => d.name === selectedDepartment);
    setAvailableCities(dept?.cities || []);
    // Solo se borra la ciudad si cambió el departamento (no al llegar desde el carrito)
    if (prevDepartment.current !== selectedDepartment) {
      prevDepartment.current = selectedDepartment;
      form.setValue("city", "");
    }
  }, [selectedDepartment, form]);

  useEffect(() => {
    setShippingDestination({ department: selectedDepartment, city });
  }, [selectedDepartment, city]);

  const buildCustomer = (values: FormValues) => ({
    fullName: values.fullName.trim(),
    phone: `+57${values.phone.replace(/\D/g, "")}`,
    address: values.address.trim(),
    city: `${values.city}, ${values.department}`,
    notes: values.notes?.trim() || undefined,
  });

  const consentPayload = {
    accepted: true as const,
    textVersion: ORDER_CONSENT_VERSION,
    termsVersion: TERMS_VERSION,
    privacyVersion: PRIVACY_VERSION,
  };

  // Ruta principal: los datos solo se envían al confirmar con la casilla marcada (validado arriba)
  const handleConfirm = async (values: FormValues) => {
    if (isSubmitting) return;
    if (values.website) return; // envío automatizado: se ignora en silencio
    setIsSubmitting(true);

    const customer = buildCustomer(values);
    const orderQuote = quoteShipping(items, { department: values.department, city: values.city });
    const type = requestTypeFor(orderQuote);
    const cartWithCategory = cart.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      category: products.find((p) => p.id === item.id)?.category || "General",
    }));

    try {
      // 1. Registrar el pedido y la evidencia de la autorización (idempotente por orderRef)
      const saved = await supabase.functions.invoke("save-cod-customer", {
        body: {
          orderRef: orderRef.current,
          customerData: { fullName: customer.fullName, phone: customer.phone, address: customer.address, city: customer.city },
          consent: { ...consentPayload, source: type === "pedido" ? "checkout_pedido" : "checkout_cotizacion" },
          cart: cartWithCategory,
          relatedProducts: [],
          // El servidor recalcula el envío y rechaza el pedido si no coincide con lo mostrado
          shipping: { method: orderQuote.method, cost: orderQuote.cost },
        },
      });
      if (saved.error || saved.data?.success === false) throw saved.error ?? new Error(saved.data?.error);
      const savedQuote: ShippingQuote = saved.data?.shipping ?? orderQuote;

      // 2. Avisar a la tienda (el servidor solo envía un aviso por pedido)
      const emailed = await supabase.functions.invoke("send-order-email", {
        body: {
          orderRef: orderRef.current,
          customerInfo: customer,
          cart: cart.map((item) => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity })),
          total: summary.subtotal,
        },
      });
      if (emailed.error || emailed.data?.success === false) throw emailed.error ?? new Error(emailed.data?.error);

      saveLastOrder({
        orderRef: orderRef.current,
        createdAt: new Date().toISOString(),
        channel: "formulario",
        requestType: type,
        customer,
        summary,
        shipping: savedQuote,
        total: orderTotal(summary.subtotal, savedQuote),
        termsVersion: TERMS_VERSION,
        privacyVersion: PRIVACY_VERSION,
        consentTextVersion: ORDER_CONSENT_VERSION,
      });
      clearCart();
      navigate("/confirmacion");
    } catch (error) {
      console.error("Error al registrar el pedido:", error);
      toast({
        title: type === "pedido" ? "No pudimos registrar tu pedido" : "No pudimos registrar tu solicitud",
        description:
          "No se confirmó nada. Tus datos y tu carrito siguen aquí: inténtalo de nuevo o usa WhatsApp. Si el valor del envío cambió, recarga la página para verlo actualizado.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Ruta WhatsApp: misma casilla y mismos datos. Se registra la evidencia (sin datos personales) y
  // se abre el borrador; el mensaje solo se envía si la persona lo decide en WhatsApp.
  const handleWhatsApp = async (values: FormValues) => {
    if (isOpeningWhatsApp) return;
    if (values.website) return;
    setIsOpeningWhatsApp(true);
    // Se abre la pestaña dentro del clic para que el navegador no la bloquee
    const tab = window.open("about:blank", "_blank");
    if (tab) tab.opener = null;

    const customer = buildCustomer(values);
    const waQuote = quoteShipping(items, { department: values.department, city: values.city });
    const type = requestTypeFor(waQuote);
    const waTotal = orderTotal(summary.subtotal, waQuote);
    const code = shortOrderCode(orderRef.current);
    let message = `Hola FerreEcoTools, ${type === "pedido" ? "quiero hacer este pedido" : "quiero cotizar el envío de este pedido"} (ref. ${code}):\n\n`;
    message += "*PRODUCTOS*\n";
    summary.lines.forEach((line) => {
      message += `• ${line.name}\n  ${line.quantity} × ${formatCOP(line.unitPrice)} = ${formatCOP(line.lineTotal)}\n`;
    });
    message += `\nProductos: ${formatCOP(summary.subtotal)}\n`;
    if (summary.savings > 0) message += `Ahorro en ofertas (incluido): ${formatCOP(summary.savings)}\n`;
    if (waQuote.method === "gratis_local") message += "Envío: gratis (Villavicencio), pago contra entrega\n";
    else if (waQuote.method === "tarifa") message += `Envío: ${formatCOP(waQuote.cost)} (tarifa ${waQuote.configVersion}), pago por transferencia\n`;
    else message += "Envío: por cotizar con la transportadora\n";
    if (waTotal !== null) message += `*Total: ${formatCOP(waTotal)}*\n`;
    message += `\n*ENTREGA*\n${customer.fullName}\n${customer.phone}\n${customer.address}, ${customer.city}\n`;
    if (customer.notes) message += `Notas: ${customer.notes}\n`;
    message += `\nAcepté los Términos (versión ${TERMS_VERSION}) y autoricé el tratamiento de mis datos para gestionar este pedido (versión ${ORDER_CONSENT_VERSION}).`;

    try {
      const res = await supabase.functions.invoke("order-consent", {
        body: { action: "whatsapp_draft", orderRef: orderRef.current, consent: consentPayload, website: values.website || "" },
      });
      if (res.error || res.data?.success === false) throw res.error ?? new Error(res.data?.error);
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      if (tab) tab.location.href = url;
      else window.location.href = url;
      toast({
        title: "Abrimos WhatsApp con tu pedido",
        description: "Revisa el mensaje y envíalo desde WhatsApp. El pedido queda en firme cuando te confirmemos por ese medio.",
      });
    } catch (error) {
      console.error("Error al registrar la autorización:", error);
      tab?.close();
      toast({
        title: "No pudimos abrir el pedido por WhatsApp",
        description: `Inténtalo de nuevo o escríbenos al ${WHATSAPP_DISPLAY}. Tus datos siguen aquí.`,
        variant: "destructive",
      });
    } finally {
      setIsOpeningWhatsApp(false);
    }
  };

  if (cart.length === 0) {
    return <Navigate to="/carrito" replace />;
  }

  const busy = isSubmitting || isOpeningWhatsApp;
  const consentError = form.formState.errors.consent;

  return (
    <div className="min-h-screen py-8 md:py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2 text-center">Finaliza tu pedido</h1>
        <p className="text-center text-muted-foreground mb-6 md:mb-8 max-w-2xl mx-auto">
          Sin crear cuenta. En Villavicencio el envío es gratis y pagas al recibir; para el resto del país el envío se
          calcula según el destino, el peso y el tamaño del paquete.
        </p>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleConfirm)}
            noValidate
            className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start"
          >
            {/* 1. Datos de entrega */}
            <Card className="rounded-2xl">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">1. Datos de entrega</CardTitle>
                <p className="text-sm text-muted-foreground">Solo lo necesario para entregarte el pedido.</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre completo</FormLabel>
                      <FormControl>
                        <Input autoComplete="name" placeholder="Juan Pérez" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Celular (WhatsApp)</FormLabel>
                      <FormControl>
                        <div className="flex">
                          <span className="inline-flex items-center px-3 text-sm border border-r-0 border-input bg-muted rounded-l-lg">
                            +57
                          </span>
                          <Input
                            placeholder="300 123 4567"
                            className="rounded-l-none"
                            inputMode="tel"
                            autoComplete="tel-national"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value.replace(/[^\d\s]/g, ""))}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Departamento</FormLabel>
                        <Popover modal open={departmentOpen} onOpenChange={setDepartmentOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button variant="outline" role="combobox" className={cn(comboClass, !field.value && "text-muted-foreground")}>
                                <span className="truncate">{field.value || "Selecciona"}</span>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[var(--radix-popover-trigger-width)] min-w-[14rem] p-0 z-50"
                            align="start"
                            onWheel={(e) => e.stopPropagation()}
                            onTouchMove={(e) => e.stopPropagation()}
                          >
                            <Command>
                              <CommandInput placeholder="Buscar departamento..." />
                              <CommandList className="max-h-[40vh] overscroll-contain [-webkit-overflow-scrolling:touch] [touch-action:pan-y]">
                                <CommandEmpty>No se encontró el departamento.</CommandEmpty>
                                <CommandGroup>
                                  {colombianDepartments.map((dept) => (
                                    <CommandItem
                                      key={dept.name}
                                      value={dept.name}
                                      onSelect={() => {
                                        form.setValue("department", dept.name, { shouldValidate: true });
                                        setDepartmentOpen(false);
                                      }}
                                    >
                                      <Check className={cn("mr-2 h-4 w-4", field.value === dept.name ? "opacity-100" : "opacity-0")} />
                                      {dept.name}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Ciudad</FormLabel>
                        <Popover modal open={cityOpen} onOpenChange={setCityOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                disabled={!selectedDepartment}
                                className={cn(
                                  comboClass,
                                  !field.value && "text-muted-foreground",
                                  !selectedDepartment && "opacity-50 cursor-not-allowed",
                                )}
                              >
                                <span className="truncate">
                                  {field.value || (selectedDepartment ? "Selecciona" : "Primero el departamento")}
                                </span>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[var(--radix-popover-trigger-width)] min-w-[14rem] p-0 z-50"
                            align="start"
                            onWheel={(e) => e.stopPropagation()}
                            onTouchMove={(e) => e.stopPropagation()}
                          >
                            <Command>
                              <CommandInput placeholder="Buscar ciudad..." />
                              <CommandList className="max-h-[40vh] overscroll-contain [-webkit-overflow-scrolling:touch] [touch-action:pan-y]">
                                <CommandEmpty>No se encontró la ciudad.</CommandEmpty>
                                <CommandGroup>
                                  {availableCities.map((c) => (
                                    <CommandItem
                                      key={c}
                                      value={c}
                                      onSelect={() => {
                                        form.setValue("city", c, { shouldValidate: true });
                                        setCityOpen(false);
                                      }}
                                    >
                                      <Check className={cn("mr-2 h-4 w-4", field.value === c ? "opacity-100" : "opacity-0")} />
                                      {c}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dirección de entrega</FormLabel>
                      <FormControl>
                        <Input autoComplete="street-address" placeholder="Calle 123 #45-67, barrio, apto" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Indicaciones para la entrega (opcional)</FormLabel>
                      <FormControl>
                        <Textarea rows={2} placeholder="Punto de referencia, horario, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Campo trampa: oculto para personas, los bots suelen llenarlo */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>
                    Sitio web
                    <input tabIndex={-1} autoComplete="off" {...form.register("website")} />
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* 2. Resumen y confirmación */}
            <div className="space-y-6 lg:sticky lg:top-28">
              <Card className="rounded-2xl">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">2. Revisa y confirma</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-4" aria-label="Productos del pedido">
                    {summary.lines.map((line) => {
                      const item = cart.find((c) => c.id === line.id)!;
                      return (
                        <li key={line.id} className="text-sm">
                          <div className="flex justify-between gap-4">
                            <span className="min-w-0 font-medium">{line.name}</span>
                            <span className="shrink-0 font-semibold tabular-nums">{formatCOP(line.lineTotal)}</span>
                          </div>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1 rounded-full border border-border bg-background p-0.5">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9 rounded-full"
                                aria-label={`Disminuir cantidad de ${line.name}`}
                                disabled={line.quantity <= 1}
                                onClick={() => updateQuantity(line.id, line.quantity - 1)}
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </Button>
                              <span className="w-8 text-center tabular-nums" aria-live="polite">
                                {line.quantity}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9 rounded-full"
                                aria-label={`Aumentar cantidad de ${line.name}`}
                                disabled={line.quantity >= item.stock}
                                onClick={() => updateQuantity(line.id, line.quantity + 1)}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                            <span className="text-xs text-muted-foreground tabular-nums">{formatCOP(line.unitPrice)} c/u</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-9 px-2 text-muted-foreground hover:text-destructive"
                              onClick={() => removeFromCart(line.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                              Quitar
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <Separator />

                  <dl className="space-y-2 text-sm" aria-live="polite">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Productos ({summary.itemCount})</dt>
                      <dd className="tabular-nums">{formatCOP(summary.subtotal)}</dd>
                    </div>
                    {summary.savings > 0 && (
                      <div className="flex justify-between text-green-700 dark:text-green-400">
                        <dt>Ahorro en ofertas (incluido)</dt>
                        <dd className="tabular-nums">−{formatCOP(summary.savings)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Envío</dt>
                      <dd className="text-right font-medium tabular-nums">{shippingLabel(quote)}</dd>
                    </div>
                  </dl>

                  <Separator />

                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold text-base">
                      {quote.method === "gratis_local"
                        ? "Total a pagar al recibir"
                        : quote.method === "tarifa"
                          ? "Total a pagar"
                          : city
                            ? "Total productos (sin envío)"
                            : "Total productos"}
                    </span>
                    <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums">
                      {formatCOP(total ?? summary.subtotal)}
                    </span>
                  </div>

                  <div className="flex gap-3 rounded-xl border border-border bg-muted/50 p-3 text-xs text-muted-foreground leading-relaxed">
                    <Truck className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                    <p>
                      {shippingExplanation(quote)}{" "}
                      Medios de pago: {PAYMENT_METHODS.join(", ")} (efectivo solo en Villavicencio).
                    </p>
                  </div>

                  {/* Única casilla obligatoria, justo antes del botón final */}
                  <FormField
                    control={form.control}
                    name="consent"
                    render={({ field }) => (
                      <FormItem
                        className={cn(
                          "rounded-xl border p-3 space-y-0",
                          consentError ? "border-destructive bg-destructive/5" : "border-border",
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={(v) => field.onChange(v === true)}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              className="mt-0.5 h-5 w-5"
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal leading-snug cursor-pointer text-foreground">
                            Acepto los <DocLink to="/terminos">Términos y Condiciones</DocLink> y autorizo a{" "}
                            {LEGAL_NAME ?? "FerreEcoTools"} (FerreEcoTools) a tratar mis datos personales para gestionar mi
                            pedido, contactarme sobre él y realizar la entrega, conforme a la{" "}
                            <DocLink to="/privacidad">Política de Tratamiento de Datos</DocLink>.
                          </FormLabel>
                        </div>
                        <FormMessage className="mt-2 pl-8" />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-3">
                    <Button type="submit" size="lg" className="w-full" disabled={busy}>
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Enviando…
                        </>
                      ) : (
                        <>
                          <Package className="h-5 w-5" />
                          {requestType === "pedido" ? "Confirmar pedido" : "Solicitar cotización de envío"}
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      size="lg"
                      variant="outline"
                      className="w-full border-[#1A9E4B] text-[#14753A] hover:bg-[#1A9E4B]/10 hover:text-[#14753A] dark:text-[#4ADE80] dark:hover:text-[#4ADE80]"
                      disabled={busy}
                      onClick={form.handleSubmit(handleWhatsApp)}
                    >
                      {isOpeningWhatsApp ? <Loader2 className="h-5 w-5 animate-spin" /> : <MessageCircle className="h-5 w-5" />}
                      Enviar por WhatsApp en su lugar
                    </Button>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {requestType === "pedido"
                        ? quote.method === "tarifa"
                          ? "Al confirmar registramos tu pedido con este total y te enviamos por WhatsApp los datos para la transferencia."
                          : "Al confirmar registramos tu pedido y te escribimos por WhatsApp para coordinar la entrega."
                        : "Es una solicitud: no es una compra definitiva hasta que aceptes el valor del envío que te enviaremos."}{" "}
                      Referencia: {shortOrderCode(orderRef.current)}.
                    </p>
                  </div>

                  <div className="border-t border-border pt-3 text-xs text-muted-foreground leading-relaxed space-y-1.5">
                    <p>
                      Consulta también la <DocLink to="/devoluciones">Política de Retracto, Devoluciones y Garantía</DocLink>.
                    </p>
                    <p>
                      Puedes conocer, actualizar, rectificar o suprimir tus datos y revocar la autorización escribiendo a{" "}
                      {EMAIL} o al WhatsApp {WHATSAPP_DISPLAY}. <DocLink to="/privacidad#derechos">Tus derechos como titular</DocLink>.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Addi: aún no está integrado como medio de pago */}
              <Card className="rounded-2xl">
                <CardContent className="pt-6 space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">Pago en cuotas con Addi</p>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">Próximamente</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Todavía no recibimos pagos con Addi en la tienda en línea. Cuando esté disponible, la aprobación, las
                    cuotas, los intereses y los cargos dependerán de la evaluación y las condiciones de Addi.
                  </p>
                  <a href={ADDI_TERMS_URL} target="_blank" rel="noopener noreferrer" className={cn(linkClass, "inline-flex items-center gap-1")}>
                    Ver términos y condiciones de Addi
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </CardContent>
              </Card>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default Checkout;
