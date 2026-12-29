import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import AppLayout from "../components/AppLayout";
import StatCard from "../components/statcard";
import { generateRoadmap, getApiErrorMessage } from "../services/api";
import { getSkillGapAnalysis } from "../services/skillGapService";
import type { AssessmentResult, SkillGapAnalysisResponse } from "../types";

const TARGET_LEVELS = ["Intermediate", "Advanced"];

export default function SkillGap() {
  const navigate = useNavigate();
  const location = useLocation();
  const latestResult = (location.state as { result?: AssessmentResult } | null)
    ?.result;

  const [requiredLevel, setRequiredLevel] = useState("Advanced");
  const [analysis, setAnalysis] = useState<SkillGapAnalysisResponse | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAnalysis(requiredLevel);
  }, [requiredLevel]);

  const loadAnalysis = async (level: string) => {
    try {
      setLoading(true);
      setError("");
      const data = await getSkillGapAnalysis(level);
      setAnalysis(data);
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to load skill gap analysis."));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    try {
      setGeneratingRoadmap(true);
      setError("");
      await generateRoadmap(requiredLevel);
      navigate("/roadmap");
    } catch (err: any) {
      setError(
        getApiErrorMessage(err, "Unable to generate personalized roadmap.")
      );
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  const statusBadgeClass = (status: string) => {
    switch (status) {
      case "No Gap":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Low Gap":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Moderate Gap":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-red-50 text-red-700 border-red-200";
    }
  };

  return (
    <AppLayout
      title="Skill Gap Analysis"
      subtitle="Compare your assessment scores against target proficiency benchmarks"
    >
      <div className="space-y-8">
        {/* Highlight latest completed assessment if navigated directly from Assessment */}
        {latestResult && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-indigo-600 uppercase">
                Latest Assessment Saved
              </p>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                {latestResult.skill_name}:{" "}
                {Number(latestResult.score_percentage).toFixed(1)}% (
                {latestResult.proficiency_level})
              </h2>
            </div>
            <button
              onClick={() => navigate("/assessment")}
              className="text-sm font-semibold text-indigo-700 hover:underline self-start sm:self-center"
            >
              Assess Another Skill →
            </button>
          </div>
        )}

        {/* Controls Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-slate-700">
              Target Proficiency Level:
            </span>
            {TARGET_LEVELS.map((level) => (
              <button
                key={level}
                onClick={() => setRequiredLevel(level)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  requiredLevel === level
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {level} ({level === "Advanced" ? "80%" : "60%"})
              </button>
            ))}
          </div>

          {analysis && analysis.summary.total_skills_assessed > 0 && (
            <button
              onClick={handleGenerateRoadmap}
              disabled={generatingRoadmap}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition"
            >
              <Sparkles size={17} />
              {generatingRoadmap
                ? "Generating Roadmap..."
                : "Generate Personalized Roadmap"}
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
            <button
              onClick={() => loadAnalysis(requiredLevel)}
              className="text-xs font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            Analyzing your skill gaps...
          </div>
        ) : !analysis || analysis.summary.total_skills_assessed === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
            <Target size={42} className="mx-auto text-indigo-500" />
            <h2 className="text-xl font-bold text-slate-800">
              No Assessments Found Yet
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Complete at least one skill assessment so we can calculate your
              skill gaps, strengths, weaknesses, and personalized roadmap.
            </p>
            <button
              onClick={() => navigate("/assessment")}
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 inline-flex items-center gap-2"
            >
              Take Your First Assessment <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <StatCard
                title="Readiness Score"
                value={`${analysis.summary.readiness_score}%`}
                subtitle={`Target: ${analysis.required_level} (${analysis.required_score}%)`}
                icon={<Target size={22} />}
                color="bg-indigo-100 text-indigo-700"
              />
              <StatCard
                title="Average Score"
                value={`${analysis.summary.average_score}%`}
                subtitle={`Across ${analysis.summary.total_skills_assessed} assessed skill(s)`}
                icon={<TrendingUp size={22} />}
                color="bg-blue-100 text-blue-700"
              />
              <StatCard
                title="Strengths"
                value={String(analysis.summary.strengths_count)}
                subtitle="Skills meeting target"
                icon={<CheckCircle2 size={22} />}
                color="bg-emerald-100 text-emerald-700"
              />
              <StatCard
                title="Skills Needing Focus"
                value={String(analysis.summary.weaknesses_count)}
                subtitle={`Avg gap: ${analysis.summary.overall_gap_percentage}%`}
                icon={<AlertTriangle size={22} />}
                color="bg-amber-100 text-amber-700"
              />
            </div>

            {/* Bar Chart Comparison */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-800">
                  Current Score vs. Target Benchmark
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Visual comparison of your latest proficiency against the{" "}
                  {analysis.required_level} ({analysis.required_score}%) goal
                </p>
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analysis.skill_gaps}
                    margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="skill_name"
                      tick={{ fontSize: 12, fill: "#475569" }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      unit="%"
                      tick={{ fontSize: 12, fill: "#475569" }}
                    />
                    <Tooltip formatter={(val) => `${val}%`} />
                    <Legend />
                    <Bar
                      dataKey="latest_score"
                      name="Your Score"
                      fill="#4f46e5"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="required_score"
                      name={`Required (${analysis.required_level})`}
                      fill="#cbd5e1"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Strengths & Weaknesses */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="text-emerald-600" size={21} />
                  <h2 className="text-lg font-bold text-slate-800">
                    Identified Strengths ({analysis.strengths.length})
                  </h2>
                </div>

                {analysis.strengths.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No skills have reached the {analysis.required_level} target
                    yet. Keep practicing!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {analysis.strengths.map((item) => (
                      <div
                        key={item.skill_id}
                        className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">
                            {item.skill_name}
                          </span>
                          <span className="text-sm font-bold text-emerald-700">
                            {item.latest_score}% ({item.current_level})
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5">
                          {item.recommendation}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="text-amber-600" size={21} />
                  <h2 className="text-lg font-bold text-slate-800">
                    Areas Needing Improvement ({analysis.weaknesses.length})
                  </h2>
                </div>

                {analysis.weaknesses.length === 0 ? (
                  <p className="text-sm text-emerald-700 font-medium">
                    Great work! You have no remaining skill gaps at the{" "}
                    {analysis.required_level} level.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {analysis.weaknesses.map((item) => (
                      <div
                        key={item.skill_id}
                        className="p-4 rounded-xl bg-amber-50/60 border border-amber-200"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-800">
                            {item.skill_name}
                          </span>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            {item.priority} Priority • {item.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">
                          Current: {item.latest_score}% ({item.current_level}) •
                          Target: {item.required_score}%
                        </p>
                        <p className="text-xs text-slate-700 mt-1.5">
                          {item.recommendation}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Detailed Gap Breakdown */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-5">
                Detailed Competency Gap Breakdown
              </h2>

              <div className="space-y-4">
                {analysis.skill_gaps.map((item) => (
                  <div
                    key={item.skill_id}
                    className="border border-slate-200 rounded-xl p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-800">
                            {item.skill_name}
                          </h3>
                          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {item.attempts} attempt(s) • Latest:{" "}
                          {item.current_level} ({item.latest_score}%) vs Target:{" "}
                          {item.required_level} ({item.required_score}%)
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full border ${statusBadgeClass(
                            item.status
                          )}`}
                        >
                          {item.status} ({item.gap_percentage}% gap)
                        </span>
                      </div>
                    </div>

                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          item.gap_score === 0
                            ? "bg-emerald-500"
                            : item.gap_score === 1
                            ? "bg-blue-500"
                            : item.gap_score === 2
                            ? "bg-amber-500"
                            : "bg-red-500"
                        }`}
                        style={{
                          width: `${Math.min(100, item.latest_score)}%`,
                        }}
                      />
                    </div>

                    <p className="text-sm text-slate-600">
                      {item.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Unassessed Skills */}
            {analysis.unassessed_skills.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800">
                      Skills Not Yet Assessed ({analysis.unassessed_skills.length})
                    </h2>
                    <p className="text-sm text-slate-500">
                      Assess more skills to get a complete competency profile
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("/assessment")}
                    className="text-sm font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                  >
                    <BookOpen size={16} /> Go to Assessments
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {analysis.unassessed_skills.map((skill) => (
                    <button
                      key={skill.id}
                      onClick={() => navigate("/assessment")}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50 text-xs font-medium text-slate-700 transition"
                    >
                      {skill.name}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
