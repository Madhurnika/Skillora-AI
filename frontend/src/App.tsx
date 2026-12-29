import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/protectedroute";
import Assessment from "./pages/assessment";
import CareerAssistant from "./pages/CareerAssistant";
import CareerMatch from "./pages/CareerMatch";
import Dashboard from "./pages/dashboard";
import LandingPage from "./pages/LandingPage";
import LearningRoadmap from "./pages/LearningRoadmap";
import Login from "./pages/login";
import PlacementReadiness from "./pages/PlacementReadiness";
import Profile from "./pages/Profile";
import Progress from "./pages/Progress";
import QuizGenerator from "./pages/QuizGenerator";
import Register from "./pages/register";
import ResumeIntelligence from "./pages/ResumeIntelligence";
import SkillAnalytics from "./pages/SkillAnalytics";
import SkillGap from "./pages/SkillGap";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessment"
          element={
            <ProtectedRoute>
              <Assessment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/skill-gap"
          element={
            <ProtectedRoute>
              <SkillGap />
            </ProtectedRoute>
          }
        />
        <Route
          path="/roadmap"
          element={
            <ProtectedRoute>
              <LearningRoadmap />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizzes"
          element={
            <ProtectedRoute>
              <QuizGenerator />
            </ProtectedRoute>
          }
        />
        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <Progress />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resume"
          element={
            <ProtectedRoute>
              <ResumeIntelligence />
            </ProtectedRoute>
          }
        />
        <Route
          path="/career-match"
          element={
            <ProtectedRoute>
              <CareerMatch />
            </ProtectedRoute>
          }
        />
        <Route
          path="/readiness"
          element={
            <ProtectedRoute>
              <PlacementReadiness />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <SkillAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assistant"
          element={
            <ProtectedRoute>
              <CareerAssistant />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
