import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { stateCapitals, generateQuizForm, QuizForm } from "./src/capitals";

// Types for our local API database
interface User {
  username: string;
  fullName: string;
  role: "teacher" | "student";
  email?: string;
  password?: string;
  profilePicture?: string;
  tutorialVideoUrl?: string; // Teacher custom tutorial slot
}

interface StudentSession {
  username: string;
  fullName: string;
  formNumber: number;
  currentQuestionIndex: number;
  answers: Record<string, string>; // question index -> student choice capital
  status: "not_started" | "in_progress" | "completed";
  score?: number;
  totalQuestions: number;
  submittedAt?: string;
  lastActiveAt?: string;
}

interface Database {
  users: Record<string, User>;
  sessions: Record<string, StudentSession>;
  assignedForms: Record<string, QuizForm>; // Stable forms per student
}

const DB_PATH = path.join(process.cwd(), "db.json");

// Helper to load/save database
function loadDatabase(): Database {
  const defaultDb: Database = {
    users: {
      "teacher": { username: "teacher", fullName: "Mrs. Davis (Geography)", role: "teacher" },
      "student1": { username: "student1", fullName: "Alex Carter", role: "student" },
      "student2": { username: "student2", fullName: "Brittany Jones", role: "student" }
    },
    sessions: {},
    assignedForms: {}
  };

  try {
    if (fs.existsSync(DB_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
      // Basic migrations/checks
      return {
        users: parsed.users || defaultDb.users,
        sessions: parsed.sessions || defaultDb.sessions,
        assignedForms: parsed.assignedForms || defaultDb.assignedForms
      };
    }
  } catch (err) {
    console.error("Error reading db.json, starting fresh:", err);
  }

  // Save default DB if not present
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2), "utf8");
  } catch (writeErr) {
    console.error("Could not write initial db.json:", writeErr);
  }
  return defaultDb;
}

function saveDatabase(db: Database) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch (err) {
    console.error("Error saving database to db.json", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  app.use(express.json());

  // Let's load the active state
  let dbState = loadDatabase();

  // API endpoints
  
  // Auth API
  app.post("/api/auth/register", (req, res) => {
    const { username, fullName, role, email, password, profilePicture } = req.body;
    
    if (!username || !fullName || !role) {
      return res.status(400).json({ error: "Missing required registration parameters." });
    }

    const cleanUsername = username.trim().toLowerCase();
    if (dbState.users[cleanUsername]) {
      return res.status(400).json({ error: "Username is already taken." });
    }

    const newUser: User = {
      username: cleanUsername,
      fullName: fullName.trim(),
      role: role === "teacher" ? "teacher" : "student",
      email: email || "",
      password: password || "",
      profilePicture: profilePicture || "",
      tutorialVideoUrl: role === "teacher" ? "https://www.youtube.com/embed/sN8N_3X8lI0" : undefined
    };

    dbState.users[cleanUsername] = newUser;
    saveDatabase(dbState);

    res.json({ success: true, user: newUser });
  });

  app.post("/api/auth/login", (req, res) => {
    const { username, loginRole } = req.body;
    if (!username) {
      return res.status(400).json({ error: "Username is required." });
    }

    const cleanUsername = username.trim().toLowerCase();
    const user = dbState.users[cleanUsername];
    
    if (!user) {
      return res.status(401).json({ error: "Invalid username. Register a new account if you don't have one!" });
    }

    // Role-based verification checks
    if (loginRole && user.role !== loginRole) {
      if (user.role === "student") {
        return res.status(403).json({
          error: "Account not found. It looks like you are trying to log in with a Student account. Please use the Student Login page."
        });
      }
      if (user.role === "teacher") {
        return res.status(403).json({
          error: "Account not found. It looks like you are trying to log in with a Teacher account. Please use the Teacher Login page."
        });
      }
    }

    res.json({ success: true, user });
  });

  // User Profile Modifications
  app.post("/api/user/update", (req, res) => {
    const { username, fullName, email, password, profilePicture, tutorialVideoUrl } = req.body;
    if (!username) {
      return res.status(400).json({ error: "Username identifier is required." });
    }

    const cleanUsername = username.trim().toLowerCase();
    const user = dbState.users[cleanUsername];
    if (!user) {
      return res.status(404).json({ error: "User profile not found." });
    }

    user.fullName = fullName ? fullName.trim() : user.fullName;
    user.email = email !== undefined ? email.trim() : user.email;
    user.password = password !== undefined ? password.trim() : user.password;
    user.profilePicture = profilePicture !== undefined ? profilePicture.trim() : user.profilePicture;
    if (user.role === "teacher" && tutorialVideoUrl !== undefined) {
      user.tutorialVideoUrl = tutorialVideoUrl.trim();
    }

    dbState.users[cleanUsername] = user;
    saveDatabase(dbState);

    res.json({ success: true, user });
  });

  // Quiz API
  app.get("/api/quiz/my-form/:username", (req, res) => {
    const username = req.params.username.trim().toLowerCase();
    const user = dbState.users[username];
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Assure stable assignment of randomized Quiz Form (1 to 35) to each student.
    // We can distribute them fairly (userIndex % 35) or pick a random index the first time.
    if (!dbState.assignedForms[username]) {
      // Pick a form number 1-35
      const totalStudentsCount = Object.keys(dbState.assignedForms).length;
      const formNumber = (totalStudentsCount % 35) + 1;
      
      const newForm = generateQuizForm(formNumber);
      dbState.assignedForms[username] = newForm;

      // Also initialize session
      dbState.sessions[username] = {
        username,
        fullName: user.fullName,
        formNumber,
        currentQuestionIndex: 0,
        answers: {},
        status: "not_started",
        totalQuestions: 50,
        lastActiveAt: new Date().toISOString()
      };

      saveDatabase(dbState);
    }

    res.json({
      form: dbState.assignedForms[username],
      session: dbState.sessions[username]
    });
  });

  // Save incremental progress (Real-time update)
  app.post("/api/quiz/progress", (req, res) => {
    const { username, currentQuestionIndex, answers } = req.body;
    const cleanUsername = username ? username.trim().toLowerCase() : "";
    
    const session = dbState.sessions[cleanUsername];
    if (!session) {
      return res.status(404).json({ error: "Session not found." });
    }

    if (session.status === "completed") {
      return res.status(400).json({ error: "Exam is already submitted. Progress cannot be altered." });
    }

    session.currentQuestionIndex = typeof currentQuestionIndex === "number" ? currentQuestionIndex : session.currentQuestionIndex;
    session.answers = answers || session.answers;
    session.status = "in_progress";
    session.lastActiveAt = new Date().toISOString();

    dbState.sessions[cleanUsername] = session;
    saveDatabase(dbState);

    res.json({ success: true, session });
  });

  // Submit test and trigger auto-grader
  app.post("/api/quiz/submit", (req, res) => {
    const { username, answers } = req.body;
    const cleanUsername = username ? username.trim().toLowerCase() : "";

    const user = dbState.users[cleanUsername];
    const session = dbState.sessions[cleanUsername];
    const quizForm = dbState.assignedForms[cleanUsername];

    if (!session || !quizForm) {
      return res.status(404).json({ error: "Active exam session not found." });
    }

    // Merge any last-minute options updates
    const finalAnswers = answers || session.answers;

    // Direct automated grading
    let correctCount = 0;
    quizForm.questions.forEach((q) => {
      const studentAnswer = finalAnswers[q.id];
      if (studentAnswer === q.correctAnswer) {
        correctCount++;
      }
    });

    session.answers = finalAnswers;
    session.status = "completed";
    session.score = correctCount; // number of correct capitals out of 50
    session.submittedAt = new Date().toISOString();
    session.lastActiveAt = new Date().toISOString();

    dbState.sessions[cleanUsername] = session;
    saveDatabase(dbState);

    res.json({
      success: true,
      score: correctCount,
      total: 50,
      percentage: (correctCount / 50) * 100,
      session
    });
  });

  // Teacher dashboard data feed
  app.get("/api/teacher/dashboard-data", (req, res) => {
    // Collect stats
    const allUsers = Object.values(dbState.users);
    const students = allUsers.filter(u => u.role === "student");
    const activeSessions = Object.values(dbState.sessions);

    // Ensure all registered students have corresponding stats profiles,
    // even if they haven't opened the quiz yet
    const fullProgressList = students.map((student) => {
      const session = activeSessions.find(s => s.username === student.username);
      if (session) {
        return session;
      } else {
        return {
          username: student.username,
          fullName: student.fullName,
          formNumber: 0,
          currentQuestionIndex: 0,
          answers: {},
          status: "not_started" as const,
          totalQuestions: 50,
        };
      }
    });

    res.json({
      students: fullProgressList,
      systemFormsCount: 35,
      statesDataLength: Object.keys(stateCapitals).length
    });
  });

  // Reset student test session (e.g. to allow retaking or cleaning up)
  app.post("/api/teacher/reset-student", (req, res) => {
    const { username } = req.body;
    const cleanUsername = username ? username.trim().toLowerCase() : "";

    if (dbState.sessions[cleanUsername]) {
      delete dbState.sessions[cleanUsername];
    }
    if (dbState.assignedForms[cleanUsername]) {
      delete dbState.assignedForms[cleanUsername];
    }

    saveDatabase(dbState);
    res.json({ success: true });
  });

  // Reset all student progress (full room wipe)
  app.post("/api/teacher/reset-all", (req, res) => {
    dbState.sessions = {};
    dbState.assignedForms = {};
    saveDatabase(dbState);
    res.json({ success: true });
  });

  // Seed sample student test data (to make the dashboard immediately useful and visually rich)
  app.post("/api/teacher/seed-classroom", (req, res) => {
    const firstNames = ["James", "Emma", "William", "Olivia", "Lucas", "Sophia", "Ethan", "Isabella", "Mason", "Mia", "Alexander", "Charlotte", "Jacob", "Amelia", "Michael", "Evelyn", "Daniel", "Abigail", "Henry", "Harper", "Owen", "Emily", "Jackson", "Aria", "Sebastian", "Jack"];
    const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas"];

    for (let i = 1; i <= 15; i++) {
      const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const fullName = `${fName} ${lName}`;
      const username = `student_seeded_${i}`;

      // Insert User
      dbState.users[username] = {
        username,
        fullName,
        role: "student"
      };

      // Create stable Form Assignment
      const formNumber = (i % 35) + 1;
      const form = generateQuizForm(formNumber);
      dbState.assignedForms[username] = form;

      // Seed progress: some not started, some in progress, some completed
      const rand = Math.random();
      if (rand < 0.2) {
        // Not started
        dbState.sessions[username] = {
          username,
          fullName,
          formNumber,
          currentQuestionIndex: 0,
          answers: {},
          status: "not_started" as const,
          totalQuestions: 50,
          lastActiveAt: new Date(Date.now() - Math.random() * 3600000).toISOString()
        };
      } else if (rand < 0.6) {
        // In Progress
        const currentQuestionIndex = Math.floor(Math.random() * 45) + 3; // Answered 3 - 48 questions
        const answers: Record<string, string> = {};
        for (let qIdx = 1; qIdx <= currentQuestionIndex; qIdx++) {
          const q = form.questions[qIdx - 1];
          // 80% chance they pick the right answer, 20% wrong
          if (Math.random() < 0.8) {
            answers[q.id] = q.correctAnswer;
          } else {
            answers[q.id] = q.choices.find(c => c !== q.correctAnswer) || q.correctAnswer;
          }
        }
        dbState.sessions[username] = {
          username,
          fullName,
          formNumber,
          currentQuestionIndex,
          answers,
          status: "in_progress" as const,
          totalQuestions: 50,
          lastActiveAt: new Date(Date.now() - Math.random() * 600000).toISOString()
        };
      } else {
        // Completed
        const answers: Record<string, string> = {};
        let correctCount = 0;
        form.questions.forEach((q) => {
          // 85% chance they guess correctly
          if (Math.random() < 0.85) {
            answers[q.id] = q.correctAnswer;
            correctCount++;
          } else {
            answers[q.id] = q.choices.find(c => c !== q.correctAnswer) || q.correctAnswer;
          }
        });
        dbState.sessions[username] = {
          username,
          fullName,
          formNumber,
          currentQuestionIndex: 49,
          answers,
          status: "completed" as const,
          score: correctCount,
          totalQuestions: 50,
          submittedAt: new Date(Date.now() - Math.random() * 1800000).toISOString(),
          lastActiveAt: new Date().toISOString()
        };
      }
    }

    saveDatabase(dbState);
    res.json({ success: true, count: 15 });
  });

  // Vite Integration inside Express (as specified in framework instructions)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
