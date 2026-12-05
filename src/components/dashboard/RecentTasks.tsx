
import Link from "next/link";
import { CalendarDays } from "lucide-react";

import EmptyState from "@/components/ui/EmptyState";

export interface RecentTaskItem {
  _id: string;
  title: string;
  status: "Todo" | "In Progress" | "Completed";
  priority: "Low" | "Medium" | "High";
  createdAt: string | null;
}

interface RecentTasksProps {
  tasks: RecentTaskItem[];
}

const statusStyles = {
  Todo: "bg-slate-100 text-slate-600",
  "In Progress": "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
};

export default function RecentTasks({ tasks }: RecentTasksProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Recent Tasks
        </h2>

        <Link
          href="/tasks"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          View all
        </Link>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Your recent tasks will appear here once you create them."
        />
      ) : (
        <div className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <Link
              key={task._id}
              href={`/tasks/${task._id}`}
              className="flex flex-col gap-3 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <h3 className="truncate text-sm font-medium text-slate-800">
                  {task.title}
                </h3>

                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <CalendarDays size={13} />
                  {task.createdAt
                    ? new Date(task.createdAt).toLocaleDateString()
                    : "Date unavailable"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[task.status]}`}
                >
                  {task.status}
                </span>

                <span className="text-xs text-slate-500">
                  {task.priority}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
