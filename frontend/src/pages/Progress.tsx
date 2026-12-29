import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Award,
  BookOpen,
  History,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import AppLayout from "../components/AppLayout";
import StatCard from "../components/statcard";
import {
  getApiErrorMessage,
  getAssessmentHistory,
  getRoadmaps,
} from "../services/api";
import type { AssessmentHistoryItem, RoadmapSummary } from "../types";

export default function Progress() {
  const navigate = useNavigate();

  const [history, setHistory] = useState<AssessmentHistoryItem[]>([]);
  const [roadmapSummary, setRoadmapSummary] = useState<RoadmapSummary>({
    total: 0,
    completed: 0,
    in_progress: 0,
    not_started: 0,
    completion_percentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      setLoading(true);
      setError("");
      const [historyData, roadmapData] = await Promise.all([
        getAssessmentHistory(),
        getRoadmaps(),
      ]);
      setHistory(historyData);
      if (roadmapData.summary) {
        setRoadmapSummary(roadmapData.summary);
      }
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to load progress data."));
    } finally {
      setLoading(false);
    }
  };

  const uniqueSkills = new Set(history.map((item) => item.skill_id)).size;
  const averageScore =
    history.length > 0
      ? (
          history.reduce((sum, item) => sum + item.score_percentage, 0) /
          history.length
        ).toFixed(1)
      : "0";

  // Chronological order for trend chart
  const trendData = [...history]
    .reverse()
    .map((item, idx) => ({
      attempt: `#${idx + 1} ${item.skill_name}`,
      score: item.score_percentage,
      date: new Date(item.assessed_at).toLocaleDateString(),
    }));

  return (
    <AppLayout
      title="My Progress"
      subtitle="Track your assessment trends and learning roadmap milestones"
    >
      <div className="space-y-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
            <button onClick={loadProgress} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Total Assessments"
            value={loading ? "..." : String(history.length)}
            subtitle="All completed attempts"
            icon={<History size={22} />}
            color="bg-indigo-100 text-indigo-700"
          />
          <StatCard
            title="Unique Skills"
            value={loading ? "..." : String(uniqueSkills)}
            subtitle="Skills evaluated"
            icon={<Target size={22} />}
            color="bg-blue-100 text-blue-700"
          />
          <StatCard
            title="Average Attempt Score"
            value={loading ? "..." : `${averageScore}%`}
            subtitle="Across all attempts"
            icon={<TrendingUp size={22} />}
            color="bg-emerald-100 text-emerald-700"
          />
          <StatCard
            title="Roadmap Completion"
            value={
              loading ? "..." : `${roadmapSummary.completion_percentage}%`
            }
            subtitle={`${roadmapSummary.completed}/${roadmapSummary.total} items done`}
            icon={<Award size={22} />}
            color="bg-amber-100 text-amber-700"
          />
        </div>

        {/* Score Trend Chart */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Assessment Score Trend
              </h2>
              <p className="text-sm text-slate-500">
                Chronological performance across your saved assessments
              </p>
            </div>
            <button
              onClick={() => navigate("/roadmap")}
              className="text-sm font-semibold text-indigo-600 hover:underline flex items-center gap-1"
            >
              <BookOpen size={16} /> View Roadmap
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500 py-10 text-center">
              Loading progress chart...
            </p>
          ) : trendData.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center">
              <p className="text-sm text-slate-500 mb-4">
                Complete assessments to visualize your learning trajectory over
                time.
              </p>
              <button
                onClick={() => navigate("/assessment")}
                className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700"
              >
                Start an Assessment
              </button>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="attempt"
                    tick={{ fontSize: 11, fill: "#475569" }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fontSize: 12, fill: "#475569" }}
                  />
                  <Tooltip formatter={(val) => [`${val}%`, "Score"]} />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#4f46e5"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#4f46e5" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Full History Table */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">
            Complete Assessment History
          </h2>

          {loading ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Loading records...
            </p>
          ) : history.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No assessment history found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-3 pr-4 font-semibold">Skill</th>
                    <th className="py-3 pr-4 font-semibold">Category</th>
                    <th className="py-3 pr-4 font-semibold">Score</th>
                    <th className="py-3 pr-4 font-semibold">Proficiency</th>
                    <th className="py-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((item) => (
                    <tr key={item.assessment_id}>
                      <td className="py-3 pr-4 font-semibold text-slate-800">
                        {item.skill_name}
                      </td>
                      <td className="py-3 pr-4 text-slate-500">
                        {item.category || "General"}
                      </td>
                      <td className="py-3 pr-4 font-bold text-indigo-600">
                        {item.score}/{item.max_score} ({item.score_percentage}%)
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-medium">
                          {item.proficiency_level}
                        </span>
                      </td>
                      <td className="py-3 text-slate-500">
                        {new Date(item.assessed_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
