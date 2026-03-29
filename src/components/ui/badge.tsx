import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:   "bg-secondary text-secondary-foreground border-border",
        // Status ofert
        new:       "bg-sky-500/10     text-sky-400     border-sky-500/20",
        analyzing: "bg-amber-500/10   text-amber-400   border-amber-500/20",
        hot:       "bg-orange-500/10  text-orange-400  border-orange-500/20",
        passed:    "bg-muted          text-muted-foreground border-border",
        closed:    "bg-purple-500/10  text-purple-400  border-purple-500/20",
        // Rekomendacje / alerty
        success:   "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
        info:      "bg-primary/10     text-primary     border-primary/20",
        warning:   "bg-amber-500/15   text-amber-300   border-amber-500/30",
        danger:    "bg-destructive/15 text-destructive border-destructive/30",
        // Akcent AI
        ai:        "bg-accent/15      text-accent      border-accent/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
