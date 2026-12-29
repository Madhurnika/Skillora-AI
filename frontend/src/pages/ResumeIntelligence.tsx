import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, FileSearch, Sparkles, Upload } from "lucide-react";
import AppLayout from "../components/AppLayout";
import { getApiErrorMessage } from "../services/api";
import {
  careerService,
  type CareerRole,
  type ResumeAnalysisResult,
} from "../services/careerService";

export default function ResumeIntelligence() {
  const [roles, setRoles] = useState<CareerRole[]>([]);
  const [selectedRole, setSelectedRole] = useState("full-stack-developer");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);
  const [history, setHistory] = useState<ResumeAnalysisResult[]>([]);

  useEffect(() => {
    careerService.getRoles().then(setRoles).catch(() => {});
    careerService.getResumeHistory().then(setHistory).catch(() => {});
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a PDF or DOCX resume file.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await careerService.analyzeResume(file, selectedRole);
      setResult(data);
      setHistory((prev) => [data, ...prev]);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to analyze resume."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="AI Resume Intelligence">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileSearch className="text-indigo-600" /> AI Resume Intelligence
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Upload your PDF or DOCX resume to extract technical skills, compare against target roles, and get improvement insights.
          </p>
        </div>

        <form
          onSubmit={handleAnalyze}
          className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Target Career Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Resume File (PDF or DOCX, max 5MB)
              </label>
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-4 py-2.5 rounded-xl">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition"
          >
            <Upload size={16} />
            {loading ? "Analyzing Resume..." : "Analyze Resume"}
          </button>
        </form>

        {result && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Analysis: {result.filename}
                </h2>
                <p className="text-sm text-slate-500">
                  Target Role: <span className="font-semibold text-slate-700">{result.target_role}</span>
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${
                  result.ai_powered
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                <Sparkles size={13} />
                {result.ai_powered ? "AI-Powered Insights" : "Rule-Based Analysis"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-3">
                  Detected Skills ({result.detected_skills.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.detected_skills.length ? (
                    result.detected_skills.map((s) => (
                      <span
                        key={s}
                        className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No technical keywords detected.</p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-3">
                  Missing Role Skills ({result.missing_skills.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.missing_skills.length ? (
                    result.missing_skills.map((s) => (
                      <span
                        key={s}
                        className="px-3 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-emerald-600 font-medium">
                      All core role skills detected!
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="bg-slate-50 rounded-xl p-4">
                <h3 className="text-sm font-bold text-slate-800 mb-2">Competency Insights</h3>
                <ul className="space-y-1.5 text-sm text-slate-600">
                  {result.insights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 size={15} className="text-indigo-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-50 rounded-xl p-4">
                <h3 className="text-sm font-bold text-slate-800 mb-2">Improvement Suggestions</h3>
                <ul className="space-y-1.5 text-sm text-slate-600">
                  {result.suggestions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Sparkles size={15} className="text-amber-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-3">Recent Resume Analyses</h3>
            <div className="divide-y divide-slate-100">
              {history.map((h) => (
                <div key={h.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-800">{h.filename}</p>
                    <p className="text-xs text-slate-500">
                      Role: {h.target_role} • {h.detected_skills.length} skills detected
                    </p>
                  </div>
                  <button
                    onClick={() => setResult(h)}
                    className="text-indigo-600 font-semibold hover:underline"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
