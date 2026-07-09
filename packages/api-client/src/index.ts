import type {
  AuthResponse,
  User,
  LifeProfile,
  Goal,
  PaginatedGoals,
  Habit,
  PaginatedHabits,
  HabitCompletionResponse,
} from "shared-types";

export const API_BASE_URL = "http://localhost:4000/api";

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {},
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const message =
        body?.error?.message || `Request failed with status ${response.status}`;
      const code = body?.error?.code;
      const error = new Error(message) as Error & {
        code?: string;
        status: number;
        fields?: Record<string, string>;
      };
      error.code = code;
      error.status = response.status;
      error.fields = body?.error?.fields;
      throw error;
    }

    return response.json();
  }

  private authHeaders(token: string): Record<string, string> {
    return { Authorization: `Bearer ${token}` };
  }

  async checkHealth(): Promise<{ status: string; timestamp: string }> {
    return this.request("/health");
  }

  async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
  ): Promise<AuthResponse> {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, firstName, lastName }),
    });
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  async getMe(token: string): Promise<User> {
    return this.request("/auth/me", {
      headers: this.authHeaders(token),
    });
  }

  async getProfile(token: string): Promise<User> {
    return this.request("/users/profile", {
      headers: this.authHeaders(token),
    });
  }

  async updateProfile(
    token: string,
    data: { firstName?: string; lastName?: string },
  ): Promise<User> {
    return this.request("/users/profile", {
      method: "PATCH",
      headers: this.authHeaders(token),
      body: JSON.stringify(data),
    });
  }

  async getLifeProfile(token: string): Promise<LifeProfile> {
    return this.request("/life-profile", {
      headers: this.authHeaders(token),
    });
  }

  async createLifeProfile(
    token: string,
    data: Partial<LifeProfile>,
  ): Promise<LifeProfile> {
    return this.request("/life-profile", {
      method: "POST",
      headers: this.authHeaders(token),
      body: JSON.stringify(data),
    });
  }

  async updateLifeProfile(
    token: string,
    data: Partial<LifeProfile>,
  ): Promise<LifeProfile> {
    return this.request("/life-profile", {
      method: "PATCH",
      headers: this.authHeaders(token),
      body: JSON.stringify(data),
    });
  }

  async getGoals(
    token: string,
    params?: Record<string, string | number | boolean>,
  ): Promise<PaginatedGoals> {
    const searchParams = new URLSearchParams();
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        searchParams.set(key, String(value));
      }
    }
    const qs = searchParams.toString();
    return this.request(`/goals${qs ? `?${qs}` : ""}`, {
      headers: this.authHeaders(token),
    });
  }

  async createGoal(token: string, data: Partial<Goal>): Promise<Goal> {
    return this.request("/goals", {
      method: "POST",
      headers: this.authHeaders(token),
      body: JSON.stringify(data),
    });
  }

  async getGoal(token: string, id: string): Promise<Goal> {
    return this.request(`/goals/${id}`, {
      headers: this.authHeaders(token),
    });
  }

  async updateGoal(
    token: string,
    id: string,
    data: Partial<Goal>,
  ): Promise<Goal> {
    return this.request(`/goals/${id}`, {
      method: "PATCH",
      headers: this.authHeaders(token),
      body: JSON.stringify(data),
    });
  }

  async deleteGoal(token: string, id: string): Promise<void> {
    return this.request(`/goals/${id}`, {
      method: "DELETE",
      headers: this.authHeaders(token),
    });
  }

  async getHabits(
    token: string,
    params?: Record<string, string | number | boolean>,
  ): Promise<PaginatedHabits> {
    const searchParams = new URLSearchParams();
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        searchParams.set(key, String(value));
      }
    }
    const qs = searchParams.toString();
    return this.request(`/habits${qs ? `?${qs}` : ""}`, {
      headers: this.authHeaders(token),
    });
  }

  async createHabit(token: string, data: Partial<Habit>): Promise<Habit> {
    return this.request("/habits", {
      method: "POST",
      headers: this.authHeaders(token),
      body: JSON.stringify(data),
    });
  }

  async getHabit(token: string, id: string): Promise<Habit> {
    return this.request(`/habits/${id}`, {
      headers: this.authHeaders(token),
    });
  }

  async updateHabit(
    token: string,
    id: string,
    data: Partial<Habit>,
  ): Promise<Habit> {
    return this.request(`/habits/${id}`, {
      method: "PATCH",
      headers: this.authHeaders(token),
      body: JSON.stringify(data),
    });
  }

  async deleteHabit(token: string, id: string): Promise<void> {
    return this.request(`/habits/${id}`, {
      method: "DELETE",
      headers: this.authHeaders(token),
    });
  }

  async archiveHabit(token: string, id: string): Promise<Habit> {
    return this.request(`/habits/${id}/archive`, {
      method: "POST",
      headers: this.authHeaders(token),
    });
  }

  async completeHabit(
    token: string,
    id: string,
    data?: { date?: string; completed?: boolean },
  ): Promise<HabitCompletionResponse> {
    return this.request(`/habits/${id}/complete`, {
      method: "POST",
      headers: this.authHeaders(token),
      body: JSON.stringify(data || {}),
    });
  }

  async archiveGoal(token: string, id: string): Promise<Goal> {
    return this.request(`/goals/${id}/archive`, {
      method: "POST",
      headers: this.authHeaders(token),
    });
  }
}

export const apiClient = new ApiClient();
