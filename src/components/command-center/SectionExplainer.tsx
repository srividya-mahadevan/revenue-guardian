import { Card, CardContent } from "@/components/ui/card";
import type { ReactNode } from "react";

interface SectionExplainerProps {
  title: string;
  children: ReactNode;
}

export function SectionExplainer({ title, children }: SectionExplainerProps) {
  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4">
        <p className="text-sm font-semibold">{title}</p>
        <div className="mt-1 text-sm text-muted-foreground leading-relaxed">{children}</div>
      </CardContent>
    </Card>
  );
}