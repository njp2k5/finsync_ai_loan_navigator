// Utility functions for saving and loading user data as JSON

export interface UserData {
  profileData?: {
    age: string;
    employment_type: string;
    loan_type: string;
    desired_amount: string;
    desired_tenure: string;
  };
  kycProfile?: {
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
  };
  creditScore?: number;
  preApprovedLimit?: number;
  kpiData?: {
    income: number;
    existing_emi: number;
  };
  savedAt?: string;
}

const GLOBAL_STORAGEKey = "finsync_user_data";
const CUSTOMERS_STORAGE_KEY = "finsync_customers_data";

/**
 * Backwards-compatible single-user save/load (keeps previous behavior)
 */
export function saveUserData(data: Partial<UserData>): void {
  try {
    const existingData = loadUserData();
    const updatedData: UserData = {
      ...existingData,
      ...data,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(GLOBAL_STORAGEKey, JSON.stringify(updatedData, null, 2));
  } catch (error) {
    console.error("Failed to save user data:", error);
  }
}

export function loadUserData(): UserData {
  try {
    const data = localStorage.getItem(GLOBAL_STORAGEKey);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error("Failed to load user data:", error);
    return {};
  }
}

/**
 * Save per-customer data keyed by userId. Useful when storing multiple customers' JSON.
 */
export function saveCustomerData(userId: string, data: Partial<UserData>): void {
  try {
    const payloadStr = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    const customers: Record<string, UserData> = payloadStr ? JSON.parse(payloadStr) : {};

    const existing = customers[userId] || {};
    const updated: UserData = {
      ...existing,
      ...data,
      savedAt: new Date().toISOString(),
    };

    customers[userId] = updated;
    localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(customers, null, 2));
  } catch (error) {
    console.error("Failed to save customer data:", error);
  }
}

export function loadCustomerData(userId: string): UserData | null {
  try {
    const payloadStr = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    if (!payloadStr) return null;
    const customers: Record<string, UserData> = JSON.parse(payloadStr);
    return customers[userId] || null;
  } catch (error) {
    console.error("Failed to load customer data:", error);
    return null;
  }
}

export function loadAllCustomers(): Record<string, UserData> {
  try {
    const payloadStr = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    return payloadStr ? JSON.parse(payloadStr) : {};
  } catch (error) {
    console.error("Failed to load all customer data:", error);
    return {};
  }
}

export function downloadCustomerDataAsJSON(userId: string): void {
  try {
    const data = loadCustomerData(userId) || {};
    const jsonString = JSON.stringify({ userId, data }, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `user-${userId}-data-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Failed to download customer data:", error);
  }
}

export function downloadUserDataAsJSON(): void {
  try {
    const data = loadUserData();
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `user-data-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Failed to download user data:", error);
  }
}

export function clearAllCustomerData(): void {
  try {
    localStorage.removeItem(CUSTOMERS_STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear customer data:", error);
  }
}

