import React from "react";
import {
  Award,
  Clock,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  MapPin,
  AlertCircle,
  Sparkles,
  BookOpen,
  LogOut
} from "lucide-react";
import { QuizForm } from "../capitals";

interface UserProfile {
  username: string;
  fullName: string;
  role: "teacher" | "student";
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

interface StudentQuizWorkspaceProps {
  currentUser: UserProfile;
  assignedForm: QuizForm | null;
  studentSession: StudentSession | null;
  activeQuestionIdx: number;
  setActiveQuestionIdx: (idx: number) => void;
  studentAnswers: Record<string, string>;
  isExamCompleted: boolean;
  examResult: { score: number; percentage: number } | null;
  submitting: boolean;
  answeredCount: number;
  examProgressPercent: number;
  handleAnswerSelect: (qId: number, capital: string) => void;
  handlePrevQuestion: () => void;
  handleNextQuestion: () => void;
  handleJumpToQuestion: (idx: number) => void;
  handleQuizSubmit: () => void;
  getLettterGrade: (score: number) => { l: string; c: string };
  handleLogout: () => void;
}

export default function StudentQuizWorkspace({
  currentUser,
  assignedForm,
  studentSession,
  activeQuestionIdx,
  setActiveQuestionIdx,
  studentAnswers,
  isExamCompleted,
  examResult,
  submitting,
  answeredCount,
  examProgressPercent,
  handleAnswerSelect,
  handlePrevQuestion,
  handleNextQuestion,
  handleJumpToQuestion,
  handleQuizSubmit,
  getLettterGrade,
  handleLogout
}: StudentQuizWorkspaceProps) {
  // Get initials of student name
  const initials = currentUser.fullName
    .split(" ")
    .map(n => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen bg-[#f8fafc] text-[#1e293b] overflow-hidden font-sans">
      {/* Left Sleek Theme Sidebar for Student */}
      <aside className="w-full md:w-60 bg-[#0f172a] text-[#f8fafc] flex flex-col p-6 shrink-0 border-r border-slate-800">
        <div className="font-extrabold text-xl mb-10 flex items-center text-white">
          <div className="w-8 h-8 bg-[#6366f1] rounded-lg mr-3 flex items-center justify-center text-base shadow-[0_0_12px_rgba(99,102,241,0.3)]">
            Q
          </div>
          CapitalsQuiz
        </div>

        <nav className="flex-1 space-y-1.5">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block px-3 mb-2">
            Workspace Panels
          </span>
          <button
            type="button"
            className="w-full text-left sidebar-nav-item active flex items-center px-4 py-2.5 rounded-lg text-sm font-medium bg-[#1e293b] text-white hover:text-white"
          >
            <BookOpen className="w-4 h-4 mr-2.5 text-[#6366f1]" />
            <span>Active Pop Quiz</span>
          </button>
          
          <div className="pt-6">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block px-3 mb-2">
              Reference Links
            </span>
            <div className="space-y-1 opacity-50 px-3 text-xs leading-relaxed text-[#94a3b8]">
              <p>• Period 4 Geography</p>
              <p>• Advanced Placement</p>
              <p>• Automated Checker v2</p>
            </div>
          </div>
        </nav>

        {/* Sidebar Footer details */}
        <div className="mt-auto pt-6 border-t border-slate-800 text-xs text-[#94a3b8] space-y-3">
          <div>
            <div className="font-semibold text-white">DB: Saved in records</div>
            <div className="text-[10px] text-slate-500">Connected & Synced</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold flex items-center justify-center space-x-2 transition text-xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Layout */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-[#e2e8f0] px-6 lg:px-8 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-sm lg:text-base font-bold text-[#0f172a] leading-tight">
              US State Capitals Exam
            </h1>
            <p className="text-[11px] text-[#64748b]">
              Student console: <strong className="text-slate-700 font-semibold">{currentUser.fullName}</strong>
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <span className="status-badge bg-[#f1f5f9] text-[#6366f1] border border-[#e2e8f0] text-xs font-semibold py-1 px-3.5 rounded-full flex items-center">
              <span className="inline-block w-2 py-0.5 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
              LIVE SYNCHRONIZATION
            </span>

            {/* Avatar block with user name initials */}
            <div
              className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-700 border border-slate-200"
              title={currentUser.fullName}
            >
              {initials}
            </div>
          </div>
        </header>

        {/* Scrollable Container */}
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto bg-[#f8fafc]">
          <div className="max-w-5xl mx-auto space-y-6">
            
            {/* Exam Session welcome box */}
            <div className="bg-white border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center space-x-2">
                  <span className="bg-[#f1f5f9] text-[#6366f1] border border-[#e2e8f0] text-[10px] font-bold font-mono uppercase tracking-wider py-0.5 px-2.5 rounded-full">
                    Form {studentSession?.formNumber || "?"} Active
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-[11px] text-[#64748b] font-medium flex items-center font-mono">
                    <Clock className="w-3.5 h-3.5 mr-1 text-[#6366f1]" /> Proctored Real-Time Session
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#0f172a]">
                  United States Geographical advanced Checkpoint
                </h2>
                <p className="text-xs text-[#64748b] leading-relaxed max-w-2xl">
                  Each student has been assigned a uniquely randomized form. Questions and choices order are completely personalized to secure classroom reliability. Let's showcase your capitals knowledge!
                </p>
              </div>

              {/* Progress visual rate */}
              <div className="bg-[#f1f5f9] border border-[#e2e8f0] p-4 rounded-xl shrink-0 text-center font-mono w-full lg:w-48">
                <span className="text-[10px] uppercase tracking-wider text-[#64748b] font-bold block mb-1">State Progress</span>
                <span className="text-xl font-bold text-[#0f172a]">{answeredCount} / 50</span>
                <span className="text-[10px] text-[#64748b] block mt-0.5">States Answered</span>
                <div className="w-full bg-[#e2e8f0] rounded-full h-1.5 mt-2 overflow-hidden">
                  <div
                    className="bg-[#10b981] h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${examProgressPercent}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* IF COMPLETED: EXAM REPORT CARD VIEW */}
            {isExamCompleted ? (
              <div className="bg-white border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-2xl p-6 lg:p-8 space-y-6 max-w-3xl mx-auto">
                <div className="inline-block p-4 rounded-full bg-emerald-50 text-emerald-700 mx-auto w-fit">
                  <Award className="w-10 h-10" />
                </div>
                
                <div className="text-center space-y-1">
                  <h3 className="text-xl font-bold text-[#0f172a]">Quiz Graded & Synced Successfully</h3>
                  <p className="text-xs text-[#64748b]">
                    Job well done! Your responses were analyzed instantly. Review correctness map below.
                  </p>
                </div>

                {/* Score panel widget */}
                <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-xl max-w-xs mx-auto p-5 text-center space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-[#64748b] font-mono tracking-widest block">Exam Result</span>
                  <div className="text-4xl font-extrabold text-[#0f172a]">
                    {examResult?.score} <span className="text-xl font-light text-[#64748b]">/ 50</span>
                  </div>
                  <div className="text-xs text-[#64748b] font-semibold font-mono">
                    Grade: <span className={`inline-block px-2.5 py-0.5 border rounded text-xs font-bold ${getLettterGrade(examResult?.score || 0).c}`}>
                      {getLettterGrade(examResult?.score || 0).l} ({examResult?.percentage}%)
                    </span>
                  </div>
                </div>

                <div className="p-3.5 bg-indigo-50 border border-indigo-100 rounded-xl text-left space-y-1">
                  <h4 className="text-[10px] uppercase tracking-wider text-indigo-700 font-bold flex items-center">
                    <Sparkles className="w-4 h-4 mr-1 text-indigo-500" /> Mastery Study Guide
                  </h4>
                  <p className="text-xs text-indigo-900 leading-relaxed">
                    Review which states were correct (green) and incorrect (red) to study state geometry and build robust retention!
                  </p>
                </div>

                {/* Answer correctness distribution log list */}
                <div className="mt-6 border border-[#e2e8f0] rounded-xl overflow-hidden max-h-96 overflow-y-auto bg-white">
                  <div className="bg-[#f8fafc] px-4 py-2 border-b border-[#e2e8f0] sticky top-0 flex justify-between font-mono text-[10px] font-bold text-[#64748b]">
                    <span>STATE ASSIGNED</span>
                    <span>YOUR RESULT ANSWER</span>
                  </div>
                  <div className="divide-y divide-[#e2e8f0]">
                    {assignedForm?.questions.map((q) => {
                      const studentAns = studentAnswers[q.id];
                      const isCorrect = studentAns === q.correctAnswer;
                      return (
                        <div key={q.id} className="p-3 flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#0f172a]">{q.state}</span>
                          <div className="flex items-center space-x-2 text-right">
                            {isCorrect ? (
                              <>
                                <span className="text-emerald-700 bg-emerald-55 font-mono font-medium">{studentAns}</span>
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                              </>
                            ) : (
                              <>
                                <span className="text-xs text-slate-500 font-mono">
                                  <span className="text-red-500 italic line-through mr-2">{studentAns || "Unanswered"}</span>
                                  <span className="text-emerald-700 font-semibold bg-emerald-50 px-1 rounded">({q.correctAnswer})</span>
                                </span>
                                <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* ACTIVE TEST MODE INTERACTIVE SHEETS */
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                
                {/* 50 State indicators mapping grid */}
                <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-5 space-y-4 lg:col-span-1">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-[#64748b] tracking-wider font-mono">Exam Navigator</span>
                    <h3 className="text-xs font-bold text-[#0f172a]">State Grid map</h3>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 max-h-75 overflow-y-auto pr-1">
                    {assignedForm?.questions.map((q, idx) => {
                      const hasAns = !!studentAnswers[q.id];
                      const isSelected = idx === activeQuestionIdx;

                      return (
                        <button
                          key={q.id}
                          id={`studentNavBtn-${q.id}`}
                          onClick={() => handleJumpToQuestion(idx)}
                          className={`py-1.5 text-xs font-semibold rounded-lg font-mono transition-all outline-none cursor-pointer ${
                            isSelected
                              ? "bg-[#6366f1] text-white shadow-sm ring-2 ring-[#6366f1]/20 font-bold"
                              : hasAns
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-[#f1f5f9] text-slate-550 border border-slate-200/40 hover:bg-[#e2e8f0]"
                          }`}
                        >
                          {q.id}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 text-[10px] text-[#64748b] space-y-1.5 bg-[#f8fafc] p-3 rounded-xl border border-[#e2e8f0]/40 font-mono">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 bg-[#6366f1] roundedUnique rounded"></span>
                      <span>Current Active Question</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 bg-emerald-100 border border-emerald-200 rounded"></span>
                      <span>Answered Capital State</span>
                    </div>
                  </div>
                </div>

                {/* Main Interactive card of Question */}
                <div className="lg:col-span-3 space-y-4">
                  {assignedForm && assignedForm.questions[activeQuestionIdx] && (
                    <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
                      {/* Form identification bar */}
                      <div className="bg-[#f8fafc] border-b border-[#e2e8f0] px-6 py-3.5 flex items-center justify-between text-xs">
                        <span className="font-mono text-[#64748b] uppercase tracking-wider font-extrabold">
                          Question {activeQuestionIdx + 1} of 50
                        </span>
                        <span className="flex items-center text-[#6366f1] font-semibold font-mono text-[11px]">
                          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                          SECURE TRANSIT ENVELOPE
                        </span>
                      </div>

                      {/* Heading question details */}
                      <div className="p-6 md:p-8 space-y-6">
                        <div className="flex items-start space-x-3.5">
                          <div className="bg-indigo-50 text-[#6366f1] rounded-xl p-3 shrink-0">
                            <MapPin className="w-7 h-7" />
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] text-[#6366f1] font-extrabold uppercase tracking-widest block font-mono">
                              MULTIPLE CHOICE FRAME
                            </span>
                            <h3 className="text-lg md:text-xl font-bold text-[#0f172a] tracking-tight">
                              What is the capital of <span className="text-[#6366f1]">{assignedForm.questions[activeQuestionIdx].state}</span> ?
                            </h3>
                          </div>
                        </div>

                        {/* Four Choice keys */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
                          {assignedForm.questions[activeQuestionIdx].choices.map((choice, cIdx) => {
                            const letters = ["A", "B", "C", "D"];
                            const isChosen = studentAnswers[assignedForm.questions[activeQuestionIdx].id] === choice;

                            return (
                              <button
                                key={choice}
                                id={`choiceBtn-${letters[cIdx]}`}
                                onClick={() => handleAnswerSelect(assignedForm.questions[activeQuestionIdx].id, choice)}
                                className={`p-4 rounded-xl border text-left transition flex items-center space-x-3.5 outline-none cursor-pointer ${
                                  isChosen
                                    ? "bg-indigo-50/65 border-[#6366f1] text-[#0f172a] ring-2 ring-[#6366f1]/10 font-bold"
                                    : "bg-white border-[#e2e8f0] hover:bg-[#f8fafc] hover:border-slate-350"
                                }`}
                              >
                                <span className={`w-7 h-7 flex items-center justify-center rounded-lg font-mono text-xs font-bold shrink-0 ${
                                  isChosen
                                    ? "bg-[#6366f1] text-white"
                                    : "bg-slate-100 text-[#64748b]"
                                }`}>
                                  {letters[cIdx]}
                                </span>
                                <span className="text-sm text-[#1e293b] font-medium">{choice}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Action trigger footer */}
                      <div className="bg-[#f8fafc] border-t border-[#e2e8f0] px-6 py-4 flex items-center justify-between">
                        <button
                          id="prevQuestionBtn"
                          type="button"
                          onClick={handlePrevQuestion}
                          disabled={activeQuestionIdx === 0}
                          className="flex items-center space-x-1.5 px-4 py-2 border border-slate-300 text-slate-600 hover:text-slate-800 bg-white hover:bg-slate-50 text-xs font-semibold rounded-lg disabled:opacity-30 transition outline-none cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Previous</span>
                        </button>

                        {activeQuestionIdx < 49 ? (
                          <button
                            id="nextQuestionBtn"
                            type="button"
                            onClick={handleNextQuestion}
                            className="flex items-center space-x-1.5 px-4.5 py-2 bg-[#6366f1] hover:bg-[#6366f1]/95 text-white text-xs font-semibold rounded-lg transition outline-none cursor-pointer"
                          >
                            <span>Next Question</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        ) : (
                          /* Submit triggers */
                          <button
                            id="submitExamBtn"
                            type="button"
                            onClick={handleQuizSubmit}
                            disabled={submitting || answeredCount < 50}
                            className="flex items-center space-x-2 px-5 py-2 bg-[#10b981] hover:bg-[#10b981]/90 text-white text-xs font-bold rounded-lg transition disabled:opacity-45 shadow-sm shadow-[#10b981]/10 cursor-pointer outline-none"
                          >
                            {submitting ? (
                              <span>Analyzing Grade...</span>
                            ) : (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Submit & Auto-Grade</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Orange alert if less than 50 questions answered */}
                  {answeredCount < 50 && (
                    <div className="p-4 bg-amber-50 border border-amber-100 text-amber-800 rounded-xl flex items-start space-x-2.5 text-xs">
                      <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold block mb-0.5">Automated submission locked</strong>
                        You have answered <span className="font-semibold text-amber-900">{answeredCount}</span> of 50 states. All 50 states must have selected answers to auto-grade. Use the left grid dashboard navigator to locate missing choices.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
