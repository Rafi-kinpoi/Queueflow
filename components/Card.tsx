import type { HTMLAttributes, ReactNode } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-lg border border-white/10 bg-charcoal/85 p-5 backdrop-blur sm:p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
