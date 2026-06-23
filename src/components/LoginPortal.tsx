import React, { useState } from "react";
import { User, Users, AlertCircle, CheckCircle2, ArrowRight, ShieldAlert, X, Mail, Image, Key } from "lucide-react";

interface LoginPortalProps {
  authMode: "login" | "register";
  setAuthMode: (mode: "login" | "register") => void;
  authRole: "student" | "teacher";
  setAuthRole: (role: "student" | "teacher") => void;
  loginUsername: string;
  setLoginUsername: (val: string) => void;
  registerUsername: string;
  setRegisterUsername: (val: string) => void;
  registerFullName: string;
  setRegisterFullName: (val: string) => void;
  registerRole: "student" | "teacher";
  setRegisterRole: (role: "student" | "teacher") => void;
  registerEmail: string;
  setRegisterEmail: (val: string) => void;
  registerPassword: string;
  setRegisterPassword: (val: string) => void;
  registerProfilePicture: string;
  setRegisterProfilePicture: (val: string) => void;
  authError: string;
  setAuthError: (val: string) => void;
  authSuccess: string;
  setAuthSuccess: (val: string) => void;
  handleLogin: (e: React.FormEvent) => void;
  handleRegister: (e: React.FormEvent) => void;
}

export default function LoginPortal({
  authMode,
  setAuthMode,
  authRole,
  setAuthRole,
  loginUsername,
  setLoginUsername,
  registerUsername,
  setRegisterUsername,
  registerFullName,
  setRegisterFullName,
  registerRole,
  setRegisterRole,
  registerEmail,
  setRegisterEmail,
  registerPassword,
  setRegisterPassword,
  registerProfilePicture,
  setRegisterProfilePicture,
  authError,
  setAuthError,
  authSuccess,
  setAuthSuccess,
  handleLogin,
  handleRegister
}: LoginPortalProps) {
  
  // Local state for popup dialog if custom role-mismatch warning is detected
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  // Hook into authError to trigger the fancy role-protection popup automatically!
  React.useEffect(() => {
    if (authError && authError.includes("Please use the")) {
      setPopupMessage(authError);
      setModalOpen(true);
    }
  }, [authError]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] flex flex-col justify-center items-center p-4 antialiased font-sans relative">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-[0_4px_25px_rgba(15,23,42,0.04),0_1px_3px_rgba(0,0,0,0.05)] border border-[#e2e8f0] overflow-hidden transition-all duration-300">
        
        {/* Sleek Top Header Banner */}
        <div className="bg-[#0f172a] text-white px-6 py-8 text-center relative border-b border-slate-800">
          <div className="absolute top-3 right-3 bg-[#6366f1]/20 text-[#818cf8] px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-mono border border-[#6366f1]/30">
            Active Workspace
          </div>
          <div className="w-12 h-12 bg-[#6366f1] rounded-xl mx-auto flex items-center justify-center font-extrabold text-xl mb-3 shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            Q
          </div>
          <h2 className="text-xl font-bold tracking-tight">CapitalsQuiz Console Portal</h2>
          <p className="text-xs text-[#94a3b8] mt-1.5 font-medium">Authenticating advanced geographical session telemetry</p>
        </div>

        <div className="p-6 md:p-8">
          
          {/* Sign In vs Create Account Tab selection */}
          <div className="flex border-b border-[#e2e8f0] mb-6 text-sm font-semibold">
            <button
              type="button"
              onClick={() => { setAuthMode("login"); setAuthError(""); setAuthSuccess(""); }}
              className={`flex-1 pb-3 text-center transition outline-none cursor-pointer ${
                authMode === "login"
                  ? "text-[#6366f1] border-b-2 border-[#6366f1]"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode("register"); setAuthError(""); setAuthSuccess(""); }}
              className={`flex-1 pb-3 text-center transition outline-none cursor-pointer ${
                authMode === "register"
                  ? "text-[#6366f1] border-b-2 border-[#6366f1]"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Dynamic Switcher inside Card */}
          {authMode === "register" ? (
            <div className="flex justify-between items-center mb-5 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100/50">
              <div>
                <span className="text-[10px] font-mono text-[#64748b] uppercase tracking-wider block">Registration flow:</span>
                <span className="text-xs font-bold text-[#0f172a] capitalize flex items-center gap-1.5">
                  <span className={`inline-block w-2 h-2 rounded-full ${authRole === 'student' ? 'bg-[#6366f1]' : 'bg-emerald-500'}`}></span>
                  {authRole} Account
                </span>
              </div>
              <button
                type="button"
                id="toggleRegRoleBtn"
                onClick={() => {
                  const next = authRole === "student" ? "teacher" : "student";
                  setAuthRole(next);
                  setRegisterRole(next);
                  setAuthError("");
                  setAuthSuccess("");
                }}
                className="px-3.5 py-1.5 text-[11px] font-bold text-white bg-[#6366f1] hover:bg-[#6366f1]/90 rounded-xl transition duration-200 cursor-pointer shadow-sm shadow-[#6366f1]/10 flex items-center space-x-1"
              >
                <span>Switch to {authRole === "student" ? "Teacher" : "Student"}</span>
              </button>
            </div>
          ) : (
            <div className="flex justify-between items-center mb-5 bg-slate-50 p-3 rounded-xl border border-slate-200/50">
              <div>
                <span className="text-[10px] font-mono text-[#64748b] uppercase tracking-wider block">Auth Screen:</span>
                <span className="text-xs font-bold text-[#0f172a] capitalize flex items-center gap-1.5">
                  <span className={`inline-block w-2 h-2 rounded-full ${authRole === 'student' ? 'bg-[#6366f1]' : 'bg-emerald-500'}`}></span>
                  {authRole === "student" ? "Student Login Page" : "Teacher Login Page"}
                </span>
              </div>
              <button
                type="button"
                id="toggleLoginRoleBtn"
                onClick={() => {
                  const next = authRole === "student" ? "teacher" : "student";
                  setAuthRole(next);
                  setAuthError("");
                  setAuthSuccess("");
                }}
                className="px-3 py-1.5 text-[11px] font-bold text-[#6366f1] bg-[#6366f1]/10 hover:bg-[#6366f1]/15 border border-[#6366f1]/20 rounded-lg transition duration-200 cursor-pointer"
              >
                Use {authRole === "student" ? "Teacher" : "Student"} Login
              </button>
            </div>
          )}

          {authError && (
            <div id="authErrMsg" className="mb-4 p-3.5 bg-red-50 text-red-700 border border-red-100 text-xs rounded-xl flex items-start space-x-2">
              <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5 text-red-500" />
              <span className="font-semibold leading-relaxed">{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div className="mb-4 p-3.5 bg-emerald-50 text-emerald-800 border border-emerald-100 text-xs rounded-xl flex items-start space-x-2">
              <CheckCircle2 className="w-4.5 h-4.5 shrink-0 mt-0.5 text-emerald-500" />
              <span className="font-medium leading-relaxed">{authSuccess}</span>
            </div>
          )}

          {authMode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5 font-mono">
                  {authRole === "student" ? "Student Username" : "Teacher Username"} Identifier
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-4 h-4" />
                  <input
                    id="loginUsernameInput"
                    type="text"
                    placeholder={authRole === "student" ? "e.g. student1" : "e.g. teacher"}
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-[#e2e8f0] rounded-xl bg-white text-[#1e293b] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/20 focus:border-[#6366f1] transition-all"
                    required
                  />
                </div>
                {authRole === "student" ? (
                  <p className="mt-2 text-[11px] text-[#64748b] leading-relaxed font-mono">
                    Demo Account: Enter <strong className="font-semibold text-[#6366f1]">student1</strong> to take the quiz from your personalized randomized Form.
                  </p>
                ) : (
                  <p className="mt-2 text-[11px] text-[#64748b] leading-relaxed font-mono">
                    Demo Account: Enter <strong className="font-semibold text-[#6366f1]">teacher</strong> to monitor progress and modify classroom configuration.
                  </p>
                )}
              </div>

              <button
                id="loginSubmitBtn"
                type="submit"
                className="w-full py-2.5 bg-[#6366f1] hover:bg-[#6366f1]/90 text-white font-semibold rounded-xl text-sm transition shadow-[0_4px_12px_rgba(99,102,241,0.2)] hover:shadow-[0_4px_16px_rgba(99,102,241,0.3)] flex items-center justify-center space-x-1.5 cursor-pointer outline-none"
              >
                <span>Enter Admin Console</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5 font-mono">
                  Choose Username
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-4 h-4" />
                  <input
                    id="regUsernameInput"
                    type="text"
                    placeholder="e.g. s_jackson"
                    value={registerUsername}
                    onChange={(e) => setRegisterUsername(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-[#e2e8f0] rounded-xl bg-white text-[#1e293b] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/20 focus:border-[#6366f1] transition-all"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748b] uppercase tracking-wider mb-1.5 font-mono">
                  Full Name
                </label>
                <input
                  id="regFullNameInput"
                  type="text"
                  placeholder="e.g. Sarah Jackson"
                  value={registerFullName}
                  onChange={(e) => setRegisterFullName(e.target.value)}
                  className="w-full px-4 py-2 text-sm border border-[#e2e8f0] rounded-xl bg-white text-[#1e293b] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/20 focus:border-[#6366f1] transition-all"
                  required
                />
              </div>

              {/* DISTINCT EXPERIENCE: Display additional profile fields for teacher registrar */}
              {authRole === "teacher" && (
                <div className="space-y-4 p-3 bg-slate-50 rounded-xl border border-slate-200/50 mt-2">
                  <span className="text-[10px] font-bold uppercase font-mono text-slate-500 tracking-wider block">
                    Teacher Credentials Setup
                  </span>
                  
                  <div>
                    <label className="block text-[10px] font-bold text-[#64748b] uppercase mb-1 font-mono">
                      Work Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-3.5 h-3.5" />
                      <input
                        type="email"
                        placeholder="e.g. s_jackson@school.edu"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#e2e8f0] rounded-lg bg-white text-[#1e293b] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[#64748b] uppercase mb-1 font-mono">
                      Sign-in Password
                    </label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-3.5 h-3.5" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#e2e8f0] rounded-lg bg-white text-[#1e293b] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[#64748b] uppercase mb-1 font-mono">
                      Profile Picture URL (Optional)
                    </label>
                    <div className="relative">
                      <Image className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] w-3.5 h-3.5" />
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/photo-..."
                        value={registerProfilePicture}
                        onChange={(e) => setRegisterProfilePicture(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#e2e8f0] rounded-lg bg-white text-[#1e293b] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                id="registerSubmitBtn"
                type="submit"
                className="w-full py-2.5 bg-[#6366f1] hover:bg-[#6366f1]/90 text-white font-semibold rounded-xl text-sm transition shadow-[0_4px_12px_rgba(99,102,241,0.2)] hover:shadow-[0_4px_16px_rgba(99,102,241,0.3)] flex items-center justify-center space-x-1.5 cursor-pointer outline-none"
              >
                <span>Register User & Log In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        <div className="bg-[#f8fafc] border-t border-[#e2e8f0] px-6 py-4 text-center">
          <span className="text-[10px] text-[#64748b] font-mono leading-relaxed">
            Durable database access schema: public.auth_sessions
          </span>
        </div>
      </div>

      {/* POPUP MODAL DIALOG: Enforce role-mismatch cross checking */}
      {modalOpen && (
        <div id="roleAlertModal" className="fixed inset-0 bg-[#0f172a]/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 transition-all duration-300">
          <div className="bg-white rounded-2xl max-w-md w-full border border-red-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-red-50 border-b border-red-100 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-red-600 animate-bounce" />
                <span className="font-bold text-red-800 text-sm font-mono tracking-wide">
                  ROLE VERIFICATION FAILURE
                </span>
              </div>
              <button
                type="button"
                onClick={() => { setModalOpen(false); setAuthError(""); }}
                className="text-red-400 hover:text-red-700 transition outline-none cursor-pointer p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              <p className="text-sm font-semibold text-[#1e293b] leading-relaxed">
                {popupMessage}
              </p>
              
              <div className="bg-[#f8fafc] p-3 rounded-xl border border-[#e2e8f0] text-xs space-y-1 text-[#64748b]">
                <p>• To switch views, click the role switch button above.</p>
                <p>• Each account is strictly restricted to its registered portal.</p>
              </div>
            </div>

            {/* Modal Action Footer */}
            <div className="bg-slate-50 px-6 py-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setAuthError("");
                  // Automatically toggle role! Helping the user switch instantly!
                  const next = authRole === "student" ? "teacher" : "student";
                  setAuthRole(next);
                }}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2 px-4 rounded-xl shadow-md cursor-pointer transition outline-none"
              >
                Switch to {authRole === "student" ? "Teacher" : "Student"} Login Page
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
