import { create } from "zustand";
import { JobService } from "../services/jobService";

interface Job {
  id: string;
  title: string;
  description: string;
  budget_min: number;
  budget_max: number;
  deadline_date: string;
  category: string;
  proposal_count: number;
  status: string;
  created_at: string;
}

interface JobsStore {
  jobs: Job[];
  selectedJob: Job | null;
  myJobs: Job[];
  loading: boolean;
  error: string | null;
  filters: {
    category?: string;
    minBudget?: number;
    maxBudget?: number;
    search?: string;
  };

  // Actions
  loadJobs: (page?: number, limit?: number) => Promise<void>;
  loadMoreJobs: () => Promise<void>;
  searchJobs: (query: string) => Promise<void>;
  getJobDetails: (jobId: string) => Promise<void>;
  createJob: (data: any) => Promise<void>;
  publishJob: (jobId: string) => Promise<void>;
  setFilters: (filters: any) => void;
  clearError: () => void;
  loadMyJobs: (page?: number, limit?: number) => Promise<void>;
}

export const useJobsStore = create<JobsStore>((set, get) => ({
  jobs: [],
  selectedJob: null,
  myJobs: [],
  loading: false,
  error: null,
  filters: {},
  currentPage: 1,

  loadJobs: async (page = 1, limit = 20) => {
    try {
      set({ loading: true, error: null });
      const response = await JobService.getPublishedJobs(page, limit, get().filters);
      set({
        jobs: page === 1 ? response.data : [...get().jobs, ...response.data],
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
    }
  },

  loadMoreJobs: async () => {
    const currentPage = (get() as any).currentPage || 1;
    await get().loadJobs(currentPage + 1);
    (set as any)({ currentPage: currentPage + 1 });
  },

  searchJobs: async (query: string) => {
    try {
      set({ loading: true, error: null });
      const response = await JobService.searchJobs(query);
      set({
        jobs: response.data,
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
    }
  },

  getJobDetails: async (jobId: string) => {
    try {
      set({ loading: true, error: null });
      const job = await JobService.getJob(jobId);
      set({
        selectedJob: job,
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
    }
  },

  createJob: async (data: any) => {
    try {
      set({ loading: true, error: null });
      const job = await JobService.createJob(data);
      set({
        myJobs: [job, ...get().myJobs],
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

  publishJob: async (jobId: string) => {
    try {
      set({ loading: true, error: null });
      const job = await JobService.publishJob(jobId);
      set({
        myJobs: get().myJobs.map((j) => (j.id === jobId ? job : j)),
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

  setFilters: (filters: any) => {
    set({ filters });
  },

  clearError: () => set({ error: null }),

  loadMyJobs: async (page = 1, limit = 20) => {
    try {
      set({ loading: true, error: null });
      const response = await JobService.getMyJobs(page, limit);
      set({
        myJobs: page === 1 ? response.data : [...get().myJobs, ...response.data],
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
    }
  },
}));
