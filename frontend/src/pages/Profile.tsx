import { useEffect, useState } from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Lock,
  Mail,
  Save,
  Target,
  User as UserIcon,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import StatCard from "../components/statcard";
import {
  getApiErrorMessage,
  getProfile,
  updateProfile,
} from "../services/api";
import type { UserProfile } from "../types";

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getProfile();
      setProfile(data);
      setName(data.name);
      setEmail(data.email);
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to load profile."));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword && newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }

    try {
      setSaving(true);
      const payload: {
        name?: string;
        email?: string;
        current_password?: string;
        new_password?: string;
      } = {
        name: name.trim(),
        email: email.trim(),
      };

      if (newPassword) {
        payload.current_password = currentPassword;
        payload.new_password = newPassword;
      }

      const updated = await updateProfile(payload);
      setProfile(updated);
      setCurrentPassword("");
      setNewPassword("");
      setSuccess("Profile updated successfully!");
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to update profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout
      title="Profile & Progress"
      subtitle="Manage your account details and review your learning milestones"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
            Loading profile...
          </div>
        ) : (
          <>
            {profile && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <StatCard
                  title="Skills Assessed"
                  value={String(profile.skills_assessed)}
                  subtitle={`${profile.total_assessments} total attempt(s)`}
                  icon={<Target size={22} />}
                  color="bg-indigo-100 text-indigo-700"
                />
                <StatCard
                  title="Average Score"
                  value={`${profile.average_score}%`}
                  subtitle="Latest competency average"
                  icon={<Award size={22} />}
                  color="bg-blue-100 text-blue-700"
                />
                <StatCard
                  title="Roadmap Items"
                  value={`${profile.roadmap_completed}/${profile.roadmap_total}`}
                  subtitle="Completed learning goals"
                  icon={<CheckCircle2 size={22} />}
                  color="bg-emerald-100 text-emerald-700"
                />
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 text-2xl font-bold flex items-center justify-center">
                  {(profile?.name || "S").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {profile?.name}
                  </h2>
                  <p className="text-sm text-slate-500">{profile?.email}</p>
                  {profile?.created_at && (
                    <p className="text-xs text-slate-400 mt-1">
                      Member since{" "}
                      {new Date(profile.created_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        minLength={2}
                        className="w-full border border-slate-300 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full border border-slate-300 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">
                    Change Password (Optional)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Current Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={17}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Enter current password"
                          className="w-full border border-slate-300 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        New Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={17}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Min. 8 characters"
                          className="w-full border border-slate-300 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm flex items-center gap-2">
                    <AlertCircle size={17} />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-xl text-sm flex items-center gap-2">
                    <CheckCircle2 size={17} />
                    <span>{success}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50 inline-flex items-center gap-2"
                >
                  <Save size={17} />
                  {saving ? "Saving Changes..." : "Save Profile Changes"}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
