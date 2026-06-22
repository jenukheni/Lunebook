import * as React from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

// Minimal Accordion built without Radix – uses HTML <details> for simplicity
interface AccordionProps {
  type?: "single" | "multiple";
  collapsible?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Accordion({ className, children }: AccordionProps) {
  return <div className={cn("space-y-2", className)}>{children}</div>;
}

interface AccordionItemProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export function AccordionItem({ children, className }: AccordionItemProps) {
  return (
    <details className={cn("group border rounded-xl overflow-hidden", className)}>
      {children}
    </details>
  );
}

interface AccordionTriggerProps {
  children: React.ReactNode;
  className?: string;
}

export function AccordionTrigger({ children, className }: AccordionTriggerProps) {
  return (
    <summary
      className={cn(
        "flex items-center justify-between px-4 py-3 font-medium cursor-pointer list-none hover:bg-muted/50 transition-colors",
        className
      )}
    >
      <span>{children}</span>
      <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 group-open:rotate-180" />
    </summary>
  );
}

interface AccordionContentProps {
  children: React.ReactNode;
  className?: string;
}

export function AccordionContent({ children, className }: AccordionContentProps) {
  return (
    <div className={cn("px-4 pb-4 pt-1 text-sm text-muted-foreground", className)}>
      {children}
    </div>
  );
}
