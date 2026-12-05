
import { AlertCircle, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import Button from "./Button";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  action?: ReactNode;
}

export default function ErrorState({
  title = "Something went wrong",
  message = "An unexpected error occurred. Please try again.",
  onRetry,
  action,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-red-100 bg-red-50/50 px-6 py-10 text-center"
    >
      <div className="mb-4 rounded-full bg-red-100 p-3 text-red-600">
        <AlertCircle size={24} aria-hidden="true" />
      </div>

      <h3 className="text-base font-semibold text-slate-800">{title}</h3>

      <p className="mt-1 max-w-sm text-sm text-slate-600">{message}</p>

      {action ??
        (onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            leftIcon={<RefreshCw size={14} />}
            className="mt-5"
          >
            Try again
          </Button>
        ))}
    </div>
  );
}
