import { useEffect, useState } from "react";
import { Briefcase, CheckCircle2, Info, Target } from "lucide-react";
import AppLayout from "../components/AppLayout";
import {
  careerService,
  type CareerRole,
  type RoleMatchResult,
} from "../services/careerService";

export default function CareerMatch() {
  const [roles, setRoles] = useState<CareerRole[]>([]);
  const [selectedRole, setSelectedRole] = useState("full-stack-developer");
  const [match, setMatch] = useState<RoleMatchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadMatch = async (roleId?: string) => {
    setLoading(true);
    try {
      const data = await careerService.getRoleMatch(roleId);
      setMatch(data);
      setSelectedRole(data.role_id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    careerService.getRoles().then(setRoles).catch(() => {});
    loadMatch();
  }, []);

  const handleSelectRole = async (roleId: string) => {
    setSelectedRole(roleId);
    setSaving(true);
    try {
      await careerService.selectRole(roleId);
      await loadMatch(roleId);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title="Career Role Matching">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="text-indigo-600" /> Career Role Matching
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Select your target career role to benchmark your assessed competencies against industry expectations.
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {roles.map((r) => {
            const active = r.id === selectedRole;
            return (
              <button
                key={r.id}
                onClick={() => handleSelectRole(r.id)}
                disabled={saving}
                className={`p-3.5 rounded-xl border text-left transition ${
                  active
                    ? "border-indigo-600 bg-indigo-50 text-indigo-800 shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <p className="text-sm font-bold">{r.title}</p>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {r.required_skills.length} core skills
                </p>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500">
            Calculating role match...
          </div>
        ) : (
          match && (
            <div className="space-y-6">
              {/* Match Summary */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    Selected Target Role
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900 mt-1">
                    {match.role_title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                    {match.description}
                  </p>
                </div>
                <div className="shrink-0 bg-indigo-50 rounded-2xl px-6 py-4 text-center">
                  <p className="text-xs font-semibold text-indigo-700 uppercase">
                    Skill Match
                  </p>
                  <p className="text-4xl font-extrabold text-indigo-700 mt-1">
                    {match.match_percentage}%
                  </p>
                </div>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-emerald-700 mb-3">
                    Strong Skills ({match.strong_skills.length})
                  </h3>
                  <div className="space-y-2">
                    {match.strong_skills.length ? (
                      match.strong_skills.map((s) => (
                        <div key={s.skill} className="flex justify-between text-sm bg-emerald-50 px-3 py-2 rounded-lg">
                          <span className="font-medium text-slate-800">{s.skill}</span>
                          <span className="font-bold text-emerald-700">{s.current_level}%</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No skills above target yet.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-amber-700 mb-3">
                    Needs Improvement ({match.skills_requiring_improvement.length})
                  </h3>
                  <div className="space-y-2">
                    {match.skills_requiring_improvement.length ? (
                      match.skills_requiring_improvement.map((s) => (
                        <div key={s.skill} className="flex justify-between text-sm bg-amber-50 px-3 py-2 rounded-lg">
                          <span className="font-medium text-slate-800">{s.skill}</span>
                          <span className="font-bold text-amber-700">
                            {s.current_level}% / {s.expected_level}%
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No partial gaps.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-red-700 mb-3">
                    Missing Skills ({match.missing_skills.length})
                  </h3>
                  <div className="space-y-2">
                    {match.missing_skills.length ? (
                      match.missing_skills.map((s) => (
                        <div key={s.skill} className="flex justify-between text-sm bg-red-50 px-3 py-2 rounded-lg">
                          <span className="font-medium text-slate-800">{s.skill}</span>
                          <span className="font-bold text-red-700">Target {s.expected_level}%</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-emerald-600 font-medium">All required skills assessed!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Next Steps & Formula */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Target size={16} className="text-indigo-600" /> Recommended Next Steps
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {match.recommended_next_steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-indigo-600 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">
                  <Info size={15} className="shrink-0 mt-0.5" />
                  <span>{match.formula_explanation}</span>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </AppLayout>
  );
}
