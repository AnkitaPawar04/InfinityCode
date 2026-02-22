import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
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
import PairDashboard from './pages/PairDashboard'
import CodingRoom from './pages/CodingRoom'
import './App.css'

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
          <Route path="/pair-programming" element={<PairDashboard />} />
          <Route path="/pair-programming/room/:roomCode" element={<CodingRoom />} />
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
