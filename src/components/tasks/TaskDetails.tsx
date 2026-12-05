
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import FileUploader from "@/components/attachments/FileUploader";
import AttachmentList from "@/components/attachments/AttachmentList";

interface TaskDetailsData {
  _id: string;
  title: string;
  description: string;
  status: "Todo" | "In Progress" | "Completed";
  priority: "Low" | "Medium" | "High";
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
  attachments?: {
    name: string;
    url: string;
    key: string;
    size: number;
    type: string;
  }[];
}

interface TaskDetailsProps {
  taskId: string;
}

interface TaskResponse {
  task: TaskDetailsData;
  message?: string;
}

const statusStyles: Record<TaskDetailsData["status"], string> = {
  Todo: "bg-slate-100 text-slate-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
};

const priorityStyles: Record<TaskDetailsData["priority"], string> = {
  Low: "bg-green-50 text-green-700",
  Medium: "bg-amber-50 text-amber-700",
  High: "bg-red-50 text-red-700",
};

function formatDate(value?: string | null) {
  if (!value) return "Not set";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function TaskDetails({ taskId }: TaskDetailsProps) {
  const router = useRouter();

  const [task, setTask] = useState<TaskDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadTask() {
      try {
        setLoading(true);
        setError(null);
        setNotFound(false);

        const response = await fetch(`/api/tasks/${taskId}`);
        const data = (await response.json()) as TaskResponse;

        if (response.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Failed to load task.");
        }

        if (!cancelled) setTask(data.task);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadTask();

    return () => {
      cancelled = true;
    };
  }, [taskId, retryCount]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      });

      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete task.");
      }

      toast.success(data.message || "Task deleted successfully.");
      router.push("/tasks");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete task."
      );
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Loading task...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          Task not found
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          This task may have been deleted or you may not have access to it.
        </p>
        <Link
          href="/tasks"
          className="mt-5 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Back to Tasks
        </Link>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="space-y-4 rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="text-sm text-red-700">
          {error || "Unable to display this task."}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
          <Link
            href="/tasks"
            className="text-sm font-semibold text-slate-700 underline"
          >
            Back to Tasks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            href="/tasks"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Tasks
          </Link>

          <h1 className="mt-4 break-words text-2xl font-bold text-slate-900">
            {task.title}
          </h1>
        </div>

        <div className="flex shrink-0 gap-2">
          <Link
            href={`/tasks/${taskId}?edit=true`}
            className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
          >
            Edit
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-sm font-semibold text-slate-900">
          Task details
        </h2>

        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[task.status]}`}
          >
            {task.status}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${priorityStyles[task.priority]}`}
          >
            {task.priority} Priority
          </span>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-medium text-slate-700">
            Description
          </h3>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
            {task.description || "No description provided."}
          </p>
        </div>

        <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-500">Due date</p>
            <p className="mt-1 text-sm text-slate-800">
              {formatDate(task.dueDate)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Created</p>
            <p className="mt-1 text-sm text-slate-800">
              {formatDate(task.createdAt)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Last updated
            </p>
            <p className="mt-1 text-sm text-slate-800">
              {formatDate(task.updatedAt)}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-semibold text-slate-900">Attachments</h2>

        <AttachmentList attachments={task.attachments ?? []} />

        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Upload files
          </h3>

          <FileUploader
            taskId={taskId}
            onUploadComplete={() =>
              setRetryCount((count) => count + 1)
            }
          />
        </div>
      </section>
    </div>
  );
}
