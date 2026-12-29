import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Sparkles,
  Trash2,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import {
  deleteRoadmapItem,
  generateRoadmap,
  getApiErrorMessage,
  getRoadmaps,
  updateRoadmapStatus,
} from "../services/api";
import type { RoadmapItem, RoadmapStatus, RoadmapSummary } from "../types";

const STATUS_OPTIONS: RoadmapStatus[] = [
  "Not Started",
  "In Progress",
  "Completed",
];

const initialSummary: RoadmapSummary = {
  total: 0,
  completed: 0,
  in_progress: 0,
  not_started: 0,
  completion_percentage: 0,
};

export default function LearningRoadmap() {
  const navigate = useNavigate();

  const [items, setItems] = useState<RoadmapItem[]>([]);
  const [summary, setSummary] = useState<RoadmapSummary>(initialSummary);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadRoadmaps();
  }, []);

  const loadRoadmaps = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getRoadmaps();
      setItems(data.items || []);
      setSummary(data.summary || initialSummary);
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to load learning roadmap."));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setError("");
      setMessage("");
      const data = await generateRoadmap("Advanced");
      setItems(data.items || []);
      setSummary(data.summary || initialSummary);
      if (data.message) setMessage(data.message);
    } catch (err: any) {
      setError(
        getApiErrorMessage(
          err,
          "Unable to generate roadmap. Please complete at least one assessment first."
        )
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusChange = async (
    roadmapId: number,
    newStatus: RoadmapStatus
  ) => {
    try {
      setUpdatingId(roadmapId);
      setError("");
      await updateRoadmapStatus(roadmapId, newStatus);
      await loadRoadmaps();
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to update roadmap status."));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (roadmapId: number) => {
    try {
      setUpdatingId(roadmapId);
      setError("");
      await deleteRoadmapItem(roadmapId);
      await loadRoadmaps();
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to delete roadmap item."));
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredItems =
    statusFilter === "All"
      ? items
      : items.filter((item) => item.status === statusFilter);

  const priorityBadge = (priority: string) => {
    if (priority === "High") return "bg-red-50 text-red-700 border-red-200";
    if (priority === "Medium")
      return "bg-amber-50 text-amber-700 border-amber-200";
    return "bg-blue-50 text-blue-700 border-blue-200";
  };

  return (
    <AppLayout
      title="Personalized Learning Roadmap"
      subtitle="Structured topics, resources, priorities, and target timelines tailored to your skill gaps"
    >
      <div className="space-y-6">
        {/* Progress Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700">
                Overall Roadmap Completion
              </span>
              <span className="font-bold text-indigo-600">
                {summary.completion_percentage}% ({summary.completed}/
                {summary.total} completed)
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all"
                style={{ width: `${summary.completion_percentage}%` }}
              />
            </div>
            <p className="text-xs text-slate-500">
              {summary.not_started} Not Started • {summary.in_progress} In
              Progress • {summary.completed} Completed
            </p>
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 shrink-0 transition"
          >
            <Sparkles size={17} />
            {generating
              ? "Generating Roadmap..."
              : "Generate / Sync Roadmap from Skill Gaps"}
          </button>
        </div>

        {message && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-xl flex items-center gap-2 text-sm">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => navigate("/assessment")}
              className="font-semibold underline shrink-0"
            >
              Take Assessment
            </button>
          </div>
        )}

        {/* Filter Tabs */}
        {items.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {["All", ...STATUS_OPTIONS].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  statusFilter === status
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            Loading your learning roadmap...
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
            <BookOpen size={42} className="mx-auto text-indigo-500" />
            <h2 className="text-xl font-bold text-slate-800">
              No Learning Roadmap Items Yet
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Take skill assessments first, then click{" "}
              <strong>Generate / Sync Roadmap from Skill Gaps</strong> to build
              your personalized PostgreSQL-backed study plan.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700"
              >
                Generate from My Assessments
              </button>
              <button
                onClick={() => navigate("/assessment")}
                className="border border-slate-300 text-slate-700 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-50"
              >
                Go to Assessments
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.skill_name && (
                        <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">
                          {item.skill_name}
                        </span>
                      )}
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${priorityBadge(
                          item.priority
                        )}`}
                      >
                        {item.priority} Priority
                      </span>
                      {item.estimated_duration && (
                        <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                          <Clock size={13} /> {item.estimated_duration}
                        </span>
                      )}
                      {item.target_date && (
                        <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                          <Calendar size={13} /> Target:{" "}
                          {new Date(item.target_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-sm text-slate-600">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={item.status}
                      disabled={updatingId === item.id}
                      onChange={(e) =>
                        handleStatusChange(
                          item.id,
                          e.target.value as RoadmapStatus
                        )
                      }
                      className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={updatingId === item.id}
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
                      title="Remove roadmap item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {/* Topics & Resources */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">
                      Key Topics to Cover
                    </h4>
                    {item.topics.length > 0 ? (
                      <ul className="space-y-1.5 text-sm text-slate-700">
                        {item.topics.map((topic, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-indigo-500 mt-1">•</span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-400">
                        No topics listed.
                      </p>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">
                      Recommended Resources
                    </h4>
                    {item.resources.length > 0 ? (
                      <div className="space-y-2">
                        {item.resources.map((res, idx) => (
                          <a
                            key={idx}
                            href={res.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 text-sm transition"
                          >
                            <div>
                              <p className="font-medium text-slate-800">
                                {res.title}
                              </p>
                              <p className="text-xs text-slate-500">
                                {res.type}
                              </p>
                            </div>
                            <ExternalLink
                              size={15}
                              className="text-indigo-600 shrink-0"
                            />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">
                        No resources listed.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
