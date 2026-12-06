import { api } from "./client";
import type { AppLanguage } from "../types/user";
// import type { DocumentItem, DocumentList } from "../types/document";
import type { DocumentItem, DocumentList, Quota, SlideChunk } from "../types/document";
export type UploadInput = {
  file: { uri: string; name: string; type: string };
  title?: string;
  language: AppLanguage;
  onProgress?: (percent: number) => void;
};

export const documentApi = {
  upload: async ({ file, title, language, onProgress }: UploadInput) => {
    const form = new FormData();
    form.append("file", { uri: file.uri, name: file.name, type: file.type } as any);
    if (title) form.append("title", title);
    form.append("language", language);

    const res = await api.post("/documents", form, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 120000, // uploads on slow networks need more than the default 20s
      transformRequest: (data) => data, // keep React Native's FormData untouched
      onUploadProgress: (e) => {
        if (e.total) onProgress?.(Math.round((e.loaded * 100) / e.total));
      },
    });
    return res.data.data as DocumentItem;
  },
  chunks: async (id: string) =>
    (await api.get(`/documents/${id}/chunks`)).data.data as { items: SlideChunk[] },

  retry: async (id: string) =>
    (await api.post(`/documents/${id}/retry`)).data.data as DocumentItem,
  list: async () => (await api.get("/documents")).data.data as DocumentList,
  quota: async () => (await api.get("/documents/quota")).data.data as Quota,

  generate: async (id: string) =>
    (await api.post(`/documents/${id}/generate`)).data.data as DocumentItem,
  get: async (id: string) => (await api.get(`/documents/${id}`)).data.data as DocumentItem,

  remove: async (id: string) => {
    await api.delete(`/documents/${id}`);
  },
};