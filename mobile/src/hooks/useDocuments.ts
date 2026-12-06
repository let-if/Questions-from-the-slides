// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// import { documentApi } from "../api/document.api";

// export const useDocuments = () =>
//   useQuery({ queryKey: ["documents"], queryFn: documentApi.list });

// export const useDocument = (id: string) =>
//   useQuery({ queryKey: ["documents", id], queryFn: () => documentApi.get(id) });

// export function useUploadDocument() {
//   const qc = useQueryClient();
//   return useMutation({
//     mutationFn: documentApi.upload,
//     onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
//   });
// }

// export function useDeleteDocument() {
//   const qc = useQueryClient();
//   return useMutation({
//     mutationFn: documentApi.remove,
//     onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
//   });
// }
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { documentApi } from "../api/document.api";
import type { DocumentStatus } from "../types/document";

const ACTIVE: DocumentStatus[] = ["UPLOADED", "PARSING", "GENERATING"];
export const isActive = (s?: DocumentStatus) => !!s && ACTIVE.includes(s);

// polls only while something is still being processed, then stops by itself
export const useDocuments = () =>
  useQuery({
    queryKey: ["documents"],
    queryFn: documentApi.list,
    refetchInterval: (query) =>
      query.state.data?.items.some((d) => isActive(d.status)) ? 3000 : false,
  });

export const useDocument = (id: string) =>
  useQuery({
    queryKey: ["documents", id],
    queryFn: () => documentApi.get(id),
    refetchInterval: (query) => (isActive(query.state.data?.status) ? 2000 : false),
  });

export const useDocumentChunks = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: ["documents", id, "chunks"],
    queryFn: () => documentApi.chunks(id),
    enabled,
  });

export function useUploadDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: documentApi.upload,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
  });
}

export function useDeleteDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: documentApi.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
  });
}

export function useRetryDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: documentApi.retry,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
  });
}
export const useQuota = (enabled: boolean) =>
  useQuery({ queryKey: ["documents", "quota"], queryFn: documentApi.quota, enabled });

export function useGenerateDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: documentApi.generate,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
  });
}