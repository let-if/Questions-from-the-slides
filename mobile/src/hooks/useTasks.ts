import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { taskApi } from "../api/task.api";
import type { AcademicTask } from "../types/task";

export const useTasks = () => useQuery({ queryKey: ["tasks"], queryFn: taskApi.list });

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["tasks"] });
}

export function useCreateTask() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: taskApi.create, onSuccess: invalidate });
}

export function useUpdateTask() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: taskApi.update, onSuccess: invalidate });
}

export function useDeleteTask() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: taskApi.remove, onSuccess: invalidate });
}

// ticking a task updates the screen instantly, then confirms with the server
export function useToggleTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: taskApi.setCompleted,
    onMutate: async ({ id, completed }) => {
      await qc.cancelQueries({ queryKey: ["tasks"] });
      const previous = qc.getQueryData<{ items: AcademicTask[] }>(["tasks"]);
      if (previous) {
        qc.setQueryData(["tasks"], {
          items: previous.items.map((t) =>
            t.id === id ? { ...t, completedAt: completed ? new Date().toISOString() : null } : t
          ),
        });
      }
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(["tasks"], ctx.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}