
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getApiErrorMessage, loginUser } from "../services/api";
import {
  Brain,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Target,
  BookOpen,
  Eye,
  EyeOff,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await loginUser(email, password);
      navigate("/dashboard");
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Login failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* LEFT BRANDING SECTION */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-950 via-indigo-800 to-blue-700 text-white p-12 flex-col justify-between relative overflow-hidden">

        <div className="relative z-10">

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/15 rounded-xl flex items-center justify-center">
              <Brain size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold">Skillora AI</h1>
              <p className="text-indigo-200 text-xs">
                Intelligent Learning Platform
              </p>
            </div>
          </div>

          <div className="mt-24 max-w-lg">
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-sm mb-6">
              <Sparkles size={16} />
              AI-Powered Competency Development
            </div>

            <h2 className="text-4xl xl:text-5xl font-bold leading-tight">
              Discover Your Skills.
              <span className="text-blue-300">
                {" "}Unlock Your Potential.
              </span>
            </h2>

            <p className="text-indigo-100 mt-6 leading-relaxed text-lg">
              Assess your competencies, identify learning gaps and follow
              personalized learning pathways designed to help you grow.
            </p>
          </div>

          <div className="mt-14 space-y-6">

            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
                <Target size={22} />
              </div>
              <div>
                <h3 className="font-semibold">Smart Competency Assessment</h3>
                <p className="text-sm text-indigo-200">
                  Understand your current proficiency.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
                <BookOpen size={22} />
              </div>
              <div>
                <h3 className="font-semibold">Personalized Learning</h3>
                <p className="text-sm text-indigo-200">
                  Follow learning paths based on your needs.
                </p>
              </div>
            </div>

          </div>
        </div>

        <p className="relative z-10 text-sm text-indigo-200">
          © 2026 Skillora AI. Assess. Identify. Learn. Improve.
        </p>

        <div className="absolute -right-24 -bottom-24 w-96 h-96 rounded-full border border-white/10" />
        <div className="absolute right-10 top-32 w-52 h-52 rounded-full border border-white/10" />

      </div>

      {/* RIGHT LOGIN SECTION */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10">

        <div className="w-full max-w-md">

          {/* MOBILE BRANDING */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Brain size={25} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Skillora AI
            </h1>
          </div>

          <div className="mb-8">
            <p className="text-indigo-600 font-semibold text-sm mb-3">
              WELCOME BACK
            </p>

            <h2 className="text-3xl font-bold text-slate-900">
              Sign in to your account
            </h2>

            <p className="text-slate-500 mt-3">
              Continue your competency development journey with Skillora AI.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                  className="w-full border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full border border-slate-200 rounded-xl py-3.5 pl-12 pr-12 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Sign In"}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-indigo-600 font-bold hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-slate-400 mt-12">
            AI-Powered Competency Assessment and Personalized Learning Platform
          </p>

        </div>
      </div>

    </div>
  );
}

export default Login;
