import axios from "axios";
import type {
  AssessmentHistoryItem,
  AssessmentResult,
  DashboardData,
  Question,
  RoadmapItem,
  RoadmapResponse,
  RoadmapStatus,
  Skill,
  UserProfile,
} from "../types";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getStoredToken = (): string | null => {
  return (
    localStorage.getItem("access_token") ||
    localStorage.getItem("token")
  );
};

export const clearAuthStorage = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getApiErrorMessage = (
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { detail?: unknown; message?: unknown }
      | undefined;
    const detail = data?.detail;
    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      return detail
        .map((item) => {
          if (item && typeof item === "object" && "msg" in item) {
            return String((item as { msg: unknown }).msg);
          }
          return String(item);
        })
        .join(", ");
    }
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message;
    }
  }
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  return fallback;
};

// Automatically attach JWT token to protected API requests
api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired/invalid tokens gracefully across all protected pages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || "");
    const isAuthRequest =
      requestUrl.includes("/api/auth/login") ||
      requestUrl.includes("/api/auth/register");

    if (status === 401 && !isAuthRequest) {
      clearAuthStorage();
      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/login" &&
        window.location.pathname !== "/register"
      ) {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

// Authentication
export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  const response = await api.post("/api/auth/register", {
    name,
    email,
    password,
  });
  return response.data;
};

export const loginUser = async (email: string, password: string) => {
  const response = await api.post("/api/auth/login", {
    email,
    password,
  });

  localStorage.setItem("access_token", response.data.access_token);
  localStorage.setItem("user", JSON.stringify(response.data.user));
  return response.data;
};

export const logoutUser = () => {
  clearAuthStorage();
};

export const getProfile = async (): Promise<UserProfile> => {
  const response = await api.get("/api/auth/me");
  return response.data;
};

export const updateProfile = async (payload: {
  name?: string;
  email?: string;
  current_password?: string;
  new_password?: string;
}): Promise<UserProfile> => {
  const response = await api.put("/api/auth/me", payload);
  localStorage.setItem(
    "user",
    JSON.stringify({
      id: response.data.id,
      name: response.data.name,
      email: response.data.email,
      is_active: response.data.is_active,
    })
  );
  return response.data;
};

// Skills
export const getSkills = async (): Promise<Skill[]> => {
  const response = await api.get("/api/skills");
  return Array.isArray(response.data) ? response.data : [];
};

// Assessments & Dashboard
export const getDashboardData = async (): Promise<DashboardData> => {
  const response = await api.get("/api/assessments/dashboard");
  return response.data;
};

export const getAssessmentHistory = async (): Promise<
  AssessmentHistoryItem[]
> => {
  const response = await api.get("/api/assessments/history");
  return Array.isArray(response.data) ? response.data : [];
};

export const getSkillQuestions = async (
  skillId: number
): Promise<{
  skill_id: number;
  skill_name: string;
  category?: string;
  questions: Question[];
}> => {
  const response = await api.get(`/api/assessments/${skillId}/questions`);
  return response.data;
};

export const checkPracticeAnswer = async (
  skillId: number,
  questionId: number,
  selectedAnswer: string
): Promise<{
  question_id: number;
  is_correct: boolean;
  correct_answer: string;
}> => {
  const response = await api.post(
    `/api/assessments/${skillId}/check-answer`,
    {
      question_id: questionId,
      selected_answer: selectedAnswer,
    }
  );
  return response.data;
};

export const submitSkillAssessment = async (
  skillId: number,
  answers: Record<number, string>
): Promise<AssessmentResult> => {
  const response = await api.post(`/api/assessments/${skillId}/submit`, {
    skill_id: skillId,
    answers,
  });
  return response.data;
};

// Learning Roadmap
export const getRoadmaps = async (): Promise<RoadmapResponse> => {
  const response = await api.get("/api/roadmap");
  return response.data;
};

export const generateRoadmap = async (
  requiredLevel = "Advanced"
): Promise<RoadmapResponse> => {
  const response = await api.post("/api/roadmap/generate", {
    required_level: requiredLevel,
  });
  return response.data;
};

export const updateRoadmapStatus = async (
  roadmapId: number,
  status: RoadmapStatus
): Promise<RoadmapItem> => {
  const response = await api.patch(`/api/roadmap/${roadmapId}`, {
    status,
  });
  return response.data;
};

export const deleteRoadmapItem = async (roadmapId: number): Promise<void> => {
  await api.delete(`/api/roadmap/${roadmapId}`);
};

export default api;
