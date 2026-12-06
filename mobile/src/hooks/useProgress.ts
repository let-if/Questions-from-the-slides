import { useQuery } from "@tanstack/react-query";
import { progressApi } from "../api/progress.api";

export const useProgress = () => useQuery({ queryKey: ["progress"], queryFn: progressApi.get });