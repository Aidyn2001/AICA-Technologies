import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import Login from './pages/Login'
import Signup from './pages/Signup'
import Onboarding from './pages/Onboarding'

import Dashboard from './pages/Dashboard'
import AIChat from './pages/AIChat'

import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'

import { isAuthenticated } from './auth'

import './App.css'


function ProtectedRoute({ children }) {
  const authenticated = isAuthenticated()

  if (!authenticated) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  return children
}


function ProtectedApplication() {
  const authenticated = isAuthenticated()

  if (!authenticated) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  return (
    <div className="application">

      <Sidebar />

      <div className="application-main">

        <Topbar />

        <main className="application-content">

          <Routes>

            <Route
              index
              element={<Dashboard />}
            />

            <Route
              path="chat"
              element={<AIChat />}
            />

            <Route
              path="customers"
              element={
                <div className="coming-soon">
                  Customers is coming soon.
                </div>
              }
            />

            <Route
              path="products"
              element={
                <div className="coming-soon">
                  Products is coming soon.
                </div>
              }
            />

            <Route
              path="orders"
              element={
                <div className="coming-soon">
                  Orders is coming soon.
                </div>
              }
            />

            <Route
              path="invoices"
              element={
                <div className="coming-soon">
                  Invoices is coming soon.
                </div>
              }
            />

            <Route
              path="analytics"
              element={
                <div className="coming-soon">
                  Analytics is coming soon.
                </div>
              }
            />

            <Route
              path="settings"
              element={
                <div className="coming-soon">
                  Settings is coming soon.
                </div>
              }
            />

            <Route
              path="*"
              element={
                <Navigate
                  to="/app"
                  replace
                />
              }
            />

          </Routes>

        </main>

      </div>

    </div>
  )
}


function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />

        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <Onboarding />
            </ProtectedRoute>
          }
        />

        <Route
          path="/app/*"
          element={<ProtectedApplication />}
        />

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

      </Routes>

    </BrowserRouter>
  )
}


export default App
