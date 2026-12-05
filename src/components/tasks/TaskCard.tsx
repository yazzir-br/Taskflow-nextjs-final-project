
import Link from "next/link";
import type { TaskItem } from "@/hooks/useTasks";

interface TaskCardProps {
  task: TaskItem;
  onDelete: (id: string) => void;
  deleting: boolean;
}

const statusStyles: Record<TaskItem["status"], string> = {
  Todo: "bg-slate-100 text-slate-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
};

const priorityStyles: Record<TaskItem["priority"], string> = {
  Low: "text-green-600",
  Medium: "text-amber-600",
  High: "text-red-600",
};

export default function TaskCard({
  task,
  onDelete,
  deleting,
}: TaskCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold text-slate-900">
            {task.title}
          </h3>

          <p className="mt-2 line-clamp-2 text-sm text-slate-500">
            {task.description || "No description provided."}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[task.status]}`}
            >
              {task.status}
            </span>

            <span className={`text-xs font-semibold ${priorityStyles[task.priority]}`}>
              {task.priority} Priority
            </span>
          </div>

          {task.dueDate && (
            <p className="mt-3 text-xs text-slate-500">
              Due: {new Date(task.dueDate).toLocaleDateString()}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/tasks/${task._id}`}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View
          </Link>

          <Link
            href={`/tasks/${task._id}?edit=true`}
            className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
          >
            Edit
          </Link>

          <button
            type="button"
            disabled={deleting}
            onClick={() => onDelete(task._id)}
            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </article>
  );
}
