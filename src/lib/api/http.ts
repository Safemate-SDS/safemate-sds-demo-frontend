import type { AnalysisResult, Comment, Report, SafeMateApi, SubmitReportInput } from "./types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
  return (await res.json()) as T;
}

/**
 * Spring Boot REST adapter. Swap the export in `src/lib/api/index.ts`
 * from `mockApi` to `httpApi` when connecting to the live backend.
 */
export const httpApi: SafeMateApi = {
  analyzeText: (text) =>
    request<AnalysisResult>("/analyses/text", {
      method: "POST",
      body: JSON.stringify({ text }),
    }),

  analyzeUrl: (url) =>
    request<AnalysisResult>("/analyses/url", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),

  analyzeImage: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request<AnalysisResult>("/analyses/image", {
      method: "POST",
      body: formData,
    });
  },

  getAnalysis: (id) => request<AnalysisResult | null>(`/analyses/${encodeURIComponent(id)}`),
  listHistory: () => request<AnalysisResult[]>("/analyses"),
  listReports: () => request<Report[]>("/reports"),
  getReport: (id) => request<Report | null>(`/reports/${encodeURIComponent(id)}`),
  submitReport: (input: SubmitReportInput) =>
    request<Report>("/reports", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateReport: (id, patch) =>
    request<Report | null>(`/reports/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  listComments: (reportId) =>
    request<Comment[]>(`/reports/${encodeURIComponent(reportId)}/comments`),
  addComment: (reportId, text) =>
    request<Comment>(`/reports/${encodeURIComponent(reportId)}/comments`, {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
};
