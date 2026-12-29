import { useLocation, useNavigate } from "react-router-dom";
import {
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Brain,
  Briefcase,
  ClipboardCheck,
  FileSearch,
  LayoutDashboard,
  Sparkles,
  Target,
  TrendingUp,
  UserCircle,
  X,
} from "lucide-react";

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

const mainMenuItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Resume Intelligence", path: "/resume", icon: FileSearch },
  { label: "Career Role Match", path: "/career-match", icon: Briefcase },
  { label: "Adaptive Assessment", path: "/assessment", icon: Target },
  { label: "Skill Gap Analysis", path: "/skill-gap", icon: Brain },
  { label: "Learning Roadmap", path: "/roadmap", icon: BookOpen },
  { label: "Placement Readiness", path: "/readiness", icon: Award },
  { label: "Skill Analytics", path: "/analytics", icon: BarChart3 },
  { label: "AI Career Assistant", path: "/assistant", icon: Bot },
  { label: "Practice Quizzes", path: "/quizzes", icon: ClipboardCheck },
  { label: "My Progress", path: "/progress", icon: TrendingUp },
];

const accountMenuItems = [
  { label: "Profile & Settings", path: "/profile", icon: UserCircle },
];

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNav = (path: string) => {
    navigate(path);
    if (onClose) onClose();
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-10">
        <button
          onClick={() => handleNav("/dashboard")}
          className="flex items-center gap-3 text-left"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center text-white shrink-0">
            <Brain size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Skillora AI</h1>
            <p className="text-xs text-slate-500">Smart Learning Platform</p>
          </div>
        </button>

        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <p className="text-xs font-semibold text-slate-400 uppercase mb-4">
        Main Menu
      </p>

      <nav className="space-y-1.5">
        {mainMenuItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => handleNav(item.path)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition ${
                active
                  ? "bg-indigo-50 text-indigo-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-8">
        <p className="text-xs font-semibold text-slate-400 uppercase mb-4">
          Account
        </p>

        <nav className="space-y-1.5">
          {accountMenuItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition ${
                  active
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto pt-6">
        <div className="bg-indigo-50 rounded-xl p-4">
          <div className="flex items-center gap-2 text-indigo-700 font-semibold text-sm">
            <Sparkles size={17} />
            Skillora AI
          </div>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Your intelligent companion for competency development and personalized
            learning.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col p-6 shrink-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onClose}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full p-6 flex flex-col shadow-xl overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
