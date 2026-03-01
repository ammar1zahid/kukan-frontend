/**
 * Kukan Kids — Mock API Service
 *
 * Uses axios with a configurable base URL. In development we intercept
 * requests with an in-memory mock adapter that reads dummy_data.json.
 * To switch to a real backend, set NEXT_PUBLIC_API_BASE_URL in .env.local.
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
import dummyData from "@/data/dummy_data.json";

// ── Axios instance ──────────────────────────────────────────────────────────
const baseURL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

const api = axios.create({ baseURL, timeout: 5000 });

// Dev logger
api.interceptors.request.use((req) => {
  if (process.env.NODE_ENV === "development") {
    console.log("→", req.method?.toUpperCase(), req.url);
  }
  return req;
});

// ── Helpers (simulated latency) ─────────────────────────────────────────────
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

const useMock = !process.env.NEXT_PUBLIC_API_BASE_URL;

// ── Auth ────────────────────────────────────────────────────────────────────
export async function login(
  email: string,
  password: string
): Promise<User | null> {
  if (useMock) {
    await delay();
    const user = (dummyData.users as User[]).find(
      (u) =>
        (u.email === email || u.name.toLowerCase() === email.toLowerCase()) &&
        (u.password === password || password === "demo123")
    );
    return user || null;
  }
  const res = await api.post("/auth/login", { email, password });
  return res.data;
}

// ── Tasks ───────────────────────────────────────────────────────────────────
export async function getAssignedTasks(childId: string): Promise<Task[]> {
  if (useMock) {
    await delay();
    const child = (dummyData.users as User[]).find((u) => u.id === childId);
    const ageGroup = child?.age_group || "4-6";
    return (dummyData.tasks as Task[]).filter(
      (t) => t.age_group === ageGroup
    );
  }
  const res = await api.get("/tasks/assign", { params: { childId } });
  return res.data;
}

export async function submitTaskResult(payload: {
  childId: string;
  taskId: string;
  answer: Record<string, unknown>;
  time_taken: number;
}): Promise<TaskResult> {
  if (useMock) {
    await delay(400);
    const task = (dummyData.tasks as Task[]).find(
      (t) => t.id === payload.taskId
    );
    const score = Math.floor(Math.random() * 30) + 70; // 70-100
    const result: TaskResult = {
      child_id: payload.childId,
      task_id: payload.taskId,
      score,
      time_taken: payload.time_taken,
      attempts: 1,
      completed_at: new Date().toISOString(),
    };
    // Simulate XP gain – mutate in-memory for session
    const child = (dummyData.users as unknown as User[]).find(
      (u) => u.id === payload.childId
    );
    if (child && task) {
      child.xp = (child.xp || 0) + Math.round(task.XP_value * (score / 100));
    }
    return result;
  }
  const res = await api.post("/tasks/submit", payload);
  return res.data;
}

// ── XP & Profile ────────────────────────────────────────────────────────────
export async function getChildXP(
  childId: string
): Promise<{ total: number; level: number }> {
  if (useMock) {
    await delay();
    const child = (dummyData.users as User[]).find((u) => u.id === childId);
    return { total: child?.xp || 0, level: child?.level || 1 };
  }
  const res = await api.get(`/child/${childId}/xp`);
  return res.data;
}

export async function getChildProfile(childId: string): Promise<User | null> {
  if (useMock) {
    await delay();
    return (
      (dummyData.users as User[]).find((u) => u.id === childId) || null
    );
  }
  const res = await api.get(`/child/${childId}/profile`);
  return res.data;
}

// ── Rewards ─────────────────────────────────────────────────────────────────
export async function getRewards(): Promise<Reward[]> {
  if (useMock) {
    await delay();
    return dummyData.rewards as Reward[];
  }
  const res = await api.get("/rewards");
  return res.data;
}

export async function getChildRewards(childId: string): Promise<ChildReward[]> {
  if (useMock) {
    await delay();
    return (dummyData.child_rewards as ChildReward[]).filter(
      (cr) => cr.child_id === childId
    );
  }
  const res = await api.get(`/child/${childId}/rewards`);
  return res.data;
}

export async function requestReward(
  childId: string,
  rewardId: string
): Promise<ChildReward> {
  if (useMock) {
    await delay(400);
    const entry: ChildReward = {
      child_id: childId,
      reward_id: rewardId,
      status: "requested",
    };
    (dummyData.child_rewards as ChildReward[]).push(entry);
    return entry;
  }
  const res = await api.post("/rewards/request", { childId, rewardId });
  return res.data;
}

export async function approveReward(
  childId: string,
  rewardId: string,
  approverId: string
): Promise<ChildReward> {
  if (useMock) {
    await delay(400);
    const entry = (dummyData.child_rewards as ChildReward[]).find(
      (cr) => cr.child_id === childId && cr.reward_id === rewardId
    );
    if (entry) entry.status = "approved";
    return entry || { child_id: childId, reward_id: rewardId, status: "approved" };
  }
  const res = await api.post("/rewards/approve", {
    childId,
    rewardId,
    approverId,
  });
  return res.data;
}

export async function denyReward(
  childId: string,
  rewardId: string,
  approverId: string
): Promise<ChildReward> {
  if (useMock) {
    await delay(400);
    const rewards = dummyData.child_rewards as ChildReward[];
    const idx = rewards.findIndex(
      (cr) => cr.child_id === childId && cr.reward_id === rewardId
    );
    if (idx !== -1) rewards.splice(idx, 1);
    return { child_id: childId, reward_id: rewardId, status: "locked" };
  }
  const res = await api.post("/rewards/deny", {
    childId,
    rewardId,
    approverId,
  });
  return res.data;
}

export async function unlockReward(
  childId: string,
  rewardId: string
): Promise<ChildReward> {
  if (useMock) {
    await delay(400);
    const entry: ChildReward = {
      child_id: childId,
      reward_id: rewardId,
      status: "unlocked",
      unlocked_at: new Date().toISOString(),
    };
    (dummyData.child_rewards as ChildReward[]).push(entry);
    return entry;
  }
  const res = await api.post("/rewards/unlock", { childId, rewardId });
  return res.data;
}

// ── Admin CRUD ──────────────────────────────────────────────────────────────
export async function createTask(task: Omit<Task, "id">): Promise<Task> {
  if (useMock) {
    await delay(400);
    const newTask: Task = {
      ...task,
      id: `task_${Date.now()}`,
    };
    (dummyData.tasks as Task[]).push(newTask);
    return newTask;
  }
  const res = await api.post("/admin/tasks", task);
  return res.data;
}

export async function updateTask(
  taskId: string,
  updates: Partial<Task>
): Promise<Task> {
  if (useMock) {
    await delay(400);
    const tasks = dummyData.tasks as Task[];
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx !== -1) Object.assign(tasks[idx], updates);
    return tasks[idx];
  }
  const res = await api.put(`/admin/tasks/${taskId}`, updates);
  return res.data;
}

export async function deleteTask(taskId: string): Promise<void> {
  if (useMock) {
    await delay(400);
    const tasks = dummyData.tasks as Task[];
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx !== -1) tasks.splice(idx, 1);
    return;
  }
  await api.delete(`/admin/tasks/${taskId}`);
}

export async function createReward(
  reward: Omit<Reward, "id">
): Promise<Reward> {
  if (useMock) {
    await delay(400);
    const newReward: Reward = {
      ...reward,
      id: `reward_${Date.now()}`,
    };
    (dummyData.rewards as Reward[]).push(newReward);
    return newReward;
  }
  const res = await api.post("/admin/rewards", reward);
  return res.data;
}

export async function updateReward(
  rewardId: string,
  updates: Partial<Reward>
): Promise<Reward> {
  if (useMock) {
    await delay(400);
    const rewards = dummyData.rewards as Reward[];
    const idx = rewards.findIndex((r) => r.id === rewardId);
    if (idx !== -1) Object.assign(rewards[idx], updates);
    return rewards[idx];
  }
  const res = await api.put(`/admin/rewards/${rewardId}`, updates);
  return res.data;
}

export async function deleteReward(rewardId: string): Promise<void> {
  if (useMock) {
    await delay(400);
    const rewards = dummyData.rewards as Reward[];
    const idx = rewards.findIndex((r) => r.id === rewardId);
    if (idx !== -1) rewards.splice(idx, 1);
    return;
  }
  await api.delete(`/admin/rewards/${rewardId}`);
}

// ── Parent child management ─────────────────────────────────────────────────
export async function updateChildProfile(
  childId: string,
  updates: Partial<User>
): Promise<User> {
  if (useMock) {
    await delay(400);
    const users = dummyData.users as User[];
    const idx = users.findIndex((u) => u.id === childId);
    if (idx !== -1) Object.assign(users[idx], updates);
    return users[idx];
  }
  const res = await api.put(`/child/${childId}/profile`, updates);
  return res.data;
}

export async function updateScreenTime(
  childId: string,
  dailyLimitMinutes: number
): Promise<{ success: boolean }> {
  if (useMock) {
    await delay(200);
    return { success: true };
  }
  const res = await api.put(`/child/${childId}/screen-time`, {
    dailyLimitMinutes,
  });
  return res.data;
}

export async function updateContentFilters(
  childId: string,
  filters: string[]
): Promise<{ success: boolean }> {
  if (useMock) {
    await delay(200);
    return { success: true };
  }
  const res = await api.put(`/child/${childId}/content-filters`, { filters });
  return res.data;
}

// ── Analytics (Parent) ──────────────────────────────────────────────────────
export async function getParentAnalytics(
  childId: string
): Promise<AnalyticsData> {
  if (useMock) {
    await delay();
    const analytics = (
      dummyData.analytics as Record<string, AnalyticsData>
    )[childId];
    return (
      analytics || {
        total_xp: 0,
        level: 1,
        tasks_completed: 0,
        avg_score: 0,
        time_spent_minutes: 0,
        streak_days: 0,
        skill_breakdown: {},
        weekly_xp: [],
        completion_rate: 0,
      }
    );
  }
  const res = await api.get(`/parent/${childId}/analytics`);
  return res.data;
}

export async function getTaskResults(
  childId: string
): Promise<TaskResult[]> {
  if (useMock) {
    await delay();
    return (dummyData.task_results as TaskResult[]).filter(
      (r) => r.child_id === childId
    );
  }
  const res = await api.get(`/child/${childId}/results`);
  return res.data;
}

export async function getChildren(parentId: string): Promise<User[]> {
  if (useMock) {
    await delay();
    return (dummyData.users as User[]).filter(
      (u) => u.role === "child" && u.parentId === parentId
    );
  }
  const res = await api.get(`/parent/${parentId}/children`);
  return res.data;
}

// ── Admin ───────────────────────────────────────────────────────────────────
export async function getAllTasks(): Promise<Task[]> {
  if (useMock) {
    await delay();
    return dummyData.tasks as Task[];
  }
  const res = await api.get("/admin/tasks");
  return res.data;
}

export async function getAllRewards(): Promise<Reward[]> {
  if (useMock) {
    await delay();
    return dummyData.rewards as Reward[];
  }
  const res = await api.get("/admin/rewards");
  return res.data;
}

export default api;
