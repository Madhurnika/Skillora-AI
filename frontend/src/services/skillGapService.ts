import api from "./api";
import type { SkillGapAnalysisResponse } from "../types";

export interface SkillGapRequest {
  current_level: string;
  required_level?: string;
}

export interface SkillGapResponse {
  current_level: string;
  required_level: string;
  gap_score: number;
  gap_percentage: number;
  status: string;
}

export const calculateSkillGap = async (
  data: SkillGapRequest
): Promise<SkillGapResponse> => {
  const response = await api.post("/api/skill-gap/calculate", data);
  return response.data;
};

export const getSkillGapAnalysis = async (
  requiredLevel = "Advanced"
): Promise<SkillGapAnalysisResponse> => {
  const response = await api.get("/api/skill-gap/analysis", {
    params: { required_level: requiredLevel },
  });
  return response.data;
};
