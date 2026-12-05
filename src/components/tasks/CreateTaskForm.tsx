
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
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
        (value) =>
          !value || !Number.isNaN(new Date(value).getTime()),
        "Invalid due date."
      )
      .transform((value) =>
        value ? new Date(value).toISOString() : undefined
      ),
  });

type FormInput = z.input<typeof taskFormSchema>;
type FormOutput = z.output<typeof taskFormSchema>;

const inputStyles =
  "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function CreateTaskForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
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

  async function onSubmit(values: FormOutput) {
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) {
          Object.entries(data.errors).forEach(([field, messages]) => {
            if (
              ["title", "description", "status", "priority", "dueDate"].includes(field)
            ) {
              setError(field as keyof FormInput, {
                type: "server",
                message: (messages as string[])?.[0] || "Invalid value.",
              });
            }
          });
        }

        toast.error(data.message || "Failed to create task.");
        return;
      }

      toast.success(data.message || "Task created successfully.");

      router.push("/tasks");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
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
          placeholder="Enter task title"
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
          placeholder="Describe your task..."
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
          {isSubmitting ? "Creating..." : "Create Task"}
        </button>
      </div>
    </form>
  );
}
