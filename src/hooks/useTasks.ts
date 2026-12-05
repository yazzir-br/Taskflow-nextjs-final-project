
"use client";

import { useCallback, useEffect, useState } from "react";

export interface TaskItem {
  _id: string;
  title: string;
  description: string;
  status: "Todo" | "In Progress" | "Completed";
  priority: "Low" | "Medium" | "High";
  dueDate?: string;
  createdAt: string;
  updatedAt?: string;
}

interface Pagination {
  total: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface TasksResponse {
  tasks: TaskItem[];
  pagination: Pagination;
}

interface UseTasksOptions {
  search: string;
  status: string;
  priority: string;
  page: number;
}

export function useTasks({
  search,
  status,
  priority,
  page,
}: UseTasksOptions) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (priority) params.set("priority", priority);

      const response = await fetch(`/api/tasks?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load tasks.");
      }

      const result = data as TasksResponse;

      setTasks(result.tasks);
      setPagination(result.pagination);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, priority, page]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  const deleteTask = async (id: string) => {
    const response = await fetch(`/api/tasks/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete task.");
    }

    await fetchTasks();
  };

  return {
    tasks,
    pagination,
    loading,
    error,
    refreshTasks: fetchTasks,
    deleteTask,
  };
}
