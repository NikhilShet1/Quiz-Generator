# CapitalsQuiz Platform • Developer Presentation Guide

Welcome to the **CapitalsQuiz Platform** presentation guide. This document is designed to help you explain the technical architecture, development lifecycle, design patterns, and overall functionality of the application during your live presentation or code walkthrough.

---

## 1. Project High-Level Architecture
CapitalsQuiz is built as a **full-stack, production-ready SPA (Single Page Application)** featuring a tight integration between a Node.js backend running Express and a custom frontend React 19 application powered by Vite.

```
                  ┌──────────────────────────────────────────────┐
                  │              Vite / React 19                 │
                  │   - StudentQuizWorkspace   - LoginPortal     │
                  │   - TeacherDashboard       - SettingsView    │
                  └───────────────┬──────────────▲───────────────┘
                                  │ GET / POST   │ JSON Data
                                  │ REST API     │
                  ┌───────────────▼──────────────┴───────────────┐
                  │           Express.js web server              │
                  │   - Dev: Serves as Vite SDK middleware      │
                  │   - Prod: Serves prebuilt index.html        │
                  └───────────────┬──────────────▲───────────────┘
                                  │ Reads /      │ Syncs State
                                  │ Writes       │
                  ┌───────────────▼──────────────┴───────────────┐
                  │                 db.json                      │
                  │       (Persistent Local File DB)             │
                  └──────────────────────────────────────────────┘
```

---

## 2. Core Technological Stack

| Tier | Technology | Purpose & Usage |
| :--- | :--- | :--- |
| **Frontend** | **React 19** | Implements clean component states, custom hooks, and rich desktop-first interactive panels. |
| **Styling** | **Tailwind CSS v4** | Delivers responsive viewport styles, gorgeous dark accents, customized touch spacing (at least 4x-grid standard), and layout rules. |
| **Animations** | **Motion** (`motion/react`) | Staggers entrances and exits, slide panels, active state changes, and modal opening triggers gracefully. |
| **Backend** | **Express.js (Node.js)** | Hosts clean REST API endpoints for user log-ins, fetching assigned forms, submitting live scores, and server-side state persistence. |
| **Bundling** | **Vite + Esbuild** | The backend uses `tsx` in local development and `esbuild` for production bundling to produce a standalone `dist/server.cjs` executing cleanly in any container-native ingress. |
| **Database** | **JSON Local Store (`db.json`)** | Provides resilient disk-persisted structured state. Changes are atomically loaded and synchronised on user interaction to guarantee session persistence. |
| **Icons** | **Lucide-React** | Offers visually cohesive vector iconography matching the design system across client workspaces. |

---

## 3. Notable Architectural Decisions & Custom Features

### 🔌 Lightweight, Zero-Latency JSON Database (`db.json`)
*   **Aesthetic & Logical Integrity**: Rather than over-complicating the application with heavy external network setups like Supabase or SQL databases, the workspace reads/writes directly to a dynamic on-disk filesystem database (`db.json`).
*   **Presentation Angle**: *Explain to your audience:* "We opted for an on-disk synchronized database model represented right on the workspace. This guarantees instant responsive write-times without network round-trip overheads. In the UI, status markers highlight that records are safely locked inside persistent system records."

### 📝 Independent Quiz Generator (`src/capitals.ts`)
*   Provides robust quiz definitions with state capitals data.
*   **Python Classroom Script Exporter**: Teachers can auto-compile, copy, and export a standalone Python script right from their panel dashboard to generate up to 35 fully unique paper exams.
*   **Live Active Session Monitoring**: Teachers can see live sub-second updates showing of what students are filling, completed records, or pending exams in their dashboard list directory.

### 🎥 Responsive Tutorial Embedding Panel (`TutorialVideoModal.tsx`)
*   Allows students to learn geographic definitions directly inside a custom modal. 
*   **Video Feed Integration**: Connects to the tutorial video explaining geographical foundations (`https://www.youtube.com/embed/a7kSh6EoLqc`).
*   **User Integration**: Features custom instructions: *"💡 Tips for Users: Learn how to navigate through this website and ace your exam!"*

---

## 4. Key Codebase Highlights

### Backend API Handlers (`server.ts`)
Handles several key endpoints:
*   `POST /api/login`: Checks credential scopes and registers roles.
*   `GET /api/session`: Pulls current active session, progress indicators, and historical scores.
*   `POST /api/answer`: Saves current student choices live with strict sub-second recording.
*   `POST /api/submit`: Renders final grades, locks session status to `completed`, and updates list reports.
*   `POST /api/reset`: Gives the teacher power to release a locked session and allow retakes.

### Custom Frontend Layouts (`src/components/`)
1.  `LoginPortal.tsx`: Centered visual cards with smooth focus triggers and intuitive role-selection pills.
2.  `StudentQuizWorkspace.tsx`: Dynamic progress layout checking choices state-by-state, displaying high-contrast typography, and rendering detailed performance grids upon quiz submittal.
3.  `TeacherDashboard.tsx`: High-contrast statistics dashboard with live student status tables, interactive lists, reset overrides, and Python export scripts.
4.  `TeacherSettingsView.tsx`: Allows instructors to custom-tailor instructions or configure Youtube links.

---

## 5. Walkthrough Guide for Your Demo / Presentation

Begin your presentation with these sequential acts to maximize engagement:

1.  **Act 1: Login experience**
    *   Show how the **Login Portal** utilizes balanced typography and color palettes.
    *   Demonstrate logging in side-by-side as a Teacher (`teacher`) and as a Student (`student1`).
2.  **Act 2: The Student workspace**
    *   Show how easy and touch-friendly the layout is. Let the audience witness the *live answer synchronization*. Even if you refresh the browser page, your answers are completely locked in because we write them down in the system database records.
3.  **Act 3: Teacher Live dashboard**
    *   Transition to the **Teacher Dashboard** showing active student progress.
    *   Show live status metrics: *Active*, *Completed*, or *Pending*.
    *   Explain how instructors can copy a helper **Python script** to generate randomized test variations in seconds.
4.  **Act 4: Media learning panel**
    *   Click on the **Help Module / Tutorial Panel** to demonstrate the embedded instructions and the YouTube video player working perfectly on all screen aspect-ratios.
