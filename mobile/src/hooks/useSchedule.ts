import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { scheduleApi } from "../api/schedule.api";
import { addDays, todayKey } from "../utils/schedule";

// everything from 30 days ago to one year ahead
export const useScheduleItems = () => {
  const from = addDays(todayKey(), -30);
  const to = addDays(todayKey(), 365);
  return useQuery({ queryKey: ["schedule", from, to], queryFn: () => scheduleApi.list(from, to) });
};

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["schedule"] });
}

export function useCreateSchedule() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: scheduleApi.create, onSuccess: invalidate });
}

export function useUpdateSchedule() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: scheduleApi.update, onSuccess: invalidate });
}

export function useDeleteSchedule() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: scheduleApi.remove, onSuccess: invalidate });
}