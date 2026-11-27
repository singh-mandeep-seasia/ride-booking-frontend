import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useToastStore } from "@/store/toastStore";
import { cn } from "@/utils/cn";

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      {toasts.map((item) => (
        <div
          key={item.id}
          className={cn(
            "flex items-start gap-3 rounded-xl border bg-white p-4 shadow-lg",
            item.variant === "error" && "border-red-200 bg-red-50/95",
            item.variant === "success" && "border-emerald-200 bg-emerald-50/95",
            item.variant === "warning" && "border-amber-200 bg-amber-50/95",
            item.variant === "default" && "border-neutral-200"
          )}
        >
          {item.variant === "success" && (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          )}
          {item.variant === "error" && (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          )}
          {(item.variant === "default" || item.variant === "warning") && (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-neutral-700" />
          )}
          <div className="flex-1 text-sm">
            <p className="font-semibold text-neutral-950">{item.title}</p>
            {item.description && (
              <p className="mt-0.5 text-xs text-neutral-600">{item.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => removeToast(item.id)}
            className="rounded p-0.5 text-neutral-400 hover:text-neutral-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
