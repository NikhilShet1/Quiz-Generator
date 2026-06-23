import React from "react";
import TeacherSettingsView from "./TeacherSettingsView";
import {
  Users,
  LayoutDashboard,
  Download,
  Terminal,
  Plus,
  Trash2,
  RotateCcw,
  Search,
  HelpCircle,
  LogOut,
  Sparkles,
  Copy,
  CheckCircle2,
  BookOpen
} from "lucide-react";

interface UserProfile {
  username: string;
  fullName: string;
  role: "teacher" | "student";
  email?: string;
  password?: string;
  profilePicture?: string;
  tutorialVideoUrl?: string;
}

interface StudentSession {
  username: string;
  fullName: string;
  formNumber: number;
  currentQuestionIndex: number;
  answers: Record<string, string>;
  status: "not_started" | "in_progress" | "completed";
  score?: number;
  totalQuestions: number;
  submittedAt?: string;
  lastActiveAt?: string;
}

interface TeacherDashboardProps {
  currentUser: UserProfile;
  teacherStudents: StudentSession[];
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  activeTab: "live" | "forms" | "python" | "settings";
  setActiveTab: (tab: "live" | "forms" | "python" | "settings") => void;
  selectedStudentInspect: StudentSession | null;
  setSelectedStudentInspect: (session: StudentSession | null) => void;
  seedingLoading: boolean;
  handleSeedClassroom: () => void;
  handleResetStudent: (username: string) => void;
  handleResetAll: () => void;
  previewFormNum: number;
  setPreviewFormNum: (num: number) => void;
  previewType: "quiz" | "key";
  setPreviewType: (type: "quiz" | "key") => void;
  handleDownloadTxt: () => void;
  copyStatus: string;
  handleCopyCode: () => void;
  getLettterGrade: (score: number) => { l: string; c: string };
  handleLogout: () => void;
  generateQuizText: (form: any) => string;
  generateAnswerKeyText: (form: any) => string;
  generateQuizForm: (num: number) => any;
  generatePythonCode: () => string;
  handleUpdateProfile: (updatedFields: {
    fullName: string;
    email: string;
    password?: string;
    profilePicture?: string;
    tutorialVideoUrl?: string;
  }) => Promise<any>;
}

export default function TeacherDashboard({
  currentUser,
  teacherStudents,
  searchTerm,
  setSearchTerm,
  activeTab,
  setActiveTab,
  selectedStudentInspect,
  setSelectedStudentInspect,
  seedingLoading,
  handleSeedClassroom,
  handleResetStudent,
  handleResetAll,
  previewFormNum,
  setPreviewFormNum,
  previewType,
  setPreviewType,
  handleDownloadTxt,
  copyStatus,
  handleCopyCode,
  getLettterGrade,
  handleLogout,
  generateQuizText,
  generateAnswerKeyText,
  generateQuizForm,
  generatePythonCode,
  handleUpdateProfile
}: TeacherDashboardProps) {

  // User initials avatar
  const initials = currentUser.fullName
    .split(" ")
    .map(n => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Metrics filtering
  const submittedStudents = teacherStudents.filter(s => s.status === "completed");
  const inProgressStudents = teacherStudents.filter(s => s.status === "in_progress");
  const notStartedStudents = teacherStudents.filter(s => s.status === "not_started");

  const averageScore = submittedStudents.length > 0
    ? Math.round((submittedStudents.reduce((sum, s) => sum + (s.score || 0), 0) / submittedStudents.length) * 10) / 10
    : 0;
  const avgPercentage = Math.round((averageScore / 50) * 100);

  // Grade allocations
  const countA = submittedStudents.filter(s => (s.score || 0) >= 45).length;
  const countB = submittedStudents.filter(s => (s.score || 0) >= 40 && (s.score || 0) < 45).length;
  const countC = submittedStudents.filter(s => (s.score || 0) >= 35 && (s.score || 0) < 40).length;
  const countD = submittedStudents.filter(s => (s.score || 0) >= 30 && (s.score || 0) < 35).length;
  const countF = submittedStudents.filter(s => (s.score || 0) < 30).length;

  const filteredStudents = teacherStudents.filter(s =>
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen bg-[#f8fafc] text-[#1e293b] overflow-hidden font-sans">
      {/* Sleek Sidebar column */}
      <aside className="w-full md:w-60 bg-[#0f172a] text-[#f8fafc] flex flex-col p-6 shrink-0 border-r border-[#1e293b]/20">
        <div className="font-extrabold text-xl mb-10 flex items-center text-white">
          <div className="w-8 h-8 bg-[#6366f1] rounded-lg mr-3 flex items-center justify-center text-base shadow-[0_0_12px_rgba(99,102,241,0.3)]">
            Q
          </div>
          CapitalsQuiz
        </div>

        <nav className="flex-1 space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block px-3 mb-2.5">
            Navigator Panels
          </span>

          <button
            type="button"
            onClick={() => setActiveTab("live")}
            className={`w-full text-left flex items-center px-3 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer outline-none ${activeTab === "live"
                ? "bg-[#1e293b] text-white"
                : "text-slate-400 hover:text-white"
              }`}
          >
            <LayoutDashboard className="w-4.5 h-4.5 mr-2.5 text-[#6366f1]" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("forms")}
            className={`w-full text-left flex items-center px-3 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer outline-none ${activeTab === "forms"
                ? "bg-[#1e293b] text-white"
                : "text-slate-400 hover:text-white"
              }`}
          >
            <Download className="w-4.5 h-4.5 mr-2.5 text-[#6366f1]" />
            <span>Quiz Bank</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("python")}
            className={`w-full text-left flex items-center px-3 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer outline-none ${activeTab === "python"
                ? "bg-[#1e293b] text-white"
                : "text-slate-400 hover:text-white"
              }`}
          >
            <Terminal className="w-4.5 h-4.5 mr-2.5 text-[#6366f1]" />
            <span>Grading Logs</span>
          </button>

          <button
            type="button"
            id="settingsTabButton"
            onClick={() => setActiveTab("settings")}
            className={`w-full text-left flex items-center px-3 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer outline-none ${activeTab === "settings"
                ? "bg-[#1e293b] text-white font-bold"
                : "text-slate-400 hover:text-white"
              }`}
          >
            <HelpCircle className="w-4.5 h-4.5 mr-2.5 text-[#6366f1]" />
            <span>Settings Panel</span>
          </button>

          <div className="pt-6">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block px-3 mb-2">
              Stub Panels
            </span>
            <div className="space-y-1">
              <span className="w-full text-left flex items-center px-3 py-2 text-xs font-semibold text-slate-500 opacity-60">
                <Users className="w-4 h-4 mr-2.5" />
                <span>Student Roster</span>
              </span>
            </div>
          </div>
        </nav>

        {/* Sidebar bottom container details */}
        <div className="mt-auto pt-6 border-t border-slate-800 text-xs text-[#94a3b8] space-y-3">
          <div className="space-y-1">
            <div className="font-semibold text-white">DB: Saved in records</div>
            <div className="text-[10px] text-slate-500">Engine: Python 3.11</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold flex items-center justify-center space-x-2 transition text-xs cursor-pointer outline-none"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main panel layout */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header bar */}
        <header className="h-16 bg-white border-b border-[#e2e8f0] px-6 lg:px-8 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-sm lg:text-[18px] font-bold text-[#0f172a] leading-tight">
              US State Capitals Pop Quiz
            </h1>
            <p className="text-[11px] lg:text-[13px] text-[#64748b]">
              Lecturer, 12 June 2026
            </p>
          </div>

          <div className="flex items-center space-x-3.5">
            <span className="status-badge bg-[#f1f5f9] text-[#6366f1] border border-[#e2e8f0] text-[11px] lg:text-xs font-bold py-1 px-3.5 rounded-full flex items-center">
              <span className="inline-block w-2 py-0.5 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
              LIVE MONITORING
            </span>

            {/* End session mock button */}
            <button
              onClick={() => alert("Session active! This proctors live student telemetry in real-time.")}
              className="bg-[#6366f1] hover:bg-[#6366f1]/90 text-white rounded-lg text-xs font-semibold py-1.5 px-4 cursor-pointer transition outline-none hidden sm:block"
            >
              End Session
            </button>

            {/* Avatar initials badge */}
            <div
              className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-700 border border-slate-200"
              title={currentUser.fullName}
            >
              {initials}
            </div>
          </div>
        </header>

        {/* Scrollable workspace core */}
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto bg-[#f8fafc]">
          <div className="max-w-6xl mx-auto space-y-6">

            {/* Top Command row */}
            <div className="bg-white border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1 flex-1">
                <div className="flex items-center space-x-2">
                  <span className="inline-flex w-2 h-2 bg-[#10b981] rounded-full animate-ping"></span>
                  <span className="text-[10px] font-extrabold uppercase text-[#64748b] tracking-wider font-mono">
                    Supervisor Cockpit
                  </span>
                </div>
                <h2 className="text-xl font-bold text-[#0f172a]">
                  Teacher Admin Command Dashboard
                </h2>
                <p className="text-xs text-[#64748b] leading-relaxed max-w-2xl">
                  Proctor state completions, download physical randomised sheets, manage retakes, or trace class performance profiles in real-time.
                </p>
              </div>

              {/* Action utilities */}
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  id="seedClassroomBtn"
                  type="button"
                  onClick={handleSeedClassroom}
                  disabled={seedingLoading}
                  className="bg-[#6366f1] hover:bg-[#6366f1]/90 text-white text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer flex items-center space-x-1.5 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                  <span>{seedingLoading ? "Seeding..." : "Seed 15 Students"}</span>
                </button>
                <button
                  id="clearClassroomBtn"
                  type="button"
                  onClick={handleResetAll}
                  className="bg-white hover:bg-red-50 text-red-600 hover:text-red-700 border border-red-200 text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer flex items-center space-x-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Reset Classroom</span>
                </button>
              </div>
            </div>

            {/* Metric grid section */}
            <div className="metric-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card bg-white border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-xl p-5 space-y-1.5">
                <div className="metric-label text-[11px] text-[#64748b] uppercase tracking-wider font-medium font-mono">
                  Registered Students
                </div>
                <div className="metric-val text-3xl font-bold text-[#0f172a]">
                  {teacherStudents.length}
                </div>
                <span className="text-[10px] text-slate-500 block">Active student records</span>
              </div>

              <div className="card bg-white border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-xl p-5 space-y-1.5">
                <div className="metric-label text-[11px] text-[#64748b] uppercase tracking-wider font-medium font-mono">
                  Exam Submissions
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="metric-val text-3xl font-bold text-[#6366f1]">{submittedStudents.length}</span>
                  <span className="text-xs text-slate-400">submitted</span>
                  <span className="metric-val text-3xl font-bold text-blue-500 ml-2">{inProgressStudents.length}</span>
                  <span className="text-xs text-slate-400">writing</span>
                </div>
                <span className="text-[10px] text-slate-400 block">{notStartedStudents.length} inactive students</span>
              </div>

              <div className="card bg-white border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-xl p-5 space-y-1.5">
                <div className="metric-label text-[11px] text-[#64748b] uppercase tracking-wider font-medium font-mono">
                  Class Average Score
                </div>
                <div className="metric-val text-3xl font-bold text-[#0f172a]">
                  {submittedStudents.length > 0 ? `${averageScore} / 50` : "N/A"}
                </div>
                <span className="text-[10px] text-slate-500 block">
                  {submittedStudents.length > 0 ? `Avg Percentage: ${avgPercentage}%` : "Awaiting student completions"}
                </span>
              </div>

              <div className="card bg-white border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-xl p-5 space-y-1.5">
                <div className="metric-label text-[11px] text-[#64748b] uppercase tracking-wider font-medium font-mono">
                  Form Allocation
                </div>
                <div className="metric-val text-3xl font-bold text-[#10b981]">
                  {new Set(teacherStudents.filter(s => s.formNumber > 0).map(s => s.formNumber)).size}
                </div>
                <span className="text-[10px] text-slate-500 block">Unique randomized forms active</span>
              </div>
            </div>

            {/* TAB CONTAINER 1: STUDENT GRID & ANALYTICS */}
            {activeTab === "live" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                {/* Left: Interactive Class table */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-[#0f172a] uppercase tracking-wider">
                      Real-time Session Overview
                    </h3>

                    {/* Search box */}
                    <div className="relative w-full sm:w-64 shrink-0">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
                      <input
                        type="text"
                        placeholder="Search student by name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 border border-[#e2e8f0] text-xs rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-[#6366f1] placeholder-[#94a3b8] text-[#1e293b]"
                      />
                    </div>
                  </div>

                  {filteredStudents.length === 0 ? (
                    <div className="text-center py-12 border-2 border-dashed border-[#e2e8f0] rounded-xl space-y-3">
                      <Users className="w-8 h-8 text-[#94a3b8] mx-auto opacity-60" />
                      <p className="text-xs text-[#64748b] font-medium leading-relaxed">
                        No active student sessions discovered matching query.
                      </p>
                      <button
                        onClick={handleSeedClassroom}
                        className="text-xs bg-[#6366f1]/10 text-[#6366f1] px-3.5 py-1.5 border border-[#6366f1]/20 rounded-lg hover:bg-[#6366f1]/15 cursor-pointer transition font-mono font-bold"
                      >
                        Seed Mock Roster
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="student-table w-full">
                        <thead>
                          <tr className="border-b border-[#e2e8f0]">
                            <th className="font-mono text-[10px] font-bold text-[#64748b] uppercase p-3 text-left">Student Name</th>
                            <th className="font-mono text-[10px] font-bold text-[#64748b] uppercase p-3 text-left">Quiz Form ID</th>
                            <th className="font-mono text-[10px] font-bold text-[#64748b] uppercase p-3 text-left">Progress Rate</th>
                            <th className="font-mono text-[10px] font-bold text-[#64748b] uppercase p-3 text-center">Score Preview</th>
                            <th className="font-mono text-[10px] font-bold text-[#64748b] uppercase p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f1f5f9]">
                          {filteredStudents.map((st) => {
                            const answersLen = st.answers ? Object.keys(st.answers).length : 0;
                            const progressPercent = Math.round((answersLen / 50) * 100);

                            return (
                              <tr key={st.username} className="hover:bg-[#f1f5f9]/40 text-xs">
                                <td className="p-3 text-left">
                                  <div className="font-bold text-[#0f172a]">{st.fullName}</div>
                                  <div className="text-[10px] text-[#64748b] font-mono">@{st.username}</div>
                                </td>

                                <td className="p-3 text-left font-mono font-medium">
                                  {st.formNumber > 0 ? (
                                    <span className="text-[#64748b]">Cap-form-<strong className="text-[#6366f1] font-bold">{st.formNumber}</strong></span>
                                  ) : (
                                    <span className="text-slate-350 italic">None</span>
                                  )}
                                </td>

                                <td className="p-3">
                                  <div className="flex items-center space-x-3">
                                    {/* Progress track */}
                                    <div className="progress-bar-bg bg-[#f1f5f9] border border-slate-200/40 rounded-full h-1.5 w-24 overflow-hidden shrink-0">
                                      <div
                                        className={`progress-bar-fill h-1.5 rounded-full transition-all duration-300 ${st.status === "completed" ? "bg-[#10b981]" : "bg-[#6366f1]"
                                          }`}
                                        style={{ width: `${progressPercent}%` }}
                                      ></div>
                                    </div>
                                    <span className="font-mono font-bold text-[#1e293b] text-[10px]">{progressPercent}%</span>
                                  </div>
                                </td>

                                <td className="p-3 text-center">
                                  {st.status === "completed" ? (
                                    <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold font-mono ${getLettterGrade(st.score || 0).c}`}>
                                      {st.score} / 50
                                    </span>
                                  ) : st.status === "in_progress" ? (
                                    <span className="text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider font-mono">Active</span>
                                  ) : (
                                    <span className="text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded text-[10px] uppercase font-semibold font-mono">Idle</span>
                                  )}
                                </td>

                                <td className="p-3 text-right">
                                  <div className="flex justify-end items-center space-x-1.5">
                                    <button
                                      id={`inspectStudentBtn-${st.username}`}
                                      type="button"
                                      onClick={() => setSelectedStudentInspect(st)}
                                      className="p-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-[#0f172a] border border-[#e2e8f0] rounded text-[11px] font-semibold transition cursor-pointer outline-none"
                                    >
                                      Review
                                    </button>
                                    <button
                                      id={`resetStudentBtn-${st.username}`}
                                      type="button"
                                      onClick={() => handleResetStudent(st.username)}
                                      className="p-1 text-red-500 hover:bg-red-50 border border-red-200 hover:border-red-300 rounded transition cursor-pointer outline-none"
                                      title="Reset progress to rewrite test"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Right: Analytical histogram & selected inspector views */}
                <div className="space-y-4 lg:col-span-1">

                  {/* Grade histogram card */}
                  <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-5 space-y-4">
                    <div className="flex justify-between items-center border-b border-[#e2e8f0] pb-2">
                      <h4 className="text-xs font-bold uppercase text-[#0f172a] tracking-wider font-mono">
                        Class Histogram
                      </h4>
                      <span className="python-badge bg-[#334155] text-[#cbd5e1] text-[10px] font-mono rounded px-1.5 py-0.5 font-bold">
                        randomizer_v2.py
                      </span>
                    </div>

                    {submittedStudents.length === 0 ? (
                      <div className="text-center py-10 text-xs text-slate-400 font-mono italic">
                        Awaiting student graded submissions to generate analytical plots.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <svg viewBox="0 0 200 120" className="w-full h-32 overflow-visible">
                          <line x1="20" y1="90" x2="190" y2="90" stroke="#e2e8f0" strokeWidth="1" />
                          <line x1="20" y1="50" x2="190" y2="50" stroke="#f1f5f9" strokeWidth="1" />
                          <line x1="20" y1="10" x2="190" y2="10" stroke="#f1f5f9" strokeWidth="1" />

                          {(() => {
                            const maxVal = Math.max(countA, countB, countC, countD, countF, 1);
                            const hA = (countA / maxVal) * 80;
                            const hB = (countB / maxVal) * 80;
                            const hC = (countC / maxVal) * 80;
                            const hD = (countD / maxVal) * 80;
                            const hF = (countF / maxVal) * 80;

                            return (
                              <>
                                {/* A */}
                                <rect x="25" y={90 - hA} width="20" height={hA} fill="#10b981" rx="2" />
                                <text x="35" y={85 - hA} textAnchor="middle" fontSize="8" fill="#475569" className="font-mono font-semibold">{countA}</text>
                                <text x="35" y="101" textAnchor="middle" fontSize="8" fill="#64748b" className="font-mono font-bold">A</text>

                                {/* B */}
                                <rect x="57" y={90 - hB} width="20" height={hB} fill="#3b82f6" rx="2" />
                                <text x="67" y={85 - hB} textAnchor="middle" fontSize="8" fill="#475569" className="font-mono font-semibold">{countB}</text>
                                <text x="67" y="101" textAnchor="middle" fontSize="8" fill="#64748b" className="font-mono font-bold">B</text>

                                {/* C */}
                                <rect x="89" y={90 - hC} width="20" height={hC} fill="#eab308" rx="2" />
                                <text x="99" y={85 - hC} textAnchor="middle" fontSize="8" fill="#475569" className="font-mono font-semibold">{countC}</text>
                                <text x="99" y="101" textAnchor="middle" fontSize="8" fill="#64748b" className="font-mono font-bold">C</text>

                                {/* D */}
                                <rect x="121" y={90 - hD} width="20" height={hD} fill="#f97316" rx="2" />
                                <text x="131" y={85 - hD} textAnchor="middle" fontSize="8" fill="#475569" className="font-mono font-semibold">{countD}</text>
                                <text x="131" y="101" textAnchor="middle" fontSize="8" fill="#64748b" className="font-mono font-bold">D</text>

                                {/* F */}
                                <rect x="153" y={90 - hF} width="20" height={hF} fill="#ef4444" rx="2" />
                                <text x="163" y={85 - hF} textAnchor="middle" fontSize="8" fill="#475569" className="font-mono font-semibold">{countF}</text>
                                <text x="163" y="101" textAnchor="middle" fontSize="8" fill="#64748b" className="font-mono font-bold">F</text>
                              </>
                            );
                          })()}
                        </svg>
                        <div className="flex justify-between text-[9px] text-[#64748b] font-mono border-t border-[#f1f5f9] pt-2">
                          <span>A: &ge;90%</span>
                          <span>B: 80%</span>
                          <span>C: 70%</span>
                          <span>D: 60%</span>
                          <span>F: &lt;60%</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Selected student inspector box */}
                  {selectedStudentInspect ? (
                    <div id="inspectorDetailsPanel" className="bg-[#0f172a] text-slate-100 rounded-2xl border border-slate-800 shadow-md p-5 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[9px] uppercase tracking-wider bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono font-bold border border-slate-700">
                            Inspecting Attempt
                          </span>
                          <h4 className="text-sm font-bold text-white mt-1.5">{selectedStudentInspect.fullName}</h4>
                          <span className="text-[10px] text-slate-400 font-mono block">Form-{selectedStudentInspect.formNumber}</span>
                        </div>
                        <button
                          onClick={() => setSelectedStudentInspect(null)}
                          className="text-slate-400 hover:text-white font-mono text-xs cursor-pointer outline-none"
                        >
                          ✕ Close
                        </button>
                      </div>

                      <div className="space-y-2.5 bg-slate-900/55 p-3 rounded-xl border border-slate-800 text-xs text-slate-350">
                        <div className="flex justify-between">
                          <span>Progress Status:</span>
                          <span className="font-mono text-white font-bold uppercase">{selectedStudentInspect.status}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>States Answered:</span>
                          <span className="font-mono text-white font-bold">{Object.keys(selectedStudentInspect.answers || {}).length} / 50</span>
                        </div>
                        {selectedStudentInspect.status === "completed" && (
                          <div className="flex justify-between items-center text-white border-t border-slate-850 pt-2 font-semibold">
                            <span>Final score:</span>
                            <span className="bg-slate-800 border border-slate-700 px-2.5 py-0.5 rounded text-xs font-mono font-bold">
                              {selectedStudentInspect.score} / 50 ({Math.round(((selectedStudentInspect.score || 0) / 50) * 100)}%)
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold font-mono">
                          Registered Responses
                        </span>

                        {Object.keys(selectedStudentInspect.answers || {}).length === 0 ? (
                          <p className="text-xs text-slate-500 italic">No answered capitals yet.</p>
                        ) : (
                          <div className="max-h-40 overflow-y-auto space-y-1 divide-y divide-slate-900 pr-1">
                            {Object.entries(selectedStudentInspect.answers).map(([keyId, ansVal]) => (
                              <div key={keyId} className="text-xs pt-1 flex justify-between font-mono">
                                <span className="text-slate-400">Question {keyId}:</span>
                                <span className="text-white text-right font-medium">{ansVal}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-100 border border-dashed border-slate-300 p-5 rounded-2xl text-center text-xs text-slate-400 leading-relaxed font-mono">
                      <HelpCircle className="w-5 h-5 mx-auto text-slate-300 mb-2" />
                      Click "Review" on any student's row to view live responsive answer logging data blocks.
                    </div>
                  )}

                </div>
              </div>
            )}

            {/* TAB CONTAINER 2: PAPER QUIZZES PREVIEW & DOWNLOADS */}
            {activeTab === "forms" && (
              <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-6 space-y-6">
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#0f172a] uppercase tracking-wider">
                    Generate Randomized Paper-Exam Templates
                  </h3>
                  <p className="text-xs text-[#64748b] leading-relaxed max-w-3xl">
                    Choose any Form number from <span className="font-semibold text-[#0f172a]">1 to 35</span> to examine the unique question distributions and download structured `.txt` files directly formatted for typography styling and margins.
                  </p>
                </div>

                <div className="bg-[#f8fafc] border border-[#e2e8f0] p-4 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <label className="block text-[9px] font-bold uppercase text-[#64748b] font-mono mb-1">
                        Select Form (1-35)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="35"
                        value={previewFormNum}
                        onChange={(e) => setPreviewFormNum(Math.max(1, Math.min(35, parseInt(e.target.value) || 1)))}
                        className="w-24 px-2.5 py-1 text-xs font-bold text-[#0f172a] border border-[#e2e8f0] rounded bg-white hover:border-slate-350 focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold uppercase text-[#64748b] font-mono mb-1">
                        Format variant
                      </label>
                      <div className="inline-flex rounded-lg border border-[#e2e8f0] bg-white p-0.5 shrink-0 text-xs font-bold">
                        <button
                          type="button"
                          onClick={() => setPreviewType("quiz")}
                          className={`py-1 px-3.5 rounded-md cursor-pointer outline-none transition-all ${previewType === "quiz"
                              ? "bg-[#6366f1] text-white"
                              : "text-[#64748b] hover:bg-slate-50"
                            }`}
                        >
                          Quiz File
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewType("key")}
                          className={`py-1 px-3.5 rounded-md cursor-pointer outline-none transition-all ${previewType === "key"
                              ? "bg-[#6366f1] text-white"
                              : "text-[#64748b] hover:bg-slate-50"
                            }`}
                        >
                          Answer Key
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    id="downloadTxtBtn"
                    type="button"
                    onClick={handleDownloadTxt}
                    className="bg-[#6366f1] hover:bg-[#6366f1]/90 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition cursor-pointer flex items-center space-x-1.5 shadow-sm outline-none"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download {previewType === "quiz" ? "Quiz" : "Key"} (.txt)</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#64748b] font-mono uppercase tracking-wider">
                    <span>Preview: capitalsquiz{previewType === "quiz" ? "" : "_answers"}{previewFormNum}.txt</span>
                    <span>Fisher-Yates Deterministic Ordering</span>
                  </div>
                  <pre className="p-5 bg-slate-900 text-slate-200 rounded-xl font-mono text-xs leading-relaxed overflow-x-auto max-h-96 border border-slate-850">
                    {previewType === "quiz"
                      ? generateQuizText(generateQuizForm(previewFormNum))
                      : generateAnswerKeyText(generateQuizForm(previewFormNum))
                    }
                  </pre>
                </div>
              </div>
            )}

            {/* TAB CONTAINER 3: PYTHON AUTOMATOR */}
            {activeTab === "python" && (
              <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-6 space-y-6">
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#0f172a] uppercase tracking-wider">
                    Python Classroom Automation Script
                  </h3>
                  <p className="text-xs text-[#64748b] leading-relaxed max-w-3xl">
                    Need to automate file printing locally? Compile and execute a standalone Python script to generate 35 unique quizzes and keys in raw txt format instantly.
                  </p>
                </div>

                <div className="bg-[#f8fafc] border border-[#e2e8f0] p-4 rounded-xl flex flex-col md:flex-row items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1 text-xs">
                    <h4 className="font-bold uppercase tracking-wider text-[#64748b] font-mono text-[10px]">
                      Local Shell commands:
                    </h4>
                    <ol className="list-decimal list-inside text-slate-600 space-y-1">
                      <li>Save code block locally as <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono font-semibold">randomizer.py</code>.</li>
                      <li>Run shell terminal script: <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono font-semibold">python randomizer.py</code>.</li>
                      <li>Check generated files output directories instantly!</li>
                    </ol>
                  </div>

                  <button
                    id="copyPythonScriptBtn"
                    type="button"
                    onClick={handleCopyCode}
                    className="bg-white hover:bg-slate-50 border border-[#e2e8f0] text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer flex items-center space-x-1.5 outline-none shadow-sm"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#6366f1]" />
                    <span>{copyStatus}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#64748b] font-mono uppercase tracking-wider">
                    <span>Python Codebase • randomizer.py</span>
                    <span>Contains 50 States Capitals dictionary map</span>
                  </div>
                  <pre className="p-5 bg-slate-900 text-indigo-300 rounded-xl font-mono text-xs leading-relaxed overflow-x-auto max-h-96 border border-slate-850">
                    {generatePythonCode()}
                  </pre>
                </div>
              </div>
            )}

            {/* TAB CONTAINER 4: TEACHER SETTINGS PANEL */}
            {activeTab === "settings" && (
              <TeacherSettingsView
                currentUser={currentUser}
                handleUpdateProfile={handleUpdateProfile}
              />
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
