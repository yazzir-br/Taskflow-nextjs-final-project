
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
}

export default function Loading({
  message = "Loading...",
  size = "md",
  fullScreen = false,
}: LoadingProps) {
  const iconSize = size === "sm" ? 18 : size === "lg" ? 36 : 26;

  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-slate-500",
        fullScreen && "min-h-screen"
      )}
    >
      <LoaderCircle
        size={iconSize}
        className="animate-spin text-blue-600"
        aria-hidden="true"
      />
      <span className="text-sm">{message}</span>
    </div>
  );
}
