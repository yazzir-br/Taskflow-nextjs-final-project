
"use client";

import { useEffect, useState } from "react";
import {
  ListTodo,
  CircleDashed,
  Clock,
  CheckCircle2,
} from "lucide-react";

import TaskStatsCard from "./TaskStatsCard";
import RecentTasks, { type RecentTaskItem } from "./RecentTasks";

interface DashboardData {
  statistics: {
    total: number;
    todo: number;
    inProgress: number;
    completed: number;
  };
  recentTasks: RecentTaskItem[];
}

const initialData: DashboardData = {
  statistics: {
    total: 0,
    todo: 0,
    inProgress: 0,
    completed: 0,
  },
  recentTasks: [],
};

export default function DashboardOverview() {
  const [data, setData] = useState<DashboardData>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchDashboard() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/dashboard", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load dashboard."
          );
        }

        setData({
          statistics: result.statistics,
          recentTasks: result.recentTasks,
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => controller.abort();
  }, [retry]);

  const stats = [
    {
      title: "Total Tasks",
      value: data.statistics.total,
      icon: <ListTodo size={20} />,
      iconClassName: "bg-blue-100 text-blue-600",
    },
    {
      title: "Todo",
      value: data.statistics.todo,
      icon: <CircleDashed size={20} />,
      iconClassName: "bg-slate-100 text-slate-600",
    },
    {
      title: "In Progress",
      value: data.statistics.inProgress,
      icon: <Clock size={20} />,
      iconClassName: "bg-amber-100 text-amber-600",
    },
    {
      title: "Completed",
      value: data.statistics.completed,
      icon: <CheckCircle2 size={20} />,
      iconClassName: "bg-green-100 text-green-600",
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 rounded bg-slate-200" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="h-32 rounded-xl bg-slate-200"
            />
          ))}
        </div>

        <div className="h-64 rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-medium text-red-700">
          Unable to load dashboard
        </p>

        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          onClick={() => setRetry((value) => value + 1)}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Overview of your tasks and progress.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <TaskStatsCard key={stat.title} {...stat} />
        ))}
      </div>

      <RecentTasks tasks={data.recentTasks} />
    </div>
  );
}
