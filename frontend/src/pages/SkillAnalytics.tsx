import { useEffect, useState } from "react";
import { BarChart3, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppLayout from "../components/AppLayout";
import {
  careerService,
  type SkillGrowthAnalytics,
} from "../services/careerService";

export default function SkillAnalytics() {
  const [data, setData] = useState<SkillGrowthAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    careerService
      .getAnalytics()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout title="Skill Growth Analytics">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="text-indigo-600" /> Skill Growth Analytics
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Track your previous vs. latest assessment scores, skill competencies, and roadmap completion.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500">
            Loading analytics...
          </div>
        ) : (
          data && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Total Assessments</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">{data.total_assessments}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Overall Latest Avg</p>
                  <p className="text-3xl font-bold text-indigo-600 mt-2">{data.overall_latest_score}%</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Improvement</p>
                  <p className="text-3xl font-bold text-emerald-600 mt-2 flex items-center gap-1">
                    <TrendingUp size={22} />
                    {data.overall_improvement_pct >= 0 ? "+" : ""}
                    {data.overall_improvement_pct}%
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Roadmap Completion</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {data.roadmap_completion.percentage}%
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {data.roadmap_completion.completed} / {data.roadmap_completion.total} milestones
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 mb-4">
                    Previous vs. Latest Score by Skill
                  </h2>
                  {data.previous_vs_latest.length ? (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.previous_vs_latest}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="skill" tick={{ fontSize: 12 }} />
                          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="previous_score" name="Previous %" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                          <Bar dataKey="latest_score" name="Latest %" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 py-12 text-center">
                      Complete assessments to view skill comparison charts.
                    </p>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 mb-4">
                    Progress Over Time
                  </h2>
                  {data.progress_over_time.length ? (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data.progress_over_time}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="skill" tick={{ fontSize: 12 }} />
                          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Line
                            type="monotone"
                            dataKey="score"
                            name="Score %"
                            stroke="#4f46e5"
                            strokeWidth={2.5}
                            dot={{ r: 4 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 py-12 text-center">
                      No assessment timeline data yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-emerald-700 mb-3">Strongest Skills</h3>
                  <div className="space-y-2">
                    {data.strongest_skills.map((s) => (
                      <div key={s.skill} className="flex justify-between text-sm bg-emerald-50 px-3.5 py-2.5 rounded-xl">
                        <span className="font-semibold text-slate-800">{s.skill}</span>
                        <span className="font-bold text-emerald-700">{s.latest_score}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-amber-700 mb-3">Weakest Skills</h3>
                  <div className="space-y-2">
                    {data.weakest_skills.map((s) => (
                      <div key={s.skill} className="flex justify-between text-sm bg-amber-50 px-3.5 py-2.5 rounded-xl">
                        <span className="font-semibold text-slate-800">{s.skill}</span>
                        <span className="font-bold text-amber-700">{s.latest_score}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )
        )}
      </div>
    </AppLayout>
  );
}
