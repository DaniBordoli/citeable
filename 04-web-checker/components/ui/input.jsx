"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full px-4 py-3 rounded-xl bg-bgsoft border border-bordr text-ink placeholder:text-muted/60 focus:outline-none focus:border-accent transition",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
