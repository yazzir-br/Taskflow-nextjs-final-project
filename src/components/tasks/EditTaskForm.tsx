
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import {
  createTaskSchema,
  taskStatusSchema,
  taskPrioritySchema,
} from "@/lib/validations/task";

const taskFormSchema = createTaskSchema
  .omit({ dueDate: true })
  .extend({
    dueDate: z
      .string()
      .optional()
      .refine(
        (value) => !value || !Number.isNaN(new Date(value).getTime()),
        "Invalid due date."
      )
      .transform((value) =>
        value ? new Date(value).toISOString() : null
      ),
  });

type FormInput = z.input<typeof taskFormSchema>;
type FormOutput = z.output<typeof taskFormSchema>;

interface EditTaskFormProps {
  taskId: string;
}

interface TaskResponse {
  task: {
    title: string;
    description: string;
    status: FormInput["status"];
    priority: FormInput["priority"];
    dueDate?: string | null;
  };
}

const inputStyles =
  "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function formatDateForInput(date?: string | null) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const localDate = new Date(
    parsedDate.getTime() - parsedDate.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

export default function EditTaskForm({ taskId }: EditTaskFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "Todo",
      priority: "Medium",
      dueDate: "",
    },
  });

  useEffect(() => {
    let cancelled = false;

    async function loadTask() {
      try {
        setLoading(true);
        setLoadError(null);

        const response = await fetch(`/api/tasks/${taskId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load task.");
        }

        if (cancelled) return;

        const result = data as TaskResponse;

        reset({
          title: result.task.title,
          description: result.task.description || "",
          status: result.task.status,
          priority: result.task.priority,
          dueDate: formatDateForInput(result.task.dueDate),
        });
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Failed to load task."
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
  }, [taskId, reset, retryCount]);

  async function onSubmit(values: FormOutput) {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        const fieldErrors = data.errors?.fieldErrors;

        if (fieldErrors) {
          Object.entries(fieldErrors).forEach(([field, messages]) => {
            if (
              ["title", "description", "status", "priority", "dueDate"].includes(field)
            ) {
              setError(field as keyof FormInput, {
                type: "server",
                message:
                  (messages as string[])?.[0] || "Invalid value.",
              });
            }
          });
        }

        toast.error(data.message || "Failed to update task.");
        return;
      }

      toast.success(data.message || "Task updated successfully.");

      router.push("/tasks");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Loading task...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
        <p>{loadError}</p>

        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="font-semibold underline"
        >
          Try again
        </button>

        <button
          type="button"
          onClick={() => router.push("/tasks")}
          className="ml-4 font-semibold underline"
        >
          Back to tasks
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label htmlFor="title" className="mb-2 block text-sm font-medium text-slate-700">
          Title *
        </label>
        <input
          id="title"
          {...register("title")}
          maxLength={200}
          className={inputStyles}
          disabled={isSubmitting}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="mb-2 block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="description"
          {...register("description")}
          rows={4}
          maxLength={5000}
          className={inputStyles}
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="mb-2 block text-sm font-medium text-slate-700">
            Status
          </label>
          <select
            id="status"
            {...register("status")}
            className={inputStyles}
            disabled={isSubmitting}
          >
            {taskStatusSchema.options.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {errors.status && (
            <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="priority" className="mb-2 block text-sm font-medium text-slate-700">
            Priority
          </label>
          <select
            id="priority"
            {...register("priority")}
            className={inputStyles}
            disabled={isSubmitting}
          >
            {taskPrioritySchema.options.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
          {errors.priority && (
            <p className="mt-1 text-sm text-red-600">{errors.priority.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="dueDate" className="mb-2 block text-sm font-medium text-slate-700">
          Due Date
        </label>
        <input
          id="dueDate"
          type="datetime-local"
          {...register("dueDate")}
          className={inputStyles}
          disabled={isSubmitting}
        />
        {errors.dueDate && (
          <p className="mt-1 text-sm text-red-600">{errors.dueDate.message}</p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/tasks")}
          disabled={isSubmitting}
          className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
