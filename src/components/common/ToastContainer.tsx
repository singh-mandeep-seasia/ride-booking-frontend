import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useToastStore } from "@/store/toastStore";
import { cn } from "@/utils/cn";

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed right-4 top-4 z-[120] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cn(
            "flex items-start gap-3 rounded-xl border bg-white/95 p-4 shadow-xl backdrop-blur-sm transition-all animate-in fade-in slide-in-from-top-2",
            item.variant === "error" && "border-red-200 bg-red-50/95",
            item.variant === "success" && "border-emerald-200 bg-emerald-50/95",
            item.variant === "warning" && "border-amber-200 bg-amber-50/95",
            item.variant === "default" && "border-neutral-200"
          )}
        >
          {item.variant === "success" && (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          )}
          {item.variant === "error" && (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          )}
          {item.variant === "warning" && (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          )}
          {item.variant === "default" && (
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-neutral-700" />
          )}
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold text-neutral-950">{item.title}</p>
            {item.description && (
              <p className="mt-0.5 break-words text-xs text-neutral-600">
                {item.description}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => removeToast(item.id)}
            className="rounded-md p-1 text-neutral-400 transition-colors hover:bg-black/5 hover:text-neutral-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
