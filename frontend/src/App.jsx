import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import VerifyOTPPage from './pages/VerifyOTPPage'
import Dashboard from './pages/Dashboard'
import ProfilePage from './pages/ProfilePage'
import ProblemsPage from './pages/ProblemsPage'
import ProblemDetailPage from './pages/ProblemDetailPage'
import ContestPage from './pages/ContestPage'
import LeaderboardPage from './pages/LeaderboardPage'
import ContestRoom from './pages/ContestRoom'
import ExplorePage from './pages/ExplorePage'
import PremiumPage from './pages/PremiumPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProblems from './pages/admin/AdminProblems'
import AdminAssessments from './pages/admin/AdminAssessments'
import AdminContests from './pages/admin/AdminContests'
import AdminUsers from './pages/admin/AdminUsers'
import AdminSubmissions from './pages/admin/AdminSubmissions'
import AssessmentHome from './pages/assessments/AssessmentHome'
import AssignmentList from './pages/assessments/AssignmentList'
import TestRoom from './pages/assessments/TestRoom'
import ResultPage from './pages/assessments/ResultPage'
import './App.css'

// Guard — only allows users with role=admin
function AdminRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (!user || user.role !== 'admin') return <Navigate to="/login" replace />
  return children
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/premium" element={<PremiumPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/problems" element={<ProblemsPage />} />
          <Route path="/problems/:id" element={<ProblemDetailPage />} />
          <Route path="/contests" element={<ContestPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/contest/:contestId/room" element={<ContestRoom />} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/problems" element={<AdminRoute><AdminProblems /></AdminRoute>} />
          <Route path="/admin/assessments" element={<AdminRoute><AdminAssessments /></AdminRoute>} />
          <Route path="/admin/contests" element={<AdminRoute><AdminContests /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
          <Route path="/admin/submissions" element={<AdminRoute><AdminSubmissions /></AdminRoute>} />
          <Route path="/assessments" element={<AssessmentHome />} />
          <Route path="/assessments/test/:id" element={<TestRoom />} />
          <Route path="/assessments/result/:id" element={<ResultPage />} />
          <Route path="/assessments/:language" element={<AssignmentList />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="/*" element={
            <Layout>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/verify-otp" element={<VerifyOTPPage />} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App
