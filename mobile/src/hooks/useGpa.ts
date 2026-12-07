import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { gpaApi } from "../api/gpa.api";
import { useGpaStore } from "../store/gpaStore";

export const useSemesters = () => useQuery({ queryKey: ["gpa", "semesters"], queryFn: gpaApi.list });

export function useGpaScale() {
  const { scale, loaded, hydrate, setScale } = useGpaStore();
  useEffect(() => {
    if (!loaded) hydrate();
  }, [loaded, hydrate]);
  return { scale, setScale };
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["gpa"] });
}

export function useCreateSemester() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: gpaApi.create, onSuccess: invalidate });
}

export function useUpdateSemester() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: gpaApi.update, onSuccess: invalidate });
}

export function useDeleteSemester() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: gpaApi.remove, onSuccess: invalidate });
}