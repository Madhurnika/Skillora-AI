export interface User {
  id: number;
  name: string;
  email: string;
  is_active?: boolean;
  created_at?: string;
}

export interface UserProfile extends User {
  total_assessments: number;
  skills_assessed: number;
  average_score: number;
  roadmap_total: number;
  roadmap_completed: number;
}

export interface Skill {
  id: number;
  name: string;
  category?: string | null;
  description?: string | null;
}

export interface Question {
  id: number;
  question?: string;
  question_text?: string;
  options: (string | { id: number; text: string })[];
}

export interface SkillGapResult {
  current_level: string;
  required_level: string;
  gap_score: number;
  gap_percentage: number;
  status: string;
}

export interface AssessmentResult {
  assessment_id?: number;
  skill_id: number;
  skill_name: string;
  total_questions: number;
  correct_answers: number;
  score_percentage: number;
  assessment_percentage?: number;
  proficiency_level: string;
  current_level?: string;
  skill_gap?: SkillGapResult;
  assessed_at?: string;
  message?: string;
}

export interface AssessmentHistoryItem {
  assessment_id: number;
  skill_id: number;
  skill_name: string;
  category?: string;
  score: number;
  max_score: number;
  score_percentage: number;
  proficiency_level: string;
  assessed_at: string;
}

export interface SkillChartPoint {
  skill_name: string;
  score_percentage: number;
  target_percentage: number;
  proficiency_level: string;
}

export interface RecommendedActivity {
  type: "improve" | "assess";
  skill_id: number;
  skill_name: string;
  title: string;
  description: string;
  action_path: string;
}

export interface DashboardData {
  total_assessments: number;
  skills_assessed: number;
  competency_score: number;
  skills_to_improve: number;
  learning_progress: number;
  roadmap_total: number;
  roadmap_completed: number;
  assessment_history: AssessmentHistoryItem[];
  skill_progress_chart: SkillChartPoint[];
  recommended_activities: RecommendedActivity[];
}

export interface SkillGapEntry {
  skill_id: number;
  skill_name: string;
  category: string;
  latest_score: number;
  required_score: number;
  raw_score: number;
  max_score: number;
  current_level: string;
  required_level: string;
  gap_score: number;
  gap_percentage: number;
  score_gap: number;
  status: string;
  priority: string;
  attempts: number;
  assessed_at: string;
  recommendation: string;
}

export interface SkillGapAnalysisResponse {
  required_level: string;
  required_score: number;
  summary: {
    total_skills_assessed: number;
    total_available_skills: number;
    average_score: number;
    overall_gap_percentage: number;
    strengths_count: number;
    weaknesses_count: number;
    readiness_score: number;
  };
  strengths: SkillGapEntry[];
  weaknesses: SkillGapEntry[];
  skill_gaps: SkillGapEntry[];
  unassessed_skills: Skill[];
}

export interface LearningResource {
  title: string;
  type: string;
  url: string;
}

export type RoadmapStatus = "Not Started" | "In Progress" | "Completed";

export interface RoadmapItem {
  id: number;
  user_id: number;
  skill_id?: number | null;
  skill_name?: string | null;
  title: string;
  description?: string | null;
  priority: string;
  estimated_duration?: string | null;
  topics: string[];
  resources: LearningResource[];
  status: RoadmapStatus;
  target_date?: string | null;
  created_at?: string | null;
}

export interface RoadmapSummary {
  total: number;
  completed: number;
  in_progress: number;
  not_started: number;
  completion_percentage: number;
}

export interface RoadmapResponse {
  items: RoadmapItem[];
  summary: RoadmapSummary;
  generated_count?: number;
  message?: string;
}
