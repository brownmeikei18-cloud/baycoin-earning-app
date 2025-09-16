import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Coins, TrendingUp, Users, Play, Video, MousePointer, Gift, Zap, Trophy, Star } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Dashboard = ({ user }) => {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [notifications, setNotifications] = useState([
    { id: 1, text: "New video available! Earn 25 Baycoins", type: "video" },
    { id: 2, text: "Daily bonus ready to claim!", type: "bonus" }
  ])
  
  const { userData, trackActivity } = useAuth()

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    // Track dashboard view
    trackActivity('dashboard_view', {
      timestamp: new Date().toISOString()
    })

    // In-App Interstitial Ad
    if (typeof Show_9443909 !== 'undefined') {
      Show_9443909({
        Type: 'inApp',
        inAppSettings: {
          frequency: 2,
          capping: 0.1,
          interval: 30,
          timeout: 5,
          everyPage: false
        }
      });
    }
  }, [trackActivity]);

  const stats = [
    { label: 'Total Earned', value: userData?.totalEarned || 0, icon: TrendingUp, color: 'from-green-400 to-emerald-500' },
    { label: 'Referrals', value: userData?.referrals || 0, icon: Users, color: 'from-blue-400 to-cyan-500' },
    { label: 'Daily Streak', value: userData?.dailyStreak || 0, icon: Star, color: 'from-yellow-400 to-orange-500' },
    { label: 'Level', value: userData?.level || 1, icon: Trophy, color: 'from-purple-400 to-pink-500' }
  ]

  const quickActions = [
    { 
      title: 'Watch Videos', 
      description: 'Earn 10-50 Baycoins per video', 
      icon: Video, 
      color: 'from-red-500 to-pink-500',
      available: 5,
      action: 'watch'
    },
    { 
      title: 'Complete Tasks', 
      description: 'Simple tasks for instant rewards', 
      icon: MousePointer, 
      color: 'from-blue-500 to-cyan-500',
      available: 12,
      action: 'tasks'
    },
    { 
      title: 'Play Games', 
      description: 'Fun games with Baycoin rewards', 
      icon: Play, 
      color: 'from-purple-500 to-violet-500',
      available: 3,
      action: 'games'
    },
    { 
      title: 'Daily Bonus', 
      description: 'Claim your daily reward', 
      icon: Gift, 
      color: 'from-yellow-500 to-orange-500',
      available: 1,
      action: 'bonus'
    }
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header with time */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Welcome back, {user?.username}!
        </h1>
        <p className="text-gray-400 mt-2">Ready to earn some Baycoins?</p>
        <p className="text-sm text-gray-500 mt-1">
          {currentTime.toLocaleTimeString()} • {currentTime.toLocaleDateString()}
        </p>
      </motion.div>

      {/* Notifications */}
      <AnimatePresence>
        {notifications.map((notification, index) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ delay: index * 0.1 }}
            className="bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/50 rounded-xl p-3 flex items-center justify-between"
          >
            <div className="flex items-center">
              <div className="w-2 h-2 bg-cyan-400 rounded-full mr-3 animate-pulse" />
              <span className="text-white text-sm">{notification.text}</span>
            </div>
            <button 
              onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ×
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Enhanced Balance Card with 3D effect */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
        className="relative bg-black/20 backdrop-blur-xl rounded-3xl border border-cyan-500/30 p-8 overflow-hidden"
      >
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl" />
        
        {/* Floating particles */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400 rounded-full opacity-30"
            style={{
              left: `${20 + i * 10}%`,
              top: `${20 + (i % 3) * 20}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 2 + Math.random(),
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
        
        <div className="relative z-10 text-center">
          <motion.div 
            className="flex items-center justify-center mb-4"
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          >
            <div className="relative">
              <Coins className="text-yellow-400 mr-2" size={40} />
              <div className="absolute inset-0 bg-yellow-400 rounded-full blur-lg opacity-30" />
            </div>
            <motion.span 
              className="text-5xl font-bold text-white"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {userData?.balance || 0}
            </motion.span>
          </motion.div>
          <p className="text-gray-400 text-lg">Your Baycoin Balance</p>
          
          {/* Progress bar to next level */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Level {userData?.level || 1}</span>
              <span>{(userData?.xp || 0) % 100}/100 XP to next level</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <motion.div 
                className="bg-gradient-to-r from-cyan-400 to-purple-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${((userData?.xp || 0) % 100)}%` }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, rotateY: 5 }}
              className="relative bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-4 overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} opacity-10 rounded-2xl`} />
              
              <div className="relative z-10 flex items-center">
                <div className={`bg-gradient-to-r ${stat.color} p-2 rounded-xl mr-3`}>
                  <Icon className="text-white" size={20} />
                </div>
                <div>
                  <motion.p 
                    className="text-2xl font-bold text-white"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: index * 0.5 }}
                  >
                    {stat.value}
                  </motion.p>
                  <p className="text-gray-400 text-xs">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Enhanced Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="space-y-4"
      >
        <h2 className="text-xl font-semibold text-white flex items-center">
          <Zap className="text-yellow-400 mr-2" size={24} />
          Quick Actions
        </h2>
        
        <div className="grid grid-cols-1 gap-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            return (
              <motion.button
                key={action.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                whileHover={{ scale: 1.02, x: 5 }}
                whileTap={{ scale: 0.98 }}
                className="relative bg-black/20 backdrop-blur-xl border border-cyan-500/30 rounded-xl p-4 text-left overflow-hidden group"
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${action.color} opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-xl`} />
                
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`bg-gradient-to-r ${action.color} p-3 rounded-xl mr-4 group-hover:scale-110 transition-transform`}>
                      <Icon className="text-white" size={24} />
                    </div>
                    <div>
                      <p className="text-white font-medium">{action.title}</p>
                      <p className="text-gray-400 text-sm">{action.description}</p>
                      <p className="text-cyan-400 text-xs mt-1">{action.available} available</p>
                    </div>
                  </div>
                  
                  <motion.div
                    className="text-cyan-400"
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    →
                  </motion.div>
                </div>
              </motion.button>
            )
          })}
        </div>
      </motion.div>

      {/* Achievement Badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, type: "spring", bounce: 0.5 }}
        className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 rounded-2xl p-4 text-center"
      >
        <Trophy className="text-yellow-400 mx-auto mb-2" size={32} />
        <h3 className="text-white font-semibold">Achievement Unlocked!</h3>
        <p className="text-gray-400 text-sm">Welcome to Baycoin - Your earning journey begins!</p>
      </motion.div>
    </div>
  )
}

export default Dashboard
