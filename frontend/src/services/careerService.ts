import api from "./api";

export interface CareerRole {
  id: string;
  title: string;
  description: string;
  required_skills: { skill: string; expected_level: number; weight: number }[];
}

export interface RoleMatchResult {
  role_id: string;
  role_title: string;
  description: string;
  match_percentage: number;
  strong_skills: { skill: string; current_level: number; expected_level: number; surplus: number }[];
  missing_skills: { skill: string; current_level: number; expected_level: number; gap: number }[];
  skills_requiring_improvement: { skill: string; current_level: number; expected_level: number; gap: number }[];
  recommended_next_steps: string[];
  formula_explanation: string;
}

export interface PlacementReadinessResult {
  role_id: string;
  role_title: string;
  readiness_score: number;
  readiness_level: string;
  breakdown: {
    role_skill_match: number;
    role_skill_match_weight: string;
    average_assessment_score: number;
    average_assessment_weight: string;
    roadmap_completion_rate: number;
    roadmap_completion_weight: string;
  };
  strong_skills: RoleMatchResult["strong_skills"];
  missing_skills: RoleMatchResult["missing_skills"];
  skills_requiring_improvement: RoleMatchResult["skills_requiring_improvement"];
  recommended_improvements: string[];
  methodology: string;
}

export interface ResumeAnalysisResult {
  id: number;
  filename: string;
  target_role: string;
  role_match_percentage?: number;
  detected_skills: string[];
  missing_skills: string[];
  insights: string[];
  suggestions: string[];
  ai_powered: boolean;
  created_at: string | null;
}

export interface SkillGrowthAnalytics {
  total_assessments: number;
  overall_latest_score: number;
  overall_previous_score: number;
  overall_improvement_pct: number;
  previous_vs_latest: {
    skill: string;
    previous_score: number;
    latest_score: number;
    improvement_pct: number;
    overall_delta_pct: number;
  }[];
  skill_competencies: { skill: string; latest_score: number; attempts: number }[];
  strongest_skills: { skill: string; latest_score: number; attempts: number }[];
  weakest_skills: { skill: string; latest_score: number; attempts: number }[];
  roadmap_completion: { completed: number; total: number; percentage: number };
  progress_over_time: {
    id: number;
    skill: string;
    score: number;
    difficulty: string;
    assessed_at: string | null;
  }[];
}

export interface AdaptiveQuestion {
  id: string;
  topic: string;
  difficulty: string;
  question: string;
  options: string[];
}

export interface AdaptiveSubmitResponse {
  assessment_id: number;
  skill: string;
  difficulty: string;
  score: number;
  max_score: number;
  percentage: number;
  next_recommended_difficulty: string;
  strong_topics: string[];
  weak_topics: string[];
  breakdown: {
    question_id: string;
    question: string;
    topic: string;
    difficulty: string;
    is_correct: boolean;
    correct_index: number;
    explanation: string;
  }[];
}

export interface RoadmapMilestoneItem {
  id: number;
  roadmap_id: number;
  stage: string;
  title: string;
  topic: string;
  resource_url: string;
  project_idea: string;
  week_number: number;
  is_completed: boolean;
}

export const careerService = {
  getRoles: async (): Promise<CareerRole[]> => {
    const res = await api.get("/api/career/roles");
    return res.data;
  },
  selectRole: async (roleId: string) => {
    const res = await api.post("/api/career/select-role", { role_id: roleId });
    return res.data;
  },
  getRoleMatch: async (roleId?: string): Promise<RoleMatchResult> => {
    const res = await api.get("/api/career/match", {
      params: roleId ? { role_id: roleId } : undefined,
    });
    return res.data;
  },
  getPlacementReadiness: async (roleId?: string): Promise<PlacementReadinessResult> => {
    const res = await api.get("/api/career/readiness", {
      params: roleId ? { role_id: roleId } : undefined,
    });
    return res.data;
  },
  getAnalytics: async (): Promise<SkillGrowthAnalytics> => {
    const res = await api.get("/api/career/analytics");
    return res.data;
  },
  askAssistant: async (message: string, roleId?: string) => {
    const res = await api.post("/api/career/assistant", {
      message,
      role_id: roleId,
    });
    return res.data as {
      reply: string;
      ai_powered: boolean;
      source_label: string;
      context_role: string;
    };
  },
  analyzeResume: async (file: File, targetRole?: string): Promise<ResumeAnalysisResult> => {
    const formData = new FormData();
    formData.append("file", file);
    if (targetRole) formData.append("target_role", targetRole);
    const res = await api.post("/api/resume/analyze", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  getResumeHistory: async (): Promise<ResumeAnalysisResult[]> => {
    const res = await api.get("/api/resume/history");
    return res.data;
  },
  getAdaptiveQuestions: async (topic?: string, difficulty = "Medium"): Promise<AdaptiveQuestion[]> => {
    const res = await api.get("/api/adaptive/questions", {
      params: { topic: topic || undefined, difficulty },
    });
    return res.data;
  },
  submitAdaptiveAssessment: async (
    skillName: string,
    difficulty: string,
    answers: { question_id: string; selected_index: number }[]
  ): Promise<AdaptiveSubmitResponse> => {
    const res = await api.post("/api/adaptive/submit", {
      skill_name: skillName,
      difficulty,
      answers,
    });
    return res.data;
  },
  generateRoadmap: async (roleId?: string) => {
    const res = await api.post("/api/adaptive/roadmap/generate", { role_id: roleId });
    return res.data as {
      roadmap_id: number;
      title: string;
      role_title: string;
      milestones: RoadmapMilestoneItem[];
    };
  },
  getMilestones: async (): Promise<RoadmapMilestoneItem[]> => {
    const res = await api.get("/api/adaptive/roadmap/milestones");
    return res.data;
  },
  toggleMilestone: async (milestoneId: number, isCompleted: boolean) => {
    const res = await api.patch(`/api/adaptive/roadmap/milestones/${milestoneId}`, {
      is_completed: isCompleted,
    });
    return res.data;
  },
};
