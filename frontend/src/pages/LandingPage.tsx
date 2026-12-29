import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Brain,
  Briefcase,
  CheckCircle2,
  FileSearch,
  Map,
  Target,
} from "lucide-react";

const FEATURES = [
  {
    icon: FileSearch,
    title: "AI Resume Intelligence",
    desc: "Upload PDF or DOCX resumes to extract technical skills, spot missing role competencies, and get actionable improvements.",
  },
  {
    icon: Briefcase,
    title: "Career Role Matching",
    desc: "Benchmark your assessed skills against 8 industry roles with transparent, weighted match calculations.",
  },
  {
    icon: Target,
    title: "Adaptive Assessments",
    desc: "Topic-based Easy, Medium, and Hard assessments with performance-driven progression and answer explanations.",
  },
  {
    icon: Map,
    title: "Personalized AI Roadmap",
    desc: "Structured weekly learning stages, curated resources, and practical projects tailored to your exact skill gaps.",
  },
  {
    icon: BarChart3,
    title: "Skill Growth Analytics",
    desc: "Track previous vs. latest scores, improvement percentages, and milestone completion over time.",
  },
  {
    icon: Award,
    title: "Placement Readiness",
    desc: "Transparent readiness score combining role match, assessment performance, and roadmap progress.",
  },
];

const ROLES = [
  "Java Developer",
  "Python Developer",
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Data Analyst",
  "AI/ML Engineer",
  "Software Engineer",
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center text-white">
              <Brain size={22} />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Skillora AI
              </span>
              <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                2.0
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/login")}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 transition"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate("/register")}
              className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-sm"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-6">
          <Bot size={15} />
          AI-Powered Competency Assessment &amp; Career Readiness Platform
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-tight">
          Bridge Your Skill Gaps.{" "}
          <span className="text-indigo-600">Accelerate Your Placement.</span>
        </h1>
        <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
          Skillora AI evaluates your technical competencies, analyzes your resume,
          matches you to industry job roles, and builds a personalized roadmap
          to make you placement-ready.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => navigate("/register")}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition shadow-md"
          >
            Start Free Assessment <ArrowRight size={18} />
          </button>
          <button
            onClick={() => navigate("/login")}
            className="px-7 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 transition"
          >
            Open Dashboard
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900">
            Everything You Need for Technical Career Readiness
          </h2>
          <p className="mt-3 text-slate-600">
            Built for students and job seekers targeting top engineering roles.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works & Roles */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-6">
              How Skillora AI Works
            </h2>
            <div className="space-y-4">
              {[
                "1. Select your target career role and upload your resume.",
                "2. Take adaptive technical assessments across core competencies.",
                "3. Review transparent skill-gap & placement readiness analytics.",
                "4. Follow your personalized weekly roadmap and track milestones.",
              ].map((step) => (
                <div key={step} className="flex items-start gap-3">
                  <CheckCircle2 className="text-indigo-600 shrink-0 mt-0.5" size={20} />
                  <p className="text-slate-700 font-medium">{step}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-8 border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              Supported Career Roles
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {ROLES.map((role) => (
                <div
                  key={role}
                  className="bg-white px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  {role}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-6 py-16 text-center">
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-3xl p-10 text-white shadow-lg">
          <h2 className="text-3xl font-bold mb-3">
            Ready to Measure Your Placement Readiness?
          </h2>
          <p className="text-indigo-100 mb-8 max-w-xl mx-auto">
            Create your free account and get an instant competency breakdown,
            resume analysis, and personalized learning roadmap.
          </p>
          <button
            onClick={() => navigate("/register")}
            className="px-8 py-3.5 rounded-xl bg-white text-indigo-700 font-bold hover:bg-indigo-50 transition"
          >
            Create Free Account
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} Skillora AI — AI-Powered Competency Assessment &amp; Personalized Learning Platform.</p>
      </footer>
    </div>
  );
}
