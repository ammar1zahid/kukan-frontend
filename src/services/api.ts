/**
 * Kukan Kids — Production API Service
 *
 * All calls go to the real backend. JWT token is stored in localStorage
 * and attached to every request via an interceptor.
 */

import axios from "axios";
import type {
  Task,
  TaskResult,
  Reward,
  ChildReward,
  AnalyticsData,
  User,
} from "@/types";

// ── Axios instance ──────────────────────────────────────────────────────────
const baseURL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api";

const api = axios.create({ baseURL, timeout: 10000 });

// ── Token helpers ───────────────────────────────────────────────────────────
const TOKEN_KEY = "kk_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// ── Request interceptor: attach JWT ─────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor: handle auth errors ────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      localStorage.removeItem("kk_user");
      if (typeof window !== "undefined" && !window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// ── Helper: normalize MongoDB _id → id ──────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeId<T>(obj: any): T {
  if (!obj) return obj;
  const result = { ...obj };
  if (result._id && !result.id) {
    result.id = String(result._id);
  }
  return result as T;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeList<T>(list: any[]): T[] {
  if (!Array.isArray(list)) return [];
  return list.map((item) => normalizeId<T>(item));
}

/**
 * Extract string ID from a populated Mongoose reference.
 * If the value is an object (populated), returns _id as a string.
 * If already a string, returns it as-is.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeRef(val: any): string {
  if (val && typeof val === "object" && val._id) return String(val._id);
  return String(val ?? "");
}

// ── Auth ────────────────────────────────────────────────────────────────────
export async function login(
  email: string,
  password: string
): Promise<User | null> {
  try {
    const res = await api.post("/auth/login", { email, password });
    const { token, data } = res.data;
    if (token) setToken(token);
    return normalizeId<User>(data.user);
  } catch {
    return null;
  }
}

export async function childLogin(
  name: string,
  parentEmail: string,
  password: string
): Promise<User | null> {
  try {
    const res = await api.post("/auth/child-login", { name, parentEmail, password });
    const { token, data } = res.data;
    if (token) setToken(token);
    return normalizeId<User>(data.user);
  } catch {
    return null;
  }
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<User | null> {
  try {
    const res = await api.post("/auth/register", { name, email, password });
    const { token, data } = res.data;
    if (token) setToken(token);
    return normalizeId<User>(data.user);
  } catch {
    return null;
  }
}

export async function getMe(): Promise<User | null> {
  try {
    const res = await api.get("/auth/me");
    return normalizeId<User>(res.data.data.user);
  } catch {
    return null;
  }
}

// ── Tasks ───────────────────────────────────────────────────────────────────
export async function getAssignedTasks(childId: string): Promise<Task[]> {
  const res = await api.get("/tasks/assign", { params: { childId } });
  return normalizeList<Task>(res.data.data);
}

export async function submitTaskResult(payload: {
  childId: string;
  taskId: string;
  answer: Record<string, unknown>;
  time_taken: number;
}): Promise<TaskResult> {
  const res = await api.post("/tasks/submit", payload);
  return normalizeId<TaskResult>(res.data.data);
}

// ── XP & Profile ────────────────────────────────────────────────────────────
export async function getChildXP(
  childId: string
): Promise<{ total: number; level: number }> {
  const res = await api.get(`/child/${childId}/xp`);
  return res.data.data;
}

export async function getChildProfile(childId: string): Promise<User | null> {
  try {
    const res = await api.get(`/child/${childId}/profile`);
    return normalizeId<User>(res.data.data);
  } catch {
    return null;
  }
}

export async function updateChildProfile(
  childId: string,
  updates: Partial<User>
): Promise<User> {
  const res = await api.put(`/child/${childId}/profile`, updates);
  return normalizeId<User>(res.data.data);
}

export async function updateScreenTime(
  childId: string,
  dailyLimitMinutes: number
): Promise<{ success: boolean }> {
  const res = await api.put(`/child/${childId}/screen-time`, {
    dailyLimitMinutes,
  });
  return res.data;
}

export async function updateContentFilters(
  childId: string,
  filters: string[]
): Promise<{ success: boolean }> {
  const res = await api.put(`/child/${childId}/content-filters`, { filters });
  return res.data;
}

// ── Rewards ─────────────────────────────────────────────────────────────────
export async function getRewards(): Promise<Reward[]> {
  const res = await api.get("/rewards");
  return normalizeList<Reward>(res.data.data);
}

export async function getChildRewards(childId: string): Promise<ChildReward[]> {
  const res = await api.get(`/child/${childId}/rewards`);
  const raw = res.data.data;
  if (!Array.isArray(raw)) return [];
  // Backend populates reward_id as an object — flatten to string ID
  return raw.map((cr: Record<string, unknown>) => ({
    ...normalizeId<ChildReward>(cr),
    reward_id: normalizeRef(cr.reward_id),
  }));
}

export async function requestReward(
  childId: string,
  rewardId: string
): Promise<ChildReward> {
  const res = await api.post("/rewards/request", { childId, rewardId });
  return normalizeId<ChildReward>(res.data.data);
}

export async function approveReward(
  childId: string,
  rewardId: string,
  approverId: string
): Promise<ChildReward> {
  const res = await api.post("/rewards/approve", {
    childId,
    rewardId,
    approverId,
  });
  return normalizeId<ChildReward>(res.data.data);
}

export async function denyReward(
  childId: string,
  rewardId: string,
  approverId: string
): Promise<ChildReward> {
  const res = await api.post("/rewards/deny", {
    childId,
    rewardId,
    approverId,
  });
  return normalizeId<ChildReward>(res.data.data);
}

export async function unlockReward(
  childId: string,
  rewardId: string
): Promise<ChildReward> {
  const res = await api.post("/rewards/unlock", { childId, rewardId });
  return normalizeId<ChildReward>(res.data.data);
}

// ── Analytics (Parent) ──────────────────────────────────────────────────────
export async function getParentAnalytics(
  childId: string
): Promise<AnalyticsData> {
  const res = await api.get(`/parent/${childId}/analytics`);
  return res.data.data;
}

export async function getTaskResults(
  childId: string
): Promise<TaskResult[]> {
  const res = await api.get(`/child/${childId}/results`);
  const raw = res.data.data;
  if (!Array.isArray(raw)) return [];
  // Backend populates task_id as an object — flatten to string ID
  return raw.map((r: Record<string, unknown>) => ({
    ...normalizeId<TaskResult>(r),
    task_id: normalizeRef(r.task_id),
  }));
}

export async function getChildren(parentId: string): Promise<User[]> {
  const res = await api.get(`/parent/${parentId}/children`);
  return normalizeList<User>(res.data.data);
}

export async function addChild(
  parentId: string,
  child: { name: string; age: number; age_group: string; avatar?: string }
): Promise<User> {
  const res = await api.post(`/parent/${parentId}/children`, child);
  return normalizeId<User>(res.data.data);
}

// ── Admin CRUD ──────────────────────────────────────────────────────────────
export async function getAllTasks(): Promise<Task[]> {
  const res = await api.get("/admin/tasks");
  return normalizeList<Task>(res.data.data);
}

export async function createTask(task: Omit<Task, "id">): Promise<Task> {
  const res = await api.post("/admin/tasks", task);
  return normalizeId<Task>(res.data.data);
}

export async function updateTask(
  taskId: string,
  updates: Partial<Task>
): Promise<Task> {
  const res = await api.put(`/admin/tasks/${taskId}`, updates);
  return normalizeId<Task>(res.data.data);
}

export async function deleteTask(taskId: string): Promise<void> {
  await api.delete(`/admin/tasks/${taskId}`);
}

export async function getAllRewards(): Promise<Reward[]> {
  const res = await api.get("/admin/rewards");
  return normalizeList<Reward>(res.data.data);
}

export async function createReward(
  reward: Omit<Reward, "id">
): Promise<Reward> {
  const res = await api.post("/admin/rewards", reward);
  return normalizeId<Reward>(res.data.data);
}

export async function updateReward(
  rewardId: string,
  updates: Partial<Reward>
): Promise<Reward> {
  const res = await api.put(`/admin/rewards/${rewardId}`, updates);
  return normalizeId<Reward>(res.data.data);
}

export async function deleteReward(rewardId: string): Promise<void> {
  await api.delete(`/admin/rewards/${rewardId}`);
}

// ── Admin Stats ─────────────────────────────────────────────────────────────
export async function getAdminStats(): Promise<{
  totalTasks: number;
  totalRewards: number;
  totalChildren: number;
  totalParents: number;
  aiTasks: number;
  tasksByCategory: Record<string, number>;
}> {
  const res = await api.get("/admin/stats");
  return res.data.data;
}

export async function getAllUsers(): Promise<User[]> {
  const res = await api.get("/admin/users");
  return normalizeList<User>(res.data.data);
}

// ── Buddy ───────────────────────────────────────────────────────────────────
export async function getBuddyState(childId: string) {
  const res = await api.get(`/buddy/${childId}`);
  return normalizeId(res.data.data);
}

export async function updateBuddyState(
  childId: string,
  updates: Record<string, unknown>
) {
  const res = await api.put(`/buddy/${childId}`, updates);
  return normalizeId(res.data.data);
}

export async function addBuddyDiary(childId: string, entry: string) {
  const res = await api.post(`/buddy/${childId}/diary`, { entry });
  return normalizeId(res.data.data);
}

export async function feedBuddyApi(childId: string) {
  const res = await api.post(`/buddy/${childId}/feed`);
  return normalizeId(res.data.data);
}

export async function playWithBuddyApi(childId: string) {
  const res = await api.post(`/buddy/${childId}/play`);
  return normalizeId(res.data.data);
}

export default api;
