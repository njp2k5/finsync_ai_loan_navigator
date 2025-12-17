// Use a relative base URL in development so Vite's dev proxy can forward requests
// to the backend (avoids CORS during local development). In production this
// should point to your real backend host if it's on a different origin.
const API_BASE_URL = import.meta.env.DEV ? "" : "https://finsync-ai-backend.onrender.com";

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
      // Ensure error detail is a string for clearer messages
      const detail = errorData?.detail
        ? (typeof errorData.detail === "string" ? errorData.detail : JSON.stringify(errorData.detail))
        : null;
      const text = detail || (errorData?.error || errorData?.message) || `Request failed with status ${response.status}`;
      throw new Error(text);
    }

    const data = await response.json();
    return { data };
  } catch (error) {
    // Distinguish between abort/timeouts and other errors for clearer UX
    console.error("API Error:", { endpoint, error });

    // Detect AbortError (fetch aborted due to timeout or explicit abort)
    const isErr = error instanceof Error;
    const errName = isErr ? error.name : "";
    const errMsg = isErr ? error.message : String(error);
    if (errName === "AbortError" || /aborted/i.test(errMsg)) {
      return { error: `Request to ${endpoint} timed out or was aborted.` };
    }

    return { error: error instanceof Error ? error.message : "An error occurred" };
  }
}

// Auth APIs
export const authApi = {
  signup: (data: { name: string; email: string; phone: string; password: string }) =>
    apiRequest("/api/auth/signup", { method: "POST", body: JSON.stringify(data) }),
  
  login: (data: { email: string; password: string }) => {
    const formData = new URLSearchParams();
    formData.append("username", data.email);
    formData.append("password", data.password);
    
    return apiRequest<{ access_token: string; user_id: string }>("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });
  },
};

// User APIs
export const userApi = {
  getMe: () =>
    apiRequest<{ customer_id: string }>("/api/me", { method: "GET" }),
  
  fetchKYC: () =>
    apiRequest<KYCResponse>("/api/user/fetch-kyc", { method: "POST" }),
  
  fetchKPIs: (userId: string) =>
    apiRequest(`/api/user/${userId}/fetch-kpis`, { method: "POST" }),
  
  fetchCreditScore: () =>
    apiRequest<{ credit_score: number }>("/api/user/fetch-credit-score", { method: "POST" }),
  
  fetchOffers: () =>
    apiRequest<{ pre_approved_limit: number }>("/api/user/fetch-offers", { method: "POST" }),
  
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
    // File uploads can take longer, give extra time before abort
    return apiRequest(`/api/chat/${sessionId}/upload-salary`, {
      method: "POST",
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    }, 30000);
  },
};

// External AI endpoint used by the chat UI. Accepts { message, user_id } and
// returns { response, agents, salary_slip, finalise }.
export const aiApi = {
  /**
   * Send a message to the AI backend. Optionally include a minimal profile summary
   * which will be forwarded to the model (openrouter/backed) as `profile_summary`.
   */
  sendMessage: (message: string, userId: string, profileSummary?: string) =>
    // AI requests may take longer to process so increase timeout
    apiRequest<ChatResponse>(`/api/ai/chat`, {
      method: "POST",
      body: JSON.stringify({ message, user_id: userId, profile_summary: profileSummary }),
    }, 20000),
};

// Email APIs
export interface LoanConfirmationPayload {
  name: string;
  age: number;
  loan_amount: number;
  emi: number;
  interest_rate: number;
  tenure_months: number;
  email: string;
}

export const emailApi = {
  sendLoanConfirmation: (payload: LoanConfirmationPayload) =>
    // Use a slightly longer timeout for sending emails
    apiRequest(`/api/email/send-loan-confirmation`, {
      method: "POST",
      body: JSON.stringify(payload),
    }, 15000),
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

export interface KYCProfile {
  customer_id: string;
  age: number;
  session_id: string;
  existing_emi: number;
  loan_type: string;
  desired_tenure_months: number;
  salary_reported: number | null;
  id: string;
  name: string;
  income_monthly: number;
  employment_type: string;
  desired_amount: number;
  created_at: string;
}

export interface KYCResponse {
  saved: boolean;
  session_id: string;
  profile: KYCProfile;
}
