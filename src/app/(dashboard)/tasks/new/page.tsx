
import Link from "next/link";
import CreateTaskForm from "@/components/tasks/CreateTaskForm";

export default function NewTaskPage() {
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/tasks"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Tasks
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Create New Task
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Add a new task and organize your work.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <CreateTaskForm />
      </div>
    </section>
  );
}
