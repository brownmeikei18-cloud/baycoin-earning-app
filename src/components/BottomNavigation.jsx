import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Gamepad2, Coins, User } from 'lucide-react'

const BottomNavigation = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/games', icon: Gamepad2, label: 'Games' },
    { path: '/earn', icon: Coins, label: 'Earn' },
    { path: '/profile', icon: User, label: 'Profile' },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {/* Neon Glass Background */}
      <div className="relative bg-black/20 backdrop-blur-xl border-t border-cyan-500/30">
        {/* Neon glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10" />
        
        {/* Navigation Items */}
        <div className="relative flex items-center justify-around px-4 py-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path
            const Icon = item.icon

            return (
              <motion.button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`relative flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'text-cyan-400' 
                    : 'text-gray-400 hover:text-white'
                }`}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.05 }}
              >
                {/* Active indicator with neon glow */}
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl border border-cyan-500/50"
                    style={{
                      boxShadow: '0 0 20px rgba(6, 182, 212, 0.3), inset 0 0 20px rgba(6, 182, 212, 0.1)'
                    }}
                    initial={false}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                
                {/* Icon with glow effect */}
                <div className="relative z-10">
                  <Icon 
                    size={24} 
                    className={`transition-all duration-300 ${
                      isActive 
                        ? 'drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]' 
                        : ''
                    }`}
                  />
                </div>
                
                {/* Label */}
                <span className={`text-xs mt-1 font-medium transition-all duration-300 ${
                  isActive 
                    ? 'text-cyan-400 drop-shadow-[0_0_4px_rgba(6,182,212,0.8)]' 
                    : 'text-gray-400'
                }`}>
                  {item.label}
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default BottomNavigation
