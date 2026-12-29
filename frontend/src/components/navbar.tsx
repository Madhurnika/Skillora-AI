import { useNavigate } from "react-router-dom";
import { LogOut, Menu } from "lucide-react";
import { logoutUser } from "../services/api";

interface NavbarProps {
  title: string;
  subtitle?: string;
  onMenuClick?: () => void;
}

export default function Navbar({
  title,
  subtitle = "Your competency development overview",
  onMenuClick,
}: NavbarProps) {
  const navigate = useNavigate();

  let user: { name?: string; email?: string } | null = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) user = JSON.parse(raw);
  } catch {
    user = null;
  }

  const userName = user?.name || "Student";
  const userEmail = user?.email || "";

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu size={21} />
          </button>
        )}

        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-800 truncate">{title}</h2>
          <p className="text-xs text-slate-500 truncate">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => navigate("/profile")}
          className="flex items-center gap-3 rounded-xl px-2 py-1 hover:bg-slate-100 transition text-left"
          title="View profile"
        >
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">{userName}</p>
            <p className="text-xs text-slate-500">{userEmail}</p>
          </div>

          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
            {userName.charAt(0).toUpperCase()}
          </div>
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 transition text-sm font-medium"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
