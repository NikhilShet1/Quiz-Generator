import React, { useState } from "react";
import { Video, Play, X, Check, HelpCircle, ArrowRight, ShieldAlert, CheckSquare, Square } from "lucide-react";

interface UserProfile {
  username: string;
  fullName: string;
  role: "teacher" | "student";
  email?: string;
  password?: string;
  profilePicture?: string;
  tutorialVideoUrl?: string;
}

interface TutorialVideoModalProps {
  currentUser: UserProfile;
  isOpen: boolean;
  onClose: () => void;
}

export default function TutorialVideoModal({
  currentUser,
  isOpen,
  onClose
}: TutorialVideoModalProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  if (!isOpen) return null;

  // Robust URL converter helper (matching TeacherSettingsView)
  const getEmbedUrl = (url?: string) => {
    const defaultUrl = "https://www.youtube.com/embed/a7kSh6EoLqc";
    if (!url) return defaultUrl;
    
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
      const parts = url.split("vimeo.com/");
      const id = parts[1]?.split("?")[0];
      if (id && !isNaN(Number(id))) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }
    
    return url;
  };

  // Determine video URL to display
  // If the user is a teacher and they set a custom URL, use it.
  // Otherwise, default to our standard informative US States capitals learn video embedding.
  const videoUrlToUse = currentUser.role === "teacher" && currentUser.tutorialVideoUrl
    ? currentUser.tutorialVideoUrl
    : "https://www.youtube.com/embed/a7kSh6EoLqc";

  const resolvedEmbedUrl = getEmbedUrl(videoUrlToUse);

  const handleDismiss = () => {
    if (dontShowAgain) {
      localStorage.setItem(`watched_tutorial_${currentUser.username}`, "true");
    }
    onClose();
  };

  return (
    <div 
      id="tutorialVideoModalOverlay"
      className="fixed inset-0 bg-[#0f172a]/75 backdrop-blur-md flex justify-center items-center z-50 p-4 transition-all duration-300"
    >
      <div 
        id="tutorialVideoModalContent"
        className="bg-white rounded-2xl max-w-2xl w-full border border-[#cbd5e1] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col"
      >
        {/* Top Banner Header */}
        <div className="bg-[#0f172a] text-white px-6 py-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-[#6366f1]/20 border border-[#6366f1]/40 text-[#818cf8] rounded-xl flex items-center justify-center">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] bg-[#6366f1]/20 text-[#818cf8] border border-[#6366f1]/30 px-2 py-0.5 rounded uppercase font-mono font-bold tracking-wider">
                Interactive onboarding Guide
              </span>
              <h3 className="text-base font-bold text-white tracking-tight mt-0.5">
                CapitalsQuiz Platform Tutorial
              </h3>
            </div>
          </div>
          
          <button
            type="button"
            onClick={handleDismiss}
            className="text-slate-400 hover:text-white hover:bg-slate-800/50 p-2 rounded-xl transition duration-150 cursor-pointer"
            title="Skip and go to dashboard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Video Player Body */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-[#475569] leading-relaxed">
            Welcome back, <strong className="text-slate-900 font-semibold">{currentUser.fullName}</strong> ({currentUser.role === "teacher" ? "Teacher console supervisor" : "Student examination candidate"}). Take a brief moment to watch our navigation tutorial breakdown to explore your personal capitals workspace!
          </p>

          {/* 16:9 Aspect Ratio Responsive embed container */}
          <div className="relative aspect-video w-full bg-[#0f172a] rounded-xl overflow-hidden border border-[#e2e8f0] shadow-md">
            <iframe
              src={resolvedEmbedUrl}
              title="CapitalsQuiz Platform Tutorial Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />
          </div>

          <div className="bg-slate-50 border border-slate-200/50 rounded-xl p-3.5 flex items-start space-x-3 text-xs text-[#475569]">
            <HelpCircle className="w-4.5 h-4.5 text-[#6366f1] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-[#0f172a]">
                {currentUser.role === "teacher" 
                  ? "💡 Tips for Users:" 
                  : "💡 Tips for Users:"}
              </p>
              <p className="leading-relaxed">
                {currentUser.role === "teacher"
                  ? "Learn how to navigate through this website and ace your exam!"
                  : "Learn how to navigate through this website and ace your exam!"}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Action Controls Footer */}
        <div className="bg-slate-50 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#e2e8f0]">
          {/* Custom Stylized "Don't show this again" check trigger */}
          <button
            type="button"
            onClick={() => setDontShowAgain(!dontShowAgain)}
            className="flex items-center space-x-2 text-left outline-none text-[#475569] hover:text-slate-900 group cursor-pointer"
          >
            <div className="transition duration-150 transform group-hover:scale-105">
              {dontShowAgain ? (
                <CheckSquare id="watchedCheckboxChecked" className="w-5 h-5 text-[#6366f1]" />
              ) : (
                <Square id="watchedCheckboxUnchecked" className="w-5 h-5 text-slate-400 group-hover:text-slate-500" />
              )}
            </div>
            <span className="text-xs font-semibold select-none font-mono tracking-tight">
              Mark as watched (Don't show this again)
            </span>
          </button>

          <button
            id="dismissTutorialBtn"
            type="button"
            onClick={handleDismiss}
            className="bg-[#6366f1] hover:bg-[#6366f1]/90 text-white text-xs font-bold py-2.5 px-5 rounded-xl shadow-md cursor-pointer transition duration-150 flex items-center justify-center space-x-1.5 shrink-0"
          >
            <span>Proceed to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
