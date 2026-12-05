
import Link from "next/link";
import EditTaskForm from "@/components/tasks/EditTaskForm";
import TaskDetails from "@/components/tasks/TaskDetails";

interface TaskDetailsPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
}

export default async function TaskDetailsPage({
  params,
  searchParams,
}: TaskDetailsPageProps) {
  const { id } = await params;
  const { edit } = await searchParams;

  if (edit === "true") {
    return (
      <section className="mx-auto max-w-2xl space-y-6">
        <div>
          <Link
            href={`/tasks/${id}`}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Task Details
          </Link>

          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Edit Task
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update your task details.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <EditTaskForm taskId={id} />
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl">
      <TaskDetails taskId={id} />
    </section>
  );
}
