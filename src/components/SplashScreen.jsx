import { motion } from 'framer-motion'
import { Coins } from 'lucide-react'

const SplashScreen = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex items-center justify-center relative overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-cyan-400 rounded-full opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Main logo container */}
      <div className="relative z-10 text-center">
        {/* 3D Coin Icon with neon glow */}
        <motion.div
          className="relative mb-8"
          initial={{ scale: 0, rotateY: 0 }}
          animate={{ scale: 1, rotateY: 360 }}
          transition={{ 
            scale: { duration: 1, ease: "easeOut" },
            rotateY: { duration: 2, ease: "easeInOut", repeat: Infinity }
          }}
        >
          <div className="relative">
            {/* Outer glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full blur-xl opacity-50 scale-150" />
            
            {/* Main coin container */}
            <div className="relative bg-gradient-to-br from-yellow-400 via-yellow-500 to-orange-500 w-32 h-32 rounded-full flex items-center justify-center border-4 border-yellow-300/50 shadow-2xl">
              {/* Inner glow */}
              <div className="absolute inset-2 bg-gradient-to-br from-yellow-300/30 to-transparent rounded-full" />
              
              {/* Coin icon */}
              <Coins 
                size={48} 
                className="text-yellow-100 drop-shadow-lg relative z-10" 
              />
              
              {/* Neon border effect */}
              <div className="absolute inset-0 rounded-full border-2 border-cyan-400/50 animate-pulse" />
            </div>
          </div>
        </motion.div>

        {/* App title with neon text effect */}
        <motion.h1
          className="text-6xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
          style={{
            textShadow: '0 0 30px rgba(6, 182, 212, 0.5)',
            filter: 'drop-shadow(0 0 10px rgba(6, 182, 212, 0.3))'
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          BAYCOIN
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-xl text-gray-300 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
        >
          Earn • Play • Redeem
        </motion.p>

        {/* Loading animation */}
        <motion.div
          className="flex justify-center space-x-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.5 }}
        >
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="w-3 h-3 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </motion.div>

        {/* Loading text */}
        <motion.p
          className="text-sm text-gray-400 mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 0.5 }}
        >
          Loading your earning experience...
        </motion.p>
      </div>

      {/* Corner decorative elements */}
      <div className="absolute top-10 left-10 w-20 h-20 border-2 border-cyan-400/30 rounded-full animate-spin-slow" />
      <div className="absolute bottom-10 right-10 w-16 h-16 border-2 border-purple-400/30 rounded-full animate-pulse" />
    </div>
  )
}

export default SplashScreen
