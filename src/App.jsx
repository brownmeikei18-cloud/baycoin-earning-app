import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import './App.css'

// Components
import SplashScreen from './components/SplashScreen'
import LoginRegister from './components/LoginRegister'
import Dashboard from './components/Dashboard'
import Games from './components/Games'
import Earn from './components/Earn'
import Profile from './components/Profile'
import BottomNavigation from './components/BottomNavigation'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Simulate app initialization
    const timer = setTimeout(() => {
      setIsLoading(false)
      // Check if user is already logged in (from localStorage)
      const savedUser = localStorage.getItem('user')
      if (savedUser) {
        setUser(JSON.parse(savedUser))
        setIsAuthenticated(true)
      }
    }, 3000) // 3 second splash screen

    return () => clearTimeout(timer)
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    setIsAuthenticated(true)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('user')
  }

  if (isLoading) {
    return <SplashScreen />
  }

  if (!isAuthenticated) {
    return <LoginRegister onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 text-white">
      <Router>
        <div className="flex flex-col h-screen">
          {/* Main Content */}
          <div className="flex-1 overflow-y-auto pb-20">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route 
                  path="/dashboard" 
                  element={
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Dashboard user={user} />
                    </motion.div>
                  } 
                />
                <Route 
                  path="/games" 
                  element={
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Games user={user} />
                    </motion.div>
                  } 
                />
                <Route 
                  path="/earn" 
                  element={
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Earn user={user} />
                    </motion.div>
                  } 
                />
                <Route 
                  path="/profile" 
                  element={
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Profile user={user} onLogout={handleLogout} />
                    </motion.div>
                  } 
                />
              </Routes>
            </AnimatePresence>
          </div>

          {/* Bottom Navigation */}
          <BottomNavigation />
        </div>
      </Router>
    </div>
  )
}

export default App
