import { cn } from "@/lib/utils";

const variants = {
  default: "bg-accent/15 text-accent border-accent/30",
  success: "bg-accent2/15 text-accent2 border-accent2/30",
  danger: "bg-red-500/15 text-red-300 border-red-500/30",
  muted: "border-bordr text-muted",
};

export function Badge({ className, variant = "default", ...props }) {
  return <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", variants[variant], className)} {...props} />;
}
