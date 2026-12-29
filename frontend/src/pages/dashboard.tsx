import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Brain,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  History,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import AppLayout from "../components/AppLayout";
import StatCard from "../components/statcard";
import { getApiErrorMessage, getDashboardData } from "../services/api";
import type { DashboardData } from "../types";

const initialDashboardData: DashboardData = {
  total_assessments: 0,
  skills_assessed: 0,
  competency_score: 0,
  skills_to_improve: 0,
  learning_progress: 0,
  roadmap_total: 0,
  roadmap_completed: 0,
  assessment_history: [],
  skill_progress_chart: [],
  recommended_activities: [],
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [user] = useState<{ name?: string; email?: string } | null>(() => {
    try {
      const storedUser = localStorage.getItem("user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });
  const [dashboardData, setDashboardData] =
    useState<DashboardData>(initialDashboardData);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setDashboardError("");
      const data = await getDashboardData();
      setDashboardData({
        ...initialDashboardData,
        ...data,
      });
    } catch (err: unknown) {
      setDashboardError(
        getApiErrorMessage(err, "Unable to load dashboard statistics.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const userName = user?.name || "Student";

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Your competency development overview"
    >
      <div className="space-y-8">
        {/* WELCOME SECTION */}
        <section className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 rounded-2xl p-7 md:p-9 text-white relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-2 text-indigo-100 text-sm mb-3">
              <Sparkles size={17} />
              AI-Powered Learning Experience
            </div>

            <h1 className="text-2xl md:text-3xl font-bold mb-3">
              Welcome, {userName}!
            </h1>

            <p className="text-indigo-100 leading-relaxed mb-6">
              Discover your competency gaps, receive personalized learning
              recommendations and build the skills needed for your career.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate("/assessment")}
                className="bg-white text-indigo-700 px-5 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-indigo-50 transition"
              >
                Explore Your Learning Path
                <ArrowUpRight size={18} />
              </button>

              <button
                onClick={() => navigate("/skill-gap")}
                className="bg-indigo-500/40 text-white border border-white/25 px-5 py-3 rounded-xl font-semibold hover:bg-indigo-500/60 transition"
              >
                View Skill Gap Analysis
              </button>
            </div>
          </div>

          <div className="absolute right-8 bottom-0 opacity-10 hidden lg:block">
            <GraduationCap size={190} />
          </div>
        </section>

        {/* STATISTICS */}
        <section>
          <h2 className="text-lg font-bold text-slate-800 mb-5">
            Competency Overview
          </h2>

          {dashboardError && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm mb-4 flex items-center justify-between gap-3">
              <span>{dashboardError}</span>
              <button
                onClick={fetchDashboardData}
                className="text-xs font-semibold underline shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard
              title="Skills Assessed"
              value={loading ? "..." : String(dashboardData.skills_assessed)}
              subtitle="Unique skills assessed"
              icon={<Brain size={22} />}
              color="bg-indigo-100 text-indigo-700"
            />

            <StatCard
              title="Competency Score"
              value={loading ? "..." : `${dashboardData.competency_score}%`}
              subtitle="Average latest proficiency"
              icon={<Target size={22} />}
              color="bg-blue-100 text-blue-700"
            />

            <StatCard
              title="Skills to Improve"
              value={loading ? "..." : String(dashboardData.skills_to_improve)}
              subtitle="Skills below 80%"
              icon={<TrendingUp size={22} />}
              color="bg-amber-100 text-amber-700"
            />

            <StatCard
              title="Learning Progress"
              value={loading ? "..." : `${dashboardData.learning_progress}%`}
              subtitle={
                dashboardData.roadmap_total > 0
                  ? `${dashboardData.roadmap_completed}/${dashboardData.roadmap_total} roadmap items completed`
                  : "Generate a roadmap to track"
              }
              icon={<Award size={22} />}
              color="bg-green-100 text-green-700"
            />
          </div>
        </section>

        {/* PROGRESS CHART & RECOMMENDED LEARNING ACTIVITIES */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="font-bold text-slate-800 text-lg">
                  Skill Proficiency Overview
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Latest scores compared against the 80% Advanced benchmark
                </p>
              </div>
              <Target className="text-indigo-600" size={25} />
            </div>

            {loading ? (
              <p className="text-sm text-slate-500 py-12 text-center">
                Loading chart data...
              </p>
            ) : dashboardData.skill_progress_chart.length === 0 ? (
              <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center">
                <Brain size={38} className="mx-auto text-indigo-500 mb-3" />
                <h3 className="font-semibold text-slate-800">
                  Begin Your Competency Assessment
                </h3>
                <p className="text-sm text-slate-500 mt-2 mb-5">
                  Evaluate your current skills to unlock proficiency charts and
                  personalized skill gap insights.
                </p>
                <button
                  onClick={() => navigate("/assessment")}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium"
                >
                  Start Assessment
                </button>
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dashboardData.skill_progress_chart}
                    margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="skill_name"
                      tick={{ fontSize: 12, fill: "#475569" }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 12, fill: "#475569" }}
                      unit="%"
                    />
                    <Tooltip
                      formatter={(value) => [`${value}%`, "Score"]}
                    />
                    <ReferenceLine
                      y={80}
                      stroke="#16a34a"
                      strokeDasharray="4 4"
                      label={{
                        value: "Target 80%",
                        position: "insideTopRight",
                        fill: "#16a34a",
                        fontSize: 11,
                      }}
                    />
                    <Bar
                      dataKey="score_percentage"
                      name="Current Score"
                      fill="#4f46e5"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* RECOMMENDED LEARNING ACTIVITIES */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="text-indigo-600" size={21} />
              <h2 className="font-bold text-slate-800">
                Recommended Activities
              </h2>
            </div>

            <div className="bg-indigo-50 rounded-xl p-4 mb-4">
              <p className="text-sm font-semibold text-indigo-800">
                Personalized Learning Insights
              </p>
              <p className="text-sm text-slate-600 mt-1">
                {dashboardData.total_assessments > 0
                  ? `You completed ${dashboardData.total_assessments} assessment(s) across ${dashboardData.skills_assessed} skill(s).`
                  : "Complete an assessment to unlock personalized learning recommendations."}
              </p>
            </div>

            <div className="space-y-3 flex-1">
              {dashboardData.recommended_activities.length > 0 ? (
                dashboardData.recommended_activities.map((activity, idx) => (
                  <button
                    key={`${activity.skill_id}-${idx}`}
                    onClick={() => navigate(activity.action_path)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {activity.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {activity.description}
                      </p>
                    </div>
                    <ChevronRight
                      size={17}
                      className="text-indigo-600 shrink-0 mt-0.5"
                    />
                  </button>
                ))
              ) : (
                <div className="space-y-3 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <ChevronRight size={17} className="text-indigo-600" />
                    Identify competency gaps
                  </div>
                  <div className="flex items-center gap-2">
                    <ChevronRight size={17} className="text-indigo-600" />
                    Generate a personalized roadmap
                  </div>
                  <div className="flex items-center gap-2">
                    <ChevronRight size={17} className="text-indigo-600" />
                    Improve your proficiency
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ASSESSMENT HISTORY */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Assessment History
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Your saved competency assessment records
              </p>
            </div>
            <History size={23} className="text-indigo-600" />
          </div>

          {loading ? (
            <p className="text-sm text-slate-500 text-center py-6">
              Loading assessment history...
            </p>
          ) : dashboardData.assessment_history.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center">
              <ClipboardCheck
                size={35}
                className="mx-auto text-indigo-400 mb-3"
              />
              <h3 className="font-semibold text-slate-800">
                No assessments yet
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                Complete your first assessment to see your history here.
              </p>
              <button
                onClick={() => navigate("/assessment")}
                className="mt-4 bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700"
              >
                Start Assessment
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {dashboardData.assessment_history.slice(0, 6).map((item) => (
                <div
                  key={item.assessment_id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 last:border-0"
                >
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {item.skill_name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(item.assessed_at).toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Score: {item.score}/{item.max_score}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-indigo-600">
                      {item.score_percentage}%
                    </span>
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-medium">
                      {item.proficiency_level}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* LEARNING MODULES */}
        <section id="learning">
          <h2 className="text-lg font-bold text-slate-800 mb-5">
            Explore Learning Modules
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            <ModuleCard
              icon={<Target size={23} />}
              title="Competency Assessment"
              description="Evaluate your knowledge and proficiency across different competencies."
              onClick={() => navigate("/assessment")}
            />

            <ModuleCard
              icon={<Brain size={23} />}
              title="AI Skill Gap Analysis"
              description="Discover the difference between your current and required competencies."
              onClick={() => navigate("/skill-gap")}
            />

            <ModuleCard
              icon={<BookOpen size={23} />}
              title="Personalized Roadmap"
              description="Get a structured learning path based on your competency gaps."
              onClick={() => navigate("/roadmap")}
            />

            <ModuleCard
              icon={<ClipboardCheck size={23} />}
              title="Practice Quizzes"
              description="Practice skill questions with instant answer verification."
              onClick={() => navigate("/quizzes")}
            />

            <ModuleCard
              icon={<TrendingUp size={23} />}
              title="Progress Tracking"
              description="Monitor your improvement through assessments and learning activities."
              onClick={() => navigate("/progress")}
            />

            <ModuleCard
              icon={<GraduationCap size={23} />}
              title="Profile & Progress"
              description="Manage your learner profile and review overall milestones."
              onClick={() => navigate("/profile")}
            />
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

function ModuleCard({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:border-indigo-200 transition text-left w-full"
    >
      <div className="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-slate-800 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
    </button>
  );
}
