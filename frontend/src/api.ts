import axios from "axios";
import type { ApplicationPayload, KycResponse } from "./types";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json"
  }
});

export async function submitApplication(payload: ApplicationPayload): Promise<KycResponse> {
  const response = await apiClient.post<KycResponse>("/api/kyc/verify", payload);
  return response.data;
}
