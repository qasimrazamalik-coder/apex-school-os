export type DashboardData = {
  totals: {
    students: number;
    teachers: number;
    classes: number;
    subjects: number;
  };
  attendance_rate: number;
  fee_collected: number;
  fee_pending: number;
  average_marks: number;
  recent_notices: Array<{
    title: string;
    audience: string;
    priority: string;
    publish_at: string;
  }>;
  top_classes: Array<{
    name: string;
    section: string;
    student_count: number;
  }>;
};

export const fallbackDashboard: DashboardData = {
  totals: { students: 842, teachers: 58, classes: 32, subjects: 96 },
  attendance_rate: 92.4,
  fee_collected: 2485000,
  fee_pending: 384000,
  average_marks: 81.6,
  recent_notices: [
    { title: "Parent teacher meeting", audience: "parents", priority: "high", publish_at: "2026-05-02T10:00:00Z" },
    { title: "Science fair registrations", audience: "students", priority: "normal", publish_at: "2026-05-01T10:00:00Z" },
  ],
  top_classes: [
    { name: "Grade 10", section: "A", student_count: 36 },
    { name: "Grade 9", section: "B", student_count: 34 },
    { name: "Grade 8", section: "A", student_count: 33 },
  ],
};

export async function getDashboard(): Promise<DashboardData> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";
  try {
    const response = await fetch(`${baseUrl}/dashboard/`, {
      next: { revalidate: 30 },
    });
    if (!response.ok) {
      return fallbackDashboard;
    }
    return response.json();
  } catch {
    return fallbackDashboard;
  }
}

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export type ApiList<T> = T[] | { results: T[] };

export function normalizeApiList<T>(payload: ApiList<T>): T[] {
  return Array.isArray(payload) ? payload : payload.results;
}
