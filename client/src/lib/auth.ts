import { apiRequest } from "./queryClient";

export interface User {
  id: number;
  username: string;
  displayName: string;
  email?: string;
  department?: string;
  role?: string;
}

export interface LoginData {
  username: string;
  password: string;
  loginType: "employee" | "customer";
  rememberMe?: boolean;
}

export async function login(data: LoginData): Promise<{ user: User }> {
  const response = await apiRequest("POST", "/api/auth/login", data);
  return response.json();
}

export async function logout(): Promise<void> {
  await apiRequest("POST", "/api/auth/logout");
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await apiRequest("GET", "/api/auth/me");
    return response.json();
  } catch (error) {
    // If unauthorized, return null
    if (error instanceof Error && error.message.includes("401")) {
      return null;
    }
    throw error;
  }
}

export async function submitContactForm(data: {
  name: string;
  email: string;
  message: string;
  subject?: string;
}): Promise<{ message: string; ticketNumber?: string }> {
  const response = await apiRequest("POST", "/api/contact", data);
  return response.json();
}

export async function getCustomerTickets(): Promise<any[]> {
  const response = await apiRequest("GET", "/api/customer/tickets");
  return response.json();
}
