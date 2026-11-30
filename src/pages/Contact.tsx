import { Link } from "react-router-dom";
import { Checkbox } from "@/components/ui/checkbox";
import { BUSINESS_HOURS, BUSINESS_HOURS_NOTE, EMAIL, PHONES, PRIVACY_VERSION, WHATSAPP_NUMBER } from "@/data/businessInfo";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, MapPin, Phone, Clock, MessageCircle, Send, Loader2, Camera } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { LocationMap } from "@/components/LocationMap";

const Contact = () => {
  usePageMeta({
    title: "Contacto y tienda física | FerreEcoTools",
    description: "Visítanos en Calle 27B #60BE-18, Barrio La Reliquia, Villavicencio, o escríbenos por WhatsApp al +57 313 790 6406. Atención personalizada en herramientas.",
    path: "/contacto",
  });
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [dataConsent, setDataConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const handleWhatsAppClick = () => {
    const message = encodeURIComponent("¡Hola FerreEcoTools! Estoy interesado en sus productos y quisiera más información.");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank", "noopener,noreferrer");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa nombre, email y mensaje.",
        variant: "destructive",
      });
      return;
    }

    if (!dataConsent) {
      toast({
        title: "Falta tu autorización",
        description: "Marca la casilla de tratamiento de datos para poder responderte.",
        variant: "destructive",
      });
      return;
    }

    if (honeypot) return; // envío automatizado

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.functions.invoke("send-contact-email", {
        body: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || undefined,
          message: formData.message.trim(),
          consent: { dataTreatment: true, privacyVersion: PRIVACY_VERSION, source: "formulario_contacto" },
        },
      });

      if (error) throw error;

      toast({
        title: "¡Mensaje enviado!",
        description: "Gracias por contactarnos. Te responderemos pronto.",
      });

      setFormData({ name: "", email: "", phone: "", message: "" });
      setDataConsent(false);
    } catch (error: any) {
      console.error("Error sending contact email:", error);
      toast({
        title: "Error al enviar",
        description: "No pudimos enviar tu mensaje. Intenta por WhatsApp.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-10 md:py-14">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-4">Contáctanos</h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              Estamos aquí para ayudarte con tus proyectos
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Contact Form */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-primary" />
                  Envíanos un mensaje
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre *</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Tu nombre completo"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="tucorreo@ejemplo.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Teléfono (opcional)</Label>
                    <Input
                      id="phone"
                      name="phone"
                      placeholder="+57 300 123 4567"
                      value={formData.phone}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Mensaje *</Label>
                    <Textarea
                      id="message"
                      name="message"
                      placeholder="¿En qué podemos ayudarte?"
                      rows={4}
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  {/* Campo trampa contra bots: oculto para personas */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label>
                      Sitio web
                      <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                    </label>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-border p-3">
                    <Checkbox
                      id="contact-consent"
                      checked={dataConsent}
                      onCheckedChange={(v) => setDataConsent(v === true)}
                      className="mt-0.5"
                    />
                    <div className="text-sm leading-snug">
                      <label htmlFor="contact-consent" className="cursor-pointer">
                        Autorizo el tratamiento de mis datos para responder este mensaje, según la{" "}
                      </label>
                      <Link to="/privacidad" target="_blank" className="font-medium text-primary underline underline-offset-2">
                        Política de Tratamiento de Datos
                      </Link>
                      . <span className="text-muted-foreground">(Obligatorio)</span>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-5 w-5" />
                        Enviar Mensaje
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <div className="space-y-4">
              {/* WhatsApp */}
              <Card className="rounded-2xl border border-[#25D366]/30 bg-[#25D366]/[0.06] shadow-none">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MessageCircle className="h-5 w-5 text-[#128C4A] dark:text-[#25D366]" />
                    WhatsApp (Respuesta rápida)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    La forma más rápida de comunicarte con nosotros.
                  </p>
                  <Button
                    onClick={handleWhatsAppClick}
                    className="w-full bg-[#25D366] hover:bg-[#1FBE5B] text-[#0B2E17]"
                  >
                    <MessageCircle className="mr-2 h-5 w-5" />
                    Abrir WhatsApp
                  </Button>
                </CardContent>
              </Card>

              {/* Phone */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Phone className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Teléfonos</h3>
                      {PHONES.map((phone) => (
                        <p key={phone}>
                          <a href={`tel:${phone.replace(/s/g, "")}`} className="text-muted-foreground hover:text-primary">
                            {phone}
                          </a>
                        </p>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Email */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Email</h3>
                      <a href={`mailto:${EMAIL}`} className="text-muted-foreground hover:text-primary break-all">
                        {EMAIL}
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Location */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Ubicación</h3>
                      <p className="text-muted-foreground">Calle 27B #60BE-18, Manzana 79 Casa 7</p>
                      <p className="text-muted-foreground">Barrio La Reliquia</p>
                      <p className="text-muted-foreground">Villavicencio, Meta, Colombia</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Hours */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Horario de Atención</h3>
                      {BUSINESS_HOURS.map((h) => (
                        <p key={h.days} className="text-muted-foreground">
                          {h.days}: {h.hours}
                        </p>
                      ))}
                      <p className="mt-1 text-xs text-muted-foreground">{BUSINESS_HOURS_NOTE}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Espacio reservado para fotos reales de la tienda (no se usan fotos de relleno) */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Camera className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Nuestra tienda</h3>
                      <p className="text-muted-foreground">
                        Muy pronto: fotos reales de nuestro local y del equipo FerreEcoTools.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <LocationMap />
    </div>
  );
};

export default Contact;
