// src/App.jsx
import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Navbar from "./components/Navbar";
import RequireAuth from "./components/RequireAuth";

import Dashboard from "./pages/Dashboard";
import Subjects from "./pages/Subjects";
import SubjectPage from "./pages/SubjectPage";
import QuestionsPage from "./pages/QuestionsPage";
import Results from "./pages/Results";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForumPage from "./pages/ForumPage";
import ForumPostDetail from "./pages/ForumPostDetail";
import RequestTeacher from "./pages/RequestTeacher";
import QuizPage from "./pages/QuizPage";

// ✅ New: Background layout wrapper
import BackgroundLayout from "./layouts/BackgroundLayout";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      {/* ✅ Wrap all routes inside BackgroundLayout */}
      <BackgroundLayout>
        <main className="p-4">
          <Routes>
            <Route
              path="/"
              element={
                <RequireAuth>
                  <Dashboard />
                </RequireAuth>
              }
            />

            <Route path="/subjects" element={<Subjects />} />
            <Route path="/subject/:subjectName" element={<SubjectPage />} />
            <Route
              path="/questions/:subjectName/:year"
              element={<QuestionsPage />}
            />

            <Route path="/forum" element={<ForumPage />} />
            <Route path="/forum/:id" element={<ForumPostDetail />} />

            <Route
              path="/results"
              element={
                <RequireAuth>
                  <Results />
                </RequireAuth>
              }
            />

            <Route path="/request-teacher" element={<RequestTeacher />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
             <Route path="/quizpage" element={<QuizPage />} />

            <Route
              path="*"
              element={
                <div className="text-center text-red-600 mt-20 text-xl">
                  🚫 404 — Page Not Found
                </div>
              }
            />
          </Routes>
        </main>
      </BackgroundLayout>

      <ToastContainer position="top-right" autoClose={4000} />
    </div>
  );
}
