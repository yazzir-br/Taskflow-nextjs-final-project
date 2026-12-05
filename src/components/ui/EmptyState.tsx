
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export default function EmptyState({
  title = "Nothing here yet",
  description = "There is no data to display.",
  icon,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-12 text-center">
      <div className="mb-4 rounded-full bg-slate-100 p-3 text-slate-500">
        {icon ?? <Inbox size={24} aria-hidden="true" />}
      </div>

      <h3 className="text-base font-semibold text-slate-800">{title}</h3>

      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {description}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
