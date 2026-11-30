import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LegalSectionProps {
  id?: string;
  title: string;
  highlight?: boolean;
  children: ReactNode;
}

/** Bloque de las páginas legales (términos, devoluciones, privacidad) con ancla para enlazarlo */
export const LegalSection = ({ id, title, highlight, children }: LegalSectionProps) => (
  <Card id={id} className={`mb-6 scroll-mt-24 ${highlight ? "border-primary/50" : ""}`}>
    <CardHeader>
      <CardTitle className="text-lg md:text-xl">{title}</CardTitle>
    </CardHeader>
    <CardContent className="space-y-4 text-muted-foreground leading-relaxed [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 [&_strong]:text-foreground">
      {children}
    </CardContent>
  </Card>
);

export const legalLinkClass = "font-medium text-primary underline underline-offset-2";
