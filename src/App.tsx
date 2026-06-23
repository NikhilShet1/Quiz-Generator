import React, { useState, useEffect } from "react";
import {
  shuffleArray,
  stateCapitals,
  generateQuizForm,
  QuizForm,
  generateQuizText,
  generateAnswerKeyText,
  generatePythonCode
} from "./capitals";
import LoginPortal from "./components/LoginPortal";
import StudentQuizWorkspace from "./components/StudentQuizWorkspace";
import TeacherDashboard from "./components/TeacherDashboard";
import TutorialVideoModal from "./components/TutorialVideoModal";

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

export default function App() {
  // Current logged in user state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("quiz_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Role based tabs / auth layouts state
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authRole, setAuthRole] = useState<"student" | "teacher">("student");
  const [loginUsername, setLoginUsername] = useState("");
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerFullName, setRegisterFullName] = useState("");
  const [registerRole, setRegisterRole] = useState<"student" | "teacher">("student");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerProfilePicture, setRegisterProfilePicture] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Student specific quiz states
  const [assignedForm, setAssignedForm] = useState<QuizForm | null>(null);
  const [studentSession, setStudentSession] = useState<StudentSession | null>(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [studentAnswers, setStudentAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [isExamCompleted, setIsExamCompleted] = useState(false);
  const [examResult, setExamResult] = useState<{ score: number; percentage: number } | null>(null);

  // Teacher dashboard configurations
  const [teacherStudents, setTeacherStudents] = useState<StudentSession[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"live" | "forms" | "python" | "settings">("live");
  const [selectedStudentInspect, setSelectedStudentInspect] = useState<StudentSession | null>(null);
  const [seedingLoading, setSeedingLoading] = useState(false);

  // Python offline generator options
  const [previewFormNum, setPreviewFormNum] = useState<number>(1);
  const [previewType, setPreviewType] = useState<"quiz" | "key">("quiz");
  const [copyStatus, setCopyStatus] = useState<string>("Copy script");

  // Post-login tutorial view state
  const [showTutorial, setShowTutorial] = useState(false);

  // Check and automatically present on-boarding tutorial video popup post-login
  useEffect(() => {
    if (currentUser) {
      const watched = localStorage.getItem(`watched_tutorial_${currentUser.username}`);
      if (watched !== "true") {
        setShowTutorial(true);
      } else {
        setShowTutorial(false);
      }
    } else {
      setShowTutorial(false);
    }
  }, [currentUser]);

  // Trigger data synchronization logic
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === "student") {
        fetchStudentQuiz(currentUser.username);
      } else {
        fetchTeacherData();
        // Set up real-time polling every 4 seconds to track classmate live progress
        const interval = setInterval(fetchTeacherData, 4000);
        return () => clearInterval(interval);
      }
    }
  }, [currentUser]);

  // Auth Operations
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!loginUsername.trim()) {
      setAuthError("Please enter your username.");
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, loginRole: authRole })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      localStorage.setItem("quiz_user", JSON.stringify(data.user));
      setCurrentUser(data.user);
      setAuthSuccess(`Welcome back, ${data.user.fullName}!`);
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    if (!registerUsername.trim() || !registerFullName.trim()) {
      setAuthError("All registration fields are required.");
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: registerUsername,
          fullName: registerFullName,
          role: authRole,
          email: registerEmail,
          password: registerPassword,
          profilePicture: registerProfilePicture,
          tutorialVideoUrl: authRole === "teacher"   // ✅ add this
            ? "https://www.youtube.com/embed/a7kSh6EoLqc"
            : undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      // Auto-login
      localStorage.setItem("quiz_user", JSON.stringify(data.user));
      setCurrentUser(data.user);
      setAuthSuccess(`Account created for ${data.user.fullName}!`);
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleUpdateProfile = async (updatedFields: {
    fullName: string;
    email: string;
    password?: string;
    profilePicture?: string;
    tutorialVideoUrl?: string;
  }) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: currentUser.username,
          ...updatedFields
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update profile.");
      }

      localStorage.setItem("quiz_user", JSON.stringify(data.user));
      setCurrentUser(data.user);
      return data.user;
    } catch (err: any) {
      console.error("Error updating profile:", err);
      throw err;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("quiz_user");
    setCurrentUser(null);
    setAssignedForm(null);
    setStudentSession(null);
    setExamResult(null);
    setIsExamCompleted(false);
    setStudentAnswers({});
    setSearchTerm("");
    setSelectedStudentInspect(null);
  };

  // Student specific API actions
  const fetchStudentQuiz = async (username: string) => {
    try {
      const res = await fetch(`/api/quiz/my-form/${encodeURIComponent(username)}`);
      if (!res.ok) throw new Error("Could not load your quiz assignment.");
      const data = await res.json();
      setAssignedForm(data.form);
      setStudentSession(data.session);
      setStudentAnswers(data.session.answers || {});
      setActiveQuestionIdx(data.session.currentQuestionIndex || 0);

      if (data.session.status === "completed") {
        setIsExamCompleted(true);
        let score = data.session.score;
        if (score === undefined) {
          score = 0;
          data.form.questions.forEach((q: any) => {
            if (data.session.answers[q.id] === q.correctAnswer) {
              score++;
            }
          });
        }
        setExamResult({
          score,
          percentage: (score / 50) * 100
        });
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleAnswerSelect = async (questionId: number, selectedCapital: string) => {
    if (isExamCompleted || !currentUser) return;

    const updatedAnswers = {
      ...studentAnswers,
      [questionId]: selectedCapital
    };

    setStudentAnswers(updatedAnswers);

    // Sync state dynamically with persistence server
    try {
      await fetch("/api/quiz/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: currentUser.username,
          currentQuestionIndex: activeQuestionIdx,
          answers: updatedAnswers
        })
      });
    } catch (err) {
      console.error("Failed to sync progress with database", err);
    }
  };

  const handleNextQuestion = async () => {
    if (!assignedForm) return;
    const nextIdx = Math.min(activeQuestionIdx + 1, assignedForm.questions.length - 1);
    setActiveQuestionIdx(nextIdx);

    if (currentUser) {
      try {
        await fetch("/api/quiz/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: currentUser.username,
            currentQuestionIndex: nextIdx,
            answers: studentAnswers
          })
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handlePrevQuestion = () => {
    setActiveQuestionIdx(Math.max(activeQuestionIdx - 1, 0));
  };

  const handleJumpToQuestion = (idx: number) => {
    setActiveQuestionIdx(idx);
  };

  const handleQuizSubmit = async () => {
    if (!assignedForm || !currentUser) return;

    const answeredCount = Object.keys(studentAnswers).filter(k => studentAnswers[k]).length;
    if (answeredCount < 50) {
      alert(`Please answer all questions before submitting! You have currently answered ${answeredCount} of 50.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: currentUser.username,
          answers: studentAnswers
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setExamResult({
        score: data.score,
        percentage: data.percentage
      });
      setIsExamCompleted(true);
      if (studentSession) {
        setStudentSession({
          ...studentSession,
          status: "completed",
          score: data.score
        });
      }
    } catch (err: any) {
      alert(err.message || "Failed to submit exam");
    } finally {
      setSubmitting(false);
    }
  };

  // Teacher specific dashboard actions
  const fetchTeacherData = async () => {
    try {
      const res = await fetch("/api/teacher/dashboard-data");
      if (!res.ok) throw new Error("Failed to load records.");
      const data = await res.json();
      setTeacherStudents(data.students);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSeedClassroom = async () => {
    setSeedingLoading(true);
    try {
      const res = await fetch("/api/teacher/seed-classroom", { method: "POST" });
      if (res.ok) {
        await fetchTeacherData();
        alert("Successfully seeded classroom with 15 active student sessions!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSeedingLoading(false);
    }
  };

  const handleResetStudent = async (username: string) => {
    if (!confirm(`Are you sure you want to reset the exam attempt for ${username}? This clears their score and progress.`)) return;
    try {
      const res = await fetch("/api/teacher/reset-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username })
      });
      if (res.ok) {
        await fetchTeacherData();
        if (selectedStudentInspect?.username === username) {
          setSelectedStudentInspect(null);
        }
        alert("Student progress successfully wiped. Ready for retake!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetAll = async () => {
    if (!confirm("⚠️ CRITICAL WARNING!\nAre you sure you want to delete ALL student progress bars, answers, and graded submissions? This starts the classroom over completely from fresh state.")) return;
    try {
      const res = await fetch("/api/teacher/reset-all", { method: "POST" });
      if (res.ok) {
        await fetchTeacherData();
        setSelectedStudentInspect(null);
        alert("Classroom sessions cleared! All progress has been refreshed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Copy helper
  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatePythonCode());
    setCopyStatus("Copied to Clipboard! ✓");
    setTimeout(() => setCopyStatus("Copy script"), 3000);
  };

  // Download form file helpers
  const handleDownloadTxt = () => {
    const mockForm = generateQuizForm(previewFormNum);
    const content = previewType === "quiz" ? generateQuizText(mockForm) : generateAnswerKeyText(mockForm);
    const filename = previewType === "quiz" ? `capitalsquiz{previewFormNum}.txt` : `capitalsquiz_answers{previewFormNum}.txt`;

    const element = document.createElement("a");
    const file = new Blob([content], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const getLettterGrade = (score: number) => {
    const p = (score / 50) * 100;
    if (p >= 90) return { l: "A", c: "text-emerald-700 bg-emerald-50 border-emerald-300" };
    if (p >= 80) return { l: "B", c: "text-blue-700 bg-blue-50 border-blue-300" };
    if (p >= 70) return { l: "C", c: "text-yellow-750 bg-yellow-50 border-yellow-350" };
    if (p >= 60) return { l: "D", c: "text-orange-700 bg-orange-50 border-orange-300" };
    return { l: "F", c: "text-red-700 bg-red-50 border-red-300" };
  };

  const totalQuestions = 50;
  const answeredCount = Object.keys(studentAnswers).filter(k => studentAnswers[k]).length;
  const examProgressPercent = Math.round((answeredCount / totalQuestions) * 100);

  // Router layout renderers
  if (!currentUser) {
    return (
      <LoginPortal
        authMode={authMode}
        setAuthMode={setAuthMode}
        authRole={authRole}
        setAuthRole={setAuthRole}
        loginUsername={loginUsername}
        setLoginUsername={setLoginUsername}
        registerUsername={registerUsername}
        setRegisterUsername={setRegisterUsername}
        registerFullName={registerFullName}
        setRegisterFullName={setRegisterFullName}
        registerRole={registerRole}
        setRegisterRole={setRegisterRole}
        registerEmail={registerEmail}
        setRegisterEmail={setRegisterEmail}
        registerPassword={registerPassword}
        setRegisterPassword={setRegisterPassword}
        registerProfilePicture={registerProfilePicture}
        setRegisterProfilePicture={setRegisterProfilePicture}
        authError={authError}
        setAuthError={setAuthError}
        authSuccess={authSuccess}
        setAuthSuccess={setAuthSuccess}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
      />
    );
  }

  if (currentUser.role === "student") {
    return (
      <>
        <StudentQuizWorkspace
          currentUser={currentUser}
          assignedForm={assignedForm}
          studentSession={studentSession}
          activeQuestionIdx={activeQuestionIdx}
          setActiveQuestionIdx={setActiveQuestionIdx}
          studentAnswers={studentAnswers}
          isExamCompleted={isExamCompleted}
          examResult={examResult}
          submitting={submitting}
          answeredCount={answeredCount}
          examProgressPercent={examProgressPercent}
          handleAnswerSelect={handleAnswerSelect}
          handlePrevQuestion={handlePrevQuestion}
          handleNextQuestion={handleNextQuestion}
          handleJumpToQuestion={handleJumpToQuestion}
          handleQuizSubmit={handleQuizSubmit}
          getLettterGrade={getLettterGrade}
          handleLogout={handleLogout}
        />
        <TutorialVideoModal
          currentUser={currentUser}
          isOpen={showTutorial}
          onClose={() => setShowTutorial(false)}
        />
      </>
    );
  }

  return (
    <>
      <TeacherDashboard
        currentUser={currentUser}
        teacherStudents={teacherStudents}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedStudentInspect={selectedStudentInspect}
        setSelectedStudentInspect={setSelectedStudentInspect}
        seedingLoading={seedingLoading}
        handleSeedClassroom={handleSeedClassroom}
        handleResetStudent={handleResetStudent}
        handleResetAll={handleResetAll}
        previewFormNum={previewFormNum}
        setPreviewFormNum={setPreviewFormNum}
        previewType={previewType}
        setPreviewType={setPreviewType}
        handleDownloadTxt={handleDownloadTxt}
        copyStatus={copyStatus}
        handleCopyCode={handleCopyCode}
        getLettterGrade={getLettterGrade}
        handleLogout={handleLogout}
        generateQuizText={generateQuizText}
        generateAnswerKeyText={generateAnswerKeyText}
        generateQuizForm={generateQuizForm}
        generatePythonCode={generatePythonCode}
        handleUpdateProfile={handleUpdateProfile}
      />
      <TutorialVideoModal
        currentUser={currentUser}
        isOpen={showTutorial}
        onClose={() => setShowTutorial(false)}
      />
    </>
  );
}
