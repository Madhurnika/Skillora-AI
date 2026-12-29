import { useState } from "react";
import type { ReactNode } from "react";
import Navbar from "./navbar";
import Sidebar from "./sidebar";

interface AppLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export default function AppLayout({
  title,
  subtitle,
  children,
}: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <main className="flex-1 min-w-0 flex flex-col">
        <Navbar
          title={title}
          subtitle={subtitle}
          onMenuClick={() => setMobileOpen(true)}
        />

        <div className="p-5 md:p-8 flex-1">{children}</div>

        <footer className="text-center text-sm text-slate-400 py-5 border-t border-slate-200 px-5">
          © 2026 Skillora AI. Intelligent Competency Development Platform.
        </footer>
      </main>
    </div>
  );
}
