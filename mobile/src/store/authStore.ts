import { create } from "zustand";
import { Session } from "@supabase/supabase-js";
import { AuthService } from "../services/authService";
import { ProfileService } from "../services/profileService";

interface User {
  id: string;
  email?: string;
}

interface UserProfile {
  id: string;
  username: string;
  display_name: string;
  role: "client" | "freelancer";
  bio?: string;
  avatar_url?: string;
  rating: number;
  total_jobs_completed: number;
}

interface AuthStore {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  // Actions
  initAuth: () => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  createProfile: (data: any) => Promise<void>;
  loadProfile: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  loading: true,
  isAuthenticated: false,
  error: null,

  initAuth: async () => {
    try {
      set({ loading: true, error: null });

      // Get current session
      const session = await AuthService.getSession();

      if (session) {
        set({
          session,
          user: {
            id: session.user.id,
            email: session.user.email,
          },
          isAuthenticated: true,
        });

        // Load profile
        try {
          const profile = await ProfileService.getCurrentProfile();
          set({ profile });
        } catch {
          // Profile might not exist yet
        }
      }

      set({ loading: false });

      // Listen for auth changes
      AuthService.onAuthStateChange(async (event, session) => {
        if (event === "SIGNED_OUT") {
          set({
            session: null,
            user: null,
            profile: null,
            isAuthenticated: false,
          });
        } else if (session) {
          set({
            session,
            user: {
              id: session.user.id,
              email: session.user.email,
            },
            isAuthenticated: true,
          });

          try {
            const profile = await ProfileService.getCurrentProfile();
            set({ profile });
          } catch {
            // Profile loading error
          }
        }
      });
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
    }
  },

  signUp: async (email: string, password: string) => {
    try {
      set({ loading: true, error: null });
      await AuthService.signUp(email, password);
      // User will be set after email confirmation
      set({ loading: false });
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
      throw error;
    }
  },

  signIn: async (email: string, password: string) => {
    try {
      set({ loading: true, error: null });
      const data = await AuthService.signIn(email, password);

      set({
        session: data.session,
        user: {
          id: data.user.id,
          email: data.user.email,
        },
        isAuthenticated: true,
        loading: false,
      });

      try {
        const profile = await ProfileService.getCurrentProfile();
        set({ profile });
      } catch {
        // Profile might not exist yet
      }
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
      throw error;
    }
  },

  signOut: async () => {
    try {
      set({ loading: true, error: null });
      await AuthService.signOut();
      set({
        session: null,
        user: null,
        profile: null,
        isAuthenticated: false,
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
      throw error;
    }
  },

  createProfile: async (data: any) => {
    try {
      set({ loading: true, error: null });
      const profile = await ProfileService.createProfile(data);
      set({ profile, loading: false });
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
      throw error;
    }
  },

  loadProfile: async () => {
    try {
      const profile = await ProfileService.getCurrentProfile();
      set({ profile });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  clearError: () => set({ error: null }),
}));
