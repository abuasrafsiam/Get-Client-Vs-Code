import axios, { AxiosInstance } from "axios";
import { supabase } from "../lib/supabase";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:3001/api/v1";

let apiClient: AxiosInstance | null = null;

export async function getApiClient(): Promise<AxiosInstance> {
  if (!apiClient) {
    // Get session token
    const {
      data: { session },
    } = await supabase.auth.getSession();

    apiClient = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        "Content-Type": "application/json",
        ...(session?.access_token && {
          Authorization: `Bearer ${session.access_token}`,
        }),
      },
    });

    // Refresh token when it expires
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (apiClient) {
        if (session?.access_token) {
          apiClient.defaults.headers.Authorization = `Bearer ${session.access_token}`;
        } else {
          delete apiClient.defaults.headers.Authorization;
        }
      }
    });
  }

  return apiClient;
}

export async function resetApiClient() {
  apiClient = null;
  return getApiClient();
}
