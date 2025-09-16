import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, MousePointer, Users, Gift, Clock, CheckCircle, Copy, Share2, Coins } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Earn = ({ user }) => {
  const [activeEarning, setActiveEarning] = useState(null)
  const [earnedCoins, setEarnedCoins] = useState(0)
  const [showReward, setShowReward] = useState(false)
  const [videoProgress, setVideoProgress] = useState(0)
  const [taskProgress, setTaskProgress] = useState({})
  const [copied, setCopied] = useState(false)
  
  const { userData, updateBalance, trackActivity } = useAuth()
  const [referralLink, setReferralLink] = useState(`https://baycoin.app/ref/${userData?.referralCode || '123456'}`)

  const earnMethods = [
    {
      id: 1,
      title: 'Watch Rewarded Videos',
      description: 'Watch short video ads and earn Baycoins',
      reward: '10-50 Baycoins per video',
      icon: Play,
      color: 'from-red-500 to-pink-500',
      available: 5,
      type: 'video'
    },
    {
      id: 2,
      title: 'Complete PTC Tasks',
      description: 'Visit websites and complete simple tasks',
      reward: '5-25 Baycoins per task',
      icon: MousePointer,
      color: 'from-blue-500 to-cyan-500',
      available: 12,
      type: 'ptc'
    },
    {
      id: 3,
      title: 'Refer Friends',
      description: 'Invite friends and earn from their activities',
      reward: '20% of friend earnings',
      icon: Users,
      color: 'from-green-500 to-emerald-500',
      available: '∞',
      type: 'referral'
    },
    {
      id: 4,
      title: 'Daily Bonus',
      description: 'Claim your daily login bonus',
      reward: '50-200 Baycoins',
      icon: Gift,
      color: 'from-purple-500 to-violet-500',
      available: 1,
      type: 'bonus'
    }
  ]

  const ptcTasks = [
    { id: 1, title: 'Visit TechNews Website', reward: 15, duration: 30, completed: false },
    { id: 2, title: 'Check out Gaming Blog', reward: 20, duration: 45, completed: false },
    { id: 3, title: 'Browse Shopping Site', reward: 10, duration: 20, completed: false },
    { id: 4, title: 'Read Crypto Article', reward: 25, duration: 60, completed: false },
  ]

  const handleEarnAction = (method) => {
    if (method.type === 'video' || method.type === 'ptc') {
      if (typeof Show_9443909 !== 'undefined') {
        Show_9443909().then(() => {
          // Ad watched, now proceed with earning action
          setActiveEarning(method)
          if (method.type === 'video') {
            startVideoWatch()
          } else if (method.type === 'ptc') {
            // For PTC, we'll just show the tasks list for now, actual task start will trigger another ad if needed
          }
        }).catch(e => {
          console.error("Rewarded interstitial ad failed to show or was closed early:", e);
          alert("Ad could not be loaded. Please try again.");
        });
      } else {
        // SDK not loaded, proceed without ad
        setActiveEarning(method)
        if (method.type === 'video') {
          startVideoWatch()
        }
      }
    } else if (method.type === 'bonus') {
      claimDailyBonus()
    }
  }

  const startVideoWatch = () => {
    setVideoProgress(0)
    const interval = setInterval(() => {
      setVideoProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          completeVideoWatch()
          return 100
        }
        return prev + 2
      })
    }, 100)
  }

  const completeVideoWatch = async () => {
    const reward = Math.floor(Math.random() * 40) + 10 // 10-50 coins
    setEarnedCoins(reward)
    setShowReward(true)
    
    try {
      // Update balance in Firebase
      await updateBalance(reward, 'earn', 'video_watch')
      
      // Track activity
      trackActivity('video_completed', {
        reward: reward,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      console.error('Error updating balance:', error)
    }
    
    if (typeof Show_9443909 !== 'undefined') {
      Show_9443909('pop').then(() => {
        alert('You have seen an ad and earned Baycoins!');
        setTimeout(() => {
          setShowReward(false)
          setActiveEarning(null)
          setVideoProgress(0)
        }, 3000)
      }).catch(e => {
        console.error("Rewarded popup ad failed to show:", e);
        setTimeout(() => {
          setShowReward(false)
          setActiveEarning(null)
          setVideoProgress(0)
        }, 3000)
      })
    } else {
      setTimeout(() => {
        setShowReward(false)
        setActiveEarning(null)
        setVideoProgress(0)
      }, 3000)
    }
  }

  const startPTCTask = (task) => {
    setTaskProgress(prev => ({ ...prev, [task.id]: 0 }))
    
    const interval = setInterval(() => {
      setTaskProgress(prev => {
        const newProgress = (prev[task.id] || 0) + (100 / task.duration)
        if (newProgress >= 100) {
          clearInterval(interval)
          completePTCTask(task)
          return { ...prev, [task.id]: 100 }
        }
        return { ...prev, [task.id]: newProgress }
      })
    }, 1000)
  }

  const completePTCTask = async (task) => {
    setEarnedCoins(task.reward)
    setShowReward(true)
    
    try {
      // Update balance in Firebase
      await updateBalance(task.reward, 'earn', 'ptc_task')
      
      // Track activity
      trackActivity('ptc_task_completed', {
        taskId: task.id,
        taskTitle: task.title,
        reward: task.reward,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      console.error('Error updating balance:', error)
    }
    
    if (typeof Show_9443909 !== 'undefined') {
      Show_9443909('pop').then(() => {
        alert('You have seen an ad and earned Baycoins!');
        setTimeout(() => {
          setShowReward(false)
        }, 2000)
      }).catch(e => {
        console.error("Rewarded popup ad failed to show:", e);
        setTimeout(() => {
          setShowReward(false)
        }, 2000)
      })
    } else {
      setTimeout(() => {
        setShowReward(false)
      }, 2000)
    }
  }

  const claimDailyBonus = async () => {
    const reward = Math.floor(Math.random() * 150) + 50 // 50-200 coins
    setEarnedCoins(reward)
    setShowReward(true)
    
    try {
      // Update balance in Firebase
      await updateBalance(reward, 'earn', 'daily_bonus')
      
      // Track activity
      trackActivity('daily_bonus_claimed', {
        reward: reward,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      console.error('Error updating balance:', error)
    }
    
    setTimeout(() => {
      setShowReward(false)
      setActiveEarning(null)
    }, 3000)
  }

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shareReferralLink = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join Baycoin Earning App',
        text: 'Start earning Baycoins with me!',
        url: referralLink
      })
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Earn Baycoins
        </h1>
        <p className="text-gray-400 mt-2">Multiple ways to boost your earnings</p>
      </motion.div>

      {/* Reward Animation */}
      <AnimatePresence>
        {showReward && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 360, 0]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full p-8 text-center"
            >
              <Coins size={48} className="text-white mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white">+{earnedCoins}</h2>
              <p className="text-white">Baycoins Earned!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video Watch Modal */}
      <AnimatePresence>
        {activeEarning?.type === 'video' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="bg-black/40 backdrop-blur-xl rounded-3xl border border-cyan-500/30 p-8 max-w-md w-full mx-4"
            >
              <div className="text-center">
                <Play className="text-cyan-400 mx-auto mb-4" size={48} />
                <h3 className="text-xl font-bold text-white mb-2">Watching Video</h3>
                <p className="text-gray-400 mb-6">Please wait while the video loads...</p>
                
                <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
                  <motion.div 
                    className="bg-gradient-to-r from-cyan-400 to-purple-500 h-3 rounded-full"
                    style={{ width: `${videoProgress}%` }}
                  />
                </div>
                
                <p className="text-cyan-400 text-sm">{Math.round(videoProgress)}% Complete</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Earning Methods */}
      <div className="space-y-4">
        {earnMethods.map((method, index) => {
          const Icon = method.icon
          return (
            <motion.div
              key={method.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6 overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${method.color} opacity-10 rounded-2xl`} />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className={`bg-gradient-to-r ${method.color} p-3 rounded-xl mr-4`}>
                      <Icon className="text-white" size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">{method.title}</h3>
                      <p className="text-gray-400 text-sm">{method.description}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-cyan-400 font-medium">{method.reward}</p>
                    <p className="text-gray-400 text-sm">{method.available} available</p>
                  </div>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleEarnAction(method)}
                  className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 text-white py-3 rounded-xl font-medium border border-cyan-500/50"
                  style={{
                    boxShadow: '0 0 20px rgba(6, 182, 212, 0.3)'
                  }}
                >
                  Start Earning
                </motion.button>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* PTC Tasks Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6"
      >
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <MousePointer className="text-blue-400 mr-2" size={24} />
          Available PTC Tasks
        </h3>
        
        <div className="space-y-3">
          {ptcTasks.map((task) => (
            <div key={task.id} className="bg-black/30 rounded-xl p-4 flex items-center justify-between">
              <div>
                <h4 className="text-white font-medium">{task.title}</h4>
                <p className="text-gray-400 text-sm">{task.duration}s • {task.reward} Baycoins</p>
                {taskProgress[task.id] > 0 && (
                  <div className="w-32 bg-gray-700 rounded-full h-2 mt-2">
                    <div 
                      className="bg-gradient-to-r from-blue-400 to-cyan-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${taskProgress[task.id] || 0}%` }}
                    />
                  </div>
                )}
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => startPTCTask(task)}
                disabled={taskProgress[task.id] > 0}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50"
              >
                {taskProgress[task.id] >= 100 ? <CheckCircle size={20} /> : 'Start'}
              </motion.button>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Enhanced Referral Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/50 rounded-2xl p-6"
      >
        <div className="flex items-center mb-4">
          <Users className="text-purple-400 mr-2" size={24} />
          <h3 className="text-xl font-semibold text-white">Referral Program</h3>
        </div>
        
        <p className="text-gray-400 text-sm mb-4">
          Share your link and earn 20% of your friends' earnings! No limits on referrals.
        </p>
        
        <div className="bg-black/30 rounded-xl p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white font-medium">Your Stats</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-400">{userData?.referrals || 0}</p>
              <p className="text-gray-400 text-sm">Total Referrals</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-400">0</p>
              <p className="text-gray-400 text-sm">Referral Earnings</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="flex-1 bg-black/30 border border-gray-600/50 rounded-xl px-4 py-2 text-white text-sm"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={copyReferralLink}
              className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white px-4 py-2 rounded-xl font-medium flex items-center"
            >
              {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
              <span className="ml-1">{copied ? 'Copied!' : 'Copy'}</span>
            </motion.button>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={shareReferralLink}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-medium flex items-center justify-center"
          >
            <Share2 className="mr-2" size={20} />
            Share with Friends
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}

export default Earn
