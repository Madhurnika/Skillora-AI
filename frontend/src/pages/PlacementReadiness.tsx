import { useEffect, useState } from "react";
import { Award, CheckCircle2, Info } from "lucide-react";
import AppLayout from "../components/AppLayout";
import {
  careerService,
  type PlacementReadinessResult,
} from "../services/careerService";

export default function PlacementReadiness() {
  const [data, setData] = useState<PlacementReadinessResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    careerService
      .getPlacementReadiness()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout title="Placement Readiness">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="text-indigo-600" /> Placement Readiness Analyzer
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Objective readiness score combining your target role match, assessment performance, and learning roadmap progress.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500">
            Calculating placement readiness...
          </div>
        ) : (
          data && (
            <>
              <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                    Target Role: {data.role_title}
                  </p>
                  <h2 className="text-3xl font-extrabold mt-1">
                    {data.readiness_level}
                  </h2>
                  <p className="text-sm text-indigo-100 mt-1">
                    Competency-based placement readiness indicator
                  </p>
                </div>
                <div className="bg-white/15 backdrop-blur rounded-2xl px-7 py-4 text-center">
                  <p className="text-xs uppercase font-semibold text-indigo-100">
                    Readiness Score
                  </p>
                  <p className="text-4xl font-extrabold mt-1">
                    {data.readiness_score}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">
                    Role Skill Match ({data.breakdown.role_skill_match_weight})
                  </p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {data.breakdown.role_skill_match}%
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">
                    Avg Assessment ({data.breakdown.average_assessment_weight})
                  </p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {data.breakdown.average_assessment_score}%
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">
                    Roadmap Completion ({data.breakdown.roadmap_completion_weight})
                  </p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {data.breakdown.roadmap_completion_rate}%
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Recommended Improvements
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {data.recommended_improvements.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-indigo-600 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-50 p-3.5 rounded-xl">
                  <Info size={16} className="shrink-0 mt-0.5" />
                  <span>{data.methodology}</span>
                </div>
              </div>
            </>
          )
        )}
      </div>
    </AppLayout>
  );
}
