import React, { useState } from "react";
import { User, Mail, Shield, Image, Video, HelpCircle, Save, CheckCircle2, AlertCircle } from "lucide-react";

interface UserProfile {
  username: string;
  fullName: string;
  role: "teacher" | "student";
  email?: string;
  password?: string;
  profilePicture?: string;
  tutorialVideoUrl?: string;
}

interface TeacherSettingsViewProps {
  currentUser: UserProfile;
  handleUpdateProfile: (updatedFields: {
    fullName: string;
    email: string;
    password?: string;
    profilePicture?: string;
    tutorialVideoUrl?: string;
  }) => Promise<any>;
}

export default function TeacherSettingsView({
  currentUser,
  handleUpdateProfile
}: TeacherSettingsViewProps) {
  // Form states initialized with current teacher's profile values
  const [fullName, setFullName] = useState(currentUser.fullName || "");
  const [email, setEmail] = useState(currentUser.email || "");
  const [password, setPassword] = useState(currentUser.password || "");
  const [profilePicture, setProfilePicture] = useState(currentUser.profilePicture || "");
  const [tutorialVideoUrl, setTutorialVideoUrl] = useState(
    currentUser.tutorialVideoUrl || "https://www.youtube.com/embed/a7kSh6EoLqc"
  );

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Robust URL converter helper
  const getEmbedUrl = (url: string) => {
    if (!url) return "https://www.youtube.com/embed/a7kSh6EoLqc";

    // Check if the user pasted an <iframe> snippet
    if (url.includes("<iframe")) {
      const match = url.match(/src="([^"]+)"/);
      if (match && match[1]) return match[1];
    }

    // Regular YouTube URL watch?v= format
    if (url.includes("youtube.com/watch?v=")) {
      const parts = url.split("watch?v=");
      const id = parts[1]?.split("&")[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }

    // Shortened YouTube URL youtu.be format
    if (url.includes("youtu.be/")) {
      const parts = url.split("youtu.be/");
      const id = parts[1]?.split("?")[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }

    // Vimeo URL formats
    if (url.includes("vimeo.com/")) {
      // e.g. https://vimeo.com/832187642 -> https://player.vimeo.com/video/832187642
      const parts = url.split("vimeo.com/");
      const id = parts[1]?.split("?")[0];
      if (id && !isNaN(Number(id))) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }

    return url;
  };

  const currentEmbedUrl = getEmbedUrl(tutorialVideoUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      await handleUpdateProfile({
        fullName,
        email,
        password,
        profilePicture,
        tutorialVideoUrl
      });
      setSuccessMsg("Teacher credentials and video tutorial slots updated successfully!");
    } catch (err: any) {
      setErrorMsg(err.message || "Could not update credentials.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-305">
      {/* Settings Welcome Banner */}
      <div className="bg-white border border-[#e2e8f0] shadow-sm rounded-2xl p-6">
        <h3 className="text-base font-bold text-[#0f172a] uppercase tracking-wider mb-1.5 flex items-center space-x-2">
          <span>Settings Panel</span>
        </h3>
        <p className="text-xs text-[#64748b] leading-relaxed max-w-2xl">
          Customize your teacher supervisor profile credentials, secure your sign-in details, and modify custom classroom tutor videos easily.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Detail Forms Area */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e2e8f0] p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h4 className="text-sm font-bold text-[#0f172a] uppercase tracking-wide font-mono">
              Modify Profile Information
            </h4>
            <p className="text-[11px] text-[#64748b]">Enter changes to update your registered school credentials record.</p>
          </div>

          {successMsg && (
            <div className="p-3.5 bg-emerald-50 text-emerald-800 border border-emerald-100 text-xs rounded-xl flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500" />
              <span className="font-semibold leading-relaxed">{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 bg-red-50 text-red-700 border border-red-100 text-xs rounded-xl flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-500" />
              <span className="font-semibold leading-relaxed">{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5 font-mono">
                  Registered Username (Static)
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-3.5 h-3.5" />
                  <input
                    type="text"
                    value={currentUser.username}
                    disabled
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 text-[#64748b] font-mono cursor-not-allowed outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5 font-mono">
                  Full Teacher Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-3.5 h-3.5" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="e.g. Prof. Sarah Jackson"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-[#e2e8f0] rounded-lg bg-white text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/10 focus:border-[#6366f1] transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5 font-mono">
                  Teacher Work Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-3.5 h-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. s_jackson@school.edu"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-[#e2e8f0] rounded-lg bg-white text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/10 focus:border-[#6366f1] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5 font-mono">
                  Update Password
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-3.5 h-3.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new account password"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-[#e2e8f0] rounded-lg bg-white text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/10 focus:border-[#6366f1] transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5 font-mono">
                Teacher Profile Image URL
              </label>
              <div className="relative">
                <Image className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-3.5 h-3.5" />
                <input
                  type="url"
                  value={profilePicture}
                  onChange={(e) => setProfilePicture(e.target.value)}
                  placeholder="Paste a valid HTTP link image (Unsplash, Gravatar etc)"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#e2e8f0] rounded-lg bg-white text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/10 focus:border-[#6366f1] transition-all"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <label className="block text-[10px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5 font-mono">
                Custom Video Tutorial Embed Link
              </label>
              <div className="relative">
                <Video className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-3.5 h-3.5" />
                <input
                  type="text"
                  value={tutorialVideoUrl}
                  onChange={(e) => setTutorialVideoUrl(e.target.value)}
                  placeholder="Paste YouTube embed URL, Watch URL, shortened youtu.be, or <iframe> Embed Code block"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#e2e8f0] rounded-lg bg-white text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/10 focus:border-[#6366f1] transition-all font-mono text-[11px]"
                />
              </div>
              <p className="mt-2 text-[10px] text-slate-400 leading-relaxed font-sans">
                💡 Paste any YouTube/Vimeo links here! The advanced converter instantly translates raw watch codes into standard responsive iframe embeds.
              </p>
            </div>

            <button
              id="saveSettingsBtn"
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#6366f1] hover:bg-[#6366f1]/90 text-white font-semibold rounded-lg text-xs transition duration-150 cursor-pointer flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving Changes..." : "Save Supervisor Details"}</span>
            </button>
          </form>
        </div>

        {/* Right Side: Interactive Embedded Video Live Player Container */}
        <div className="lg:col-span-5 bg-[#0f172a] text-slate-150 rounded-2xl border border-slate-800 p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-2 mb-4">
            <span className="text-[9px] uppercase tracking-wider bg-slate-800 text-indigo-400 px-2 py-0.5 rounded font-mono font-bold border border-slate-700 inline-block">
              LIVE PREVIEW SCREEN
            </span>
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
              Capitals Classroom Tutorial Video
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              This video will render inside the student's dashboard workspace to help them learn their state capitals effectively!
            </p>
          </div>

          {/* Clean 16:9 Aspect ratio Video wrapper */}
          <div className="relative aspect-video w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center my-2">
            {currentEmbedUrl ? (
              <iframe
                src={currentEmbedUrl}
                title="Classroom Tutorial Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full border-0"
              />
            ) : (
              <div className="text-center p-6 text-xs text-slate-500 italic space-y-2">
                <HelpCircle className="w-8 h-8 text-slate-600 mx-auto" />
                <p>Paste a sound video tutorial link to preview live television telemetry.</p>
              </div>
            )}
          </div>

          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1.5 mt-auto">
            <p className="font-mono text-xs text-white">Active Embed Target:</p>
            <p className="font-mono text-[10px] break-all bg-slate-950 p-2 rounded text-indigo-300">
              {currentEmbedUrl}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
