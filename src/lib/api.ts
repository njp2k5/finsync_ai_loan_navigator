const API_BASE_URL = "https://finsync-ai-backend.onrender.com";

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  timeoutMs: number = 5000
): Promise<ApiResponse<T>> {
  try {
    const token = localStorage.getItem("finsync_token");
    
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (token) {
      (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Request failed with status ${response.status}`);
    }

    const data = await response.json();
    return { data };
  } catch (error) {
    console.error("API Error:", error);
    return { error: error instanceof Error ? error.message : "An error occurred" };
  }
}

// Auth APIs
export const authApi = {
  signup: (data: { name: string; email: string; phone: string; password: string }) =>
    apiRequest("/api/auth/signup", { method: "POST", body: JSON.stringify(data) }),
  
  login: (data: { email: string; password: string }) =>
    apiRequest<{ access_token: string; user_id: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// User APIs
export const userApi = {
  fetchKPIs: (userId: string) =>
    apiRequest(`/api/user/${userId}/fetch-kpis`, { method: "POST" }),
  
  fetchCreditScore: (userId: string) =>
    apiRequest<{ credit_score: number }>(`/api/user/${userId}/fetch-credit-score`, { method: "POST" }),
  
  fetchOffers: (userId: string) =>
    apiRequest<{ offers: Offer[] }>(`/api/user/${userId}/fetch-offers`, { method: "POST" }),
  
  saveProfile: (userId: string, data: UserProfile) =>
    apiRequest(`/api/user/${userId}/save-profile`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// Dashboard API
export const dashboardApi = {
  getData: (userId: string) =>
    apiRequest<DashboardData>(`/api/dashboard/${userId}`, { method: "GET" }),
};

// Chat APIs
export const chatApi = {
  startSession: () =>
    apiRequest<{ session_id: string }>("/api/sessions/start", { method: "POST" }),
  
  sendMessage: (sessionId: string, message: string) =>
    apiRequest<ChatResponse>(`/api/chat/${sessionId}/message`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
  
  uploadSalarySlip: (sessionId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest(`/api/chat/${sessionId}/upload-salary`, {
      method: "POST",
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    });
  },
};

// Types
export interface UserProfile {
  age: number;
  employment_type: string;
  loan_type: string;
  desired_amount: number;
  desired_tenure: number;
  income?: number;
  existing_emi?: number;
}

export interface Offer {
  id: string;
  loan_type: string;
  amount: number;
  interest_rate: number;
  tenure: number;
  provider: string;
}

export interface DashboardData {
  user_name: string;
  credit_score: number;
  income: number;
  existing_emi: number;
  eligibility_percentage: number;
  sanctioned_loans: SanctionedLoan[];
  curated_offers: Offer[];
}

export interface SanctionedLoan {
  id: string;
  type: string;
  amount: number;
  status: string;
}

export interface ChatResponse {
  response: string;
  agents: string[];
  salary_slip: boolean;
  finalise: boolean;
}
