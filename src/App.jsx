import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import LandingPage from './pages/LandingPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForumPage from './pages/ForumPage'
import ThreadPage from './pages/ThreadPage'
import NewThreadPage from './pages/NewThreadPage'
import CommunitiesPage from './pages/CommunitiesPage'
import CommunityPage from './pages/CommunityPage'
import TicketsPage from './pages/TicketsPage'
import NewTicketPage from './pages/NewTicketPage'
import TicketDetailPage from './pages/TicketDetailPage'
import MessagesPage from './pages/MessagesPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import SearchPage from './pages/SearchPage'
import ModDashboardPage from './pages/ModDashboardPage'
import NotFoundPage from './pages/NotFoundPage'
import VerifyEmailPage from './pages/VerifyEmailPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-page"><div className="spinner"></div></div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-page"><div className="spinner"></div></div>
  if (user) return <Navigate to="/home" replace />
  return children
}

function ModRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-page"><div className="spinner"></div></div>
  if (!user) return <Navigate to="/login" replace />
  if (!['moderator', 'admin', 'professional'].includes(user.role)) return <Navigate to="/home" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{ duration: 3500, style: { fontFamily: 'var(--font-body)', fontSize: 14 } }}
      />
      <Routes>
        {/* ── Landing page — shown to guests at "/" ── */}
        <Route path="/" element={<GuestRoute><LandingPage /></GuestRoute>} />

        {/* ── Auth pages ── */}
        <Route path="/login"        element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register"     element={<GuestRoute><RegisterPage /></GuestRoute>} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        {/* ── Main app (with sidebar + header layout) ── */}
        <Route element={<Layout />}>
          {/* Logged-in users land here instead of "/" */}
          <Route path="/home"                element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/forum"               element={<ForumPage />} />
          <Route path="/forum/new"           element={<ProtectedRoute><NewThreadPage /></ProtectedRoute>} />
          <Route path="/forum/:id"           element={<ThreadPage />} />
          <Route path="/communities"         element={<CommunitiesPage />} />
          <Route path="/communities/:slug"   element={<CommunityPage />} />
          <Route path="/tickets"             element={<ProtectedRoute><TicketsPage /></ProtectedRoute>} />
          <Route path="/tickets/new"         element={<ProtectedRoute><NewTicketPage /></ProtectedRoute>} />
          <Route path="/tickets/:id"         element={<ProtectedRoute><TicketDetailPage /></ProtectedRoute>} />
          <Route path="/messages"            element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
          <Route path="/messages/:userId"    element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
          <Route path="/profile/:id"         element={<ProfilePage />} />
          <Route path="/settings"            element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/search"              element={<SearchPage />} />
          <Route path="/mod"                 element={<ModRoute><ModDashboardPage /></ModRoute>} />
          <Route path="*"                    element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
