import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, Sparkles } from "lucide-react";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-center"
      duration={2000}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-gradient-to-r group-[.toaster]:from-card group-[.toaster]:to-primary/5 group-[.toaster]:text-foreground group-[.toaster]:border group-[.toaster]:border-primary/20 group-[.toaster]:shadow-xl group-[.toaster]:shadow-primary/10 group-[.toaster]:rounded-2xl group-[.toaster]:py-4 group-[.toaster]:px-5 group-[.toaster]:backdrop-blur-xl group-[.toaster]:animate-fade-in",
          description: "group-[.toast]:text-muted-foreground group-[.toast]:text-sm",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:font-semibold group-[.toast]:rounded-full group-[.toast]:px-4",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground group-[.toast]:font-medium group-[.toast]:rounded-full",
          success: "group-[.toaster]:border-success/30 group-[.toaster]:from-card group-[.toaster]:to-success/10",
          error: "group-[.toaster]:border-destructive/30 group-[.toaster]:from-card group-[.toaster]:to-destructive/10",
          warning: "group-[.toaster]:border-warning/30 group-[.toaster]:from-card group-[.toaster]:to-warning/10",
          info: "group-[.toaster]:border-primary/30 group-[.toaster]:from-card group-[.toaster]:to-primary/10",
        },
      }}
      icons={{
        success: <CheckCircle2 className="w-5 h-5 text-success drop-shadow-sm" />,
        error: <AlertCircle className="w-5 h-5 text-destructive drop-shadow-sm" />,
        warning: <AlertTriangle className="w-5 h-5 text-warning drop-shadow-sm" />,
        info: <Sparkles className="w-5 h-5 text-primary drop-shadow-sm" />,
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
