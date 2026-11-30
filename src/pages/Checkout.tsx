import { useCart } from "@/contexts/CartContext";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { MessageCircle, Package, Check, ChevronsUpDown, Minus, Plus, Trash2, Truck, ExternalLink, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import { buildOrderSummary, formatCOP, saveLastOrder, SHIPPING_NOTE, shippingLabelFor, shippingNoteFor, shortOrderCode } from "@/lib/order";
import { isCodCity, PAYMENT_METHODS, PRIVACY_VERSION, TERMS_VERSION, WHATSAPP_NUMBER } from "@/data/businessInfo";

const ADDI_TERMS_URL = "https://co.addi.com/tyc-0-interes";

const formSchema = z.object({
  fullName: z.string().trim().min(3, { message: "El nombre debe tener al menos 3 caracteres" }).max(100),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length === 10, { message: "Escribe un celular de 10 dígitos" }),
  address: z.string().trim().min(10, { message: "La dirección debe tener al menos 10 caracteres" }).max(200),
  department: z.string().min(1, { message: "Selecciona un departamento" }),
  city: z.string().min(1, { message: "Selecciona una ciudad" }),
  notes: z.string().max(500).optional(),
  // Autorización obligatoria para gestionar el pedido (Ley 1581 de 2012): la marca la persona
  dataConsent: z.boolean().refine((v) => v, { message: "Necesitamos tu autorización para gestionar el pedido" }),
  // Publicidad: opcional, desmarcada por defecto y separada de la anterior
  acceptsPromotions: z.boolean(),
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

const Checkout = () => {
  const { cart, clearCart, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();
  const [showCODDialog, setShowCODDialog] = useState(false);
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [departmentOpen, setDepartmentOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Identificador del pedido: el mismo en los reintentos, para que el servidor no lo duplique
  const orderRef = useRef(newOrderRef());

  const summary = buildOrderSummary(cart);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      address: "",
      department: "",
      city: "",
      notes: "",
      dataConsent: false,
      acceptsPromotions: false,
      website: "",
    },
  });

  const selectedDepartment = form.watch("department");

  useEffect(() => {
    if (selectedDepartment) {
      const dept = colombianDepartments.find((d) => d.name === selectedDepartment);
      setAvailableCities(dept?.cities || []);
      form.setValue("city", "");
    } else {
      setAvailableCities([]);
    }
  }, [selectedDepartment, form]);

  const requireTerms = () => {
    if (termsAccepted) return true;
    setTermsError(true);
    document.getElementById("terms-acceptance")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  };

  const handleWhatsAppCheckout = () => {
    if (!requireTerms()) return;
    let message = "Hola FerreEcoTools, quiero hacer este pedido:\n\n";
    message += "*PRODUCTOS*\n";
    summary.lines.forEach((line) => {
      message += `• ${line.name}\n  Cantidad: ${line.quantity} × ${formatCOP(line.unitPrice)} = ${formatCOP(line.lineTotal)}\n`;
    });
    message += `\n*RESUMEN*\nProductos: ${formatCOP(summary.subtotal)}\n`;
    if (summary.savings > 0) message += `Ahorro en ofertas (incluido): ${formatCOP(summary.savings)}\n`;
    message += "Transporte: gratis si es en Villavicencio; si es envío nacional, confírmenme el valor de la transportadora\n";
    message += `*Total productos: ${formatCOP(summary.subtotal)}*\n\n`;
    message += `Acepto los Términos y Condiciones (versión ${TERMS_VERSION}) y conozco la Política de Datos (versión ${PRIVACY_VERSION}).`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    toast({
      title: "Abriendo WhatsApp",
      description: "Envía el mensaje para que confirmemos el transporte y el total de tu pedido.",
    });
  };

  const openCODDialog = () => {
    if (!requireTerms()) return;
    setShowCODDialog(true);
  };

  const handleCODSubmit = async (values: FormValues) => {
    if (isSubmitting) return;
    if (values.website) return; // envío automatizado: se ignora en silencio
    setIsSubmitting(true);

    const phoneDigits = values.phone.replace(/\D/g, "");
    const customer = {
      fullName: values.fullName.trim(),
      phone: `+57${phoneDigits}`,
      address: values.address.trim(),
      city: `${values.city}, ${values.department}`,
      notes: values.notes?.trim() || undefined,
    };
    const consent = {
      dataTreatment: true,
      termsAccepted: true,
      marketing: values.acceptsPromotions,
      privacyVersion: PRIVACY_VERSION,
      termsVersion: TERMS_VERSION,
      source: "checkout_contra_entrega",
    };
    const cartWithCategory = cart.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      category: products.find((p) => p.id === item.id)?.category || "General",
    }));
    const cartIds = cart.map((item) => item.id);
    const cartCategories = cartWithCategory.map((item) => item.category);
    const relatedProducts = products
      .filter((p) => cartCategories.includes(p.category) && !cartIds.includes(p.id))
      .slice(0, 3)
      .map((p) => ({ id: p.id, name: p.name, category: p.category }));

    try {
      // 1. Registrar el pedido y la autorización (idempotente por orderRef)
      const saved = await supabase.functions.invoke("save-cod-customer", {
        body: {
          orderRef: orderRef.current,
          customerData: {
            fullName: customer.fullName,
            phone: customer.phone,
            address: customer.address,
            city: customer.city,
            acceptsPromotions: values.acceptsPromotions,
          },
          consent,
          cart: cartWithCategory,
          relatedProducts,
        },
      });
      if (saved.error || saved.data?.success === false) throw saved.error ?? new Error(saved.data?.error);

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
        channel: "contra_entrega",
        customer,
        summary,
        termsVersion: TERMS_VERSION,
        privacyVersion: PRIVACY_VERSION,
        marketingOptIn: values.acceptsPromotions,
      });
      clearCart();
      setShowCODDialog(false);
      navigate("/confirmacion");
    } catch (error) {
      console.error("Error al registrar el pedido:", error);
      toast({
        title: "No pudimos enviar tu pedido",
        description: "Revisa tu conexión e inténtalo de nuevo, o envíalo por WhatsApp. Tu carrito sigue guardado.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return <Navigate to="/carrito" replace />;
  }

  return (
    <div className="min-h-screen py-8 md:py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2 text-center">Revisa y envía tu pedido</h1>
        <p className="text-center text-muted-foreground mb-6 md:mb-8">
          Pago contra entrega en Villavicencio y envíos a toda Colombia. Confirmamos el transporte y el total antes de despachar.
        </p>

        <div className="grid grid-cols-1 gap-6 max-w-xl mx-auto">
          <Card className="rounded-2xl">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">Resumen del pedido</CardTitle>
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
                      <div className="mt-2 flex items-center justify-between gap-3">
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
                          className="h-9 text-muted-foreground hover:text-destructive"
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

              <dl className="space-y-2 text-sm">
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
                  <dt className="text-muted-foreground">Transporte</dt>
                  <dd className="text-right font-medium">Gratis en Villavicencio · nacional según transportadora</dd>
                </div>
              </dl>

              <Separator />

              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-base">Total productos</span>
                <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums">
                  {formatCOP(summary.subtotal)}
                </span>
              </div>

              <div className="flex gap-3 rounded-xl border border-border bg-muted/50 p-3 text-xs text-muted-foreground leading-relaxed">
                <Truck className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                <p>
                  {SHIPPING_NOTE} Medios de pago: {PAYMENT_METHODS.join(", ")} (efectivo solo en
                  Villavicencio).
                </p>
              </div>

              <div
                id="terms-acceptance"
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-3",
                  termsError ? "border-destructive bg-destructive/5" : "border-border",
                )}
              >
                <Checkbox
                  id="accept-terms"
                  checked={termsAccepted}
                  aria-describedby={termsError ? "terms-error" : undefined}
                  onCheckedChange={(v) => {
                    setTermsAccepted(v === true);
                    if (v === true) setTermsError(false);
                  }}
                  className="mt-0.5"
                />
                <div className="text-sm leading-snug">
                  <label htmlFor="accept-terms" className="cursor-pointer">
                    He revisado el pedido y acepto los{" "}
                  </label>
                  <Link to="/terminos" target="_blank" className={linkClass}>
                    Términos y Condiciones
                  </Link>{" "}
                  y la{" "}
                  <Link to="/devoluciones" target="_blank" className={linkClass}>
                    Política de Retracto, Devoluciones y Garantía
                  </Link>
                  .
                  {termsError && (
                    <p id="terms-error" className="mt-1 text-destructive font-medium">
                      Debes aceptar los términos para continuar.
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <Button type="button" size="lg" className="w-full" onClick={openCODDialog}>
                  <Package className="h-5 w-5" />
                  Enviar pedido
                </Button>

                <Button
                  type="button"
                  size="lg"
                  className="w-full bg-[#25D366] hover:bg-[#1FBE5B] text-[#0B2E17] shadow-sm hover:translate-y-0"
                  onClick={handleWhatsAppCheckout}
                >
                  <MessageCircle className="h-5 w-5" />
                  Enviar pedido por WhatsApp
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                Tus datos se tratan según la{" "}
                <Link to="/privacidad" target="_blank" className={linkClass}>
                  Política de Tratamiento de Datos
                </Link>
                .
              </p>
            </CardContent>
          </Card>

          {/* Addi: aún no está integrado como medio de pago */}
          <Card className="rounded-2xl">
            <CardContent className="pt-6 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">Pago en cuotas con Addi</p>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                  Próximamente
                </span>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Todavía no recibimos pagos con Addi en la tienda en línea. Cuando esté disponible, la aprobación, el número
                de cuotas, los intereses y los posibles cargos dependerán de la evaluación y las condiciones de Addi.
              </p>
              <a
                href={ADDI_TERMS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(linkClass, "inline-flex items-center gap-1")}
              >
                Ver términos y condiciones de Addi
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </CardContent>
          </Card>
        </div>

        <Dialog open={showCODDialog} onOpenChange={(open) => !isSubmitting && setShowCODDialog(open)}>
          <DialogContent className="w-[calc(100%-2rem)] rounded-2xl sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Datos de entrega</DialogTitle>
              <DialogDescription>
                Te contactaremos para confirmar el transporte, el medio de pago y el total antes de despachar.
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCODSubmit)} className="space-y-4" noValidate>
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

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dirección de entrega</FormLabel>
                      <FormControl>
                        <Input autoComplete="street-address" placeholder="Calle 123 #45-67, Apto 101" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Departamento</FormLabel>
                      <Popover modal open={departmentOpen} onOpenChange={setDepartmentOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "w-full justify-between h-10 border border-input bg-background px-3.5 font-normal text-foreground shadow-sm hover:bg-background hover:text-foreground hover:border-primary/40 hover:shadow-sm",
                                !field.value && "text-muted-foreground",
                              )}
                            >
                              {field.value || "Selecciona un departamento"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-[var(--radix-popover-trigger-width)] p-0 z-50"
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
                                "w-full justify-between h-10 border border-input bg-background px-3.5 font-normal text-foreground shadow-sm hover:bg-background hover:text-foreground hover:border-primary/40 hover:shadow-sm",
                                !field.value && "text-muted-foreground",
                                !selectedDepartment && "opacity-50 cursor-not-allowed",
                              )}
                            >
                              {field.value || (selectedDepartment ? "Selecciona una ciudad" : "Primero selecciona un departamento")}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-[var(--radix-popover-trigger-width)] p-0 z-50"
                          align="start"
                          onWheel={(e) => e.stopPropagation()}
                          onTouchMove={(e) => e.stopPropagation()}
                        >
                          <Command>
                            <CommandInput placeholder="Buscar ciudad..." />
                            <CommandList className="max-h-[40vh] overscroll-contain [-webkit-overflow-scrolling:touch] [touch-action:pan-y]">
                              <CommandEmpty>No se encontró la ciudad.</CommandEmpty>
                              <CommandGroup>
                                {availableCities.map((city) => (
                                  <CommandItem
                                    key={city}
                                    value={city}
                                    onSelect={() => {
                                      form.setValue("city", city, { shouldValidate: true });
                                      setCityOpen(false);
                                    }}
                                  >
                                    <Check className={cn("mr-2 h-4 w-4", field.value === city ? "opacity-100" : "opacity-0")} />
                                    {city}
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
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notas adicionales (opcional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Instrucciones de entrega, referencias, etc." {...field} />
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

                <div className="rounded-xl border border-border/70 bg-muted/50 p-4 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span>Productos ({summary.itemCount})</span>
                    <span className="font-semibold tabular-nums">{formatCOP(summary.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Transporte</span>
                    <span className="font-medium">{form.watch("city") ? shippingLabelFor(isCodCity(form.watch("city"))) : shippingLabelFor()}</span>
                  </div>
                  <p className="text-xs text-muted-foreground pt-1" aria-live="polite">
                    {form.watch("city")
                      ? shippingNoteFor(isCodCity(form.watch("city")))
                      : "Elige tu ciudad para ver cómo se paga y se entrega tu pedido."}
                  </p>
                </div>

                <FormField
                  control={form.control}
                  name="dataConsent"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start gap-3 space-y-0 rounded-xl border border-border p-3">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} className="mt-0.5" />
                      </FormControl>
                      <div className="space-y-1">
                        <FormLabel className="text-sm font-normal leading-snug cursor-pointer">
                          Autorizo a FerreEcoTools a tratar mis datos (nombre, celular y dirección) para gestionar este
                          pedido, su entrega, garantías y reclamos, según la{" "}
                          <Link to="/privacidad" target="_blank" className={linkClass}>
                            Política de Tratamiento de Datos
                          </Link>
                          . <span className="text-muted-foreground">(Obligatorio)</span>
                        </FormLabel>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="acceptsPromotions"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start gap-3 space-y-0 rounded-xl border border-border p-3">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} className="mt-0.5" />
                      </FormControl>
                      <FormLabel className="text-sm font-normal leading-snug cursor-pointer">
                        Quiero recibir ofertas y beneficios por WhatsApp relacionados con mis compras.{" "}
                        <span className="text-muted-foreground">
                          (Opcional. Puedes comprar sin marcarla y retirarte cuando quieras respondiendo “NO”.)
                        </span>
                      </FormLabel>
                    </FormItem>
                  )}
                />

                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Enviando pedido…
                    </>
                  ) : (
                    "Enviar pedido"
                  )}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Referencia del pedido: {shortOrderCode(orderRef.current)}
                </p>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Checkout;
