import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Wallet, Users, Settings, LogOut, History, TrendingUp, Download, Eye, EyeOff, Copy, CheckCircle, Calendar, Filter } from 'lucide-react'
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore'
import { useAuth } from '../contexts/AuthContext'
import { db } from '../firebase'
import RedemptionSystem from './RedemptionSystem'

const Profile = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('profile')
  const [showBalance, setShowBalance] = useState(true)
  const [showRedemption, setShowRedemption] = useState(false)
  const [transactions, setTransactions] = useState([])
  const [filterType, setFilterType] = useState('all')
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)
  
  const { currentUser, userData, trackActivity } = useAuth()

  // Fetch transactions from Firebase in real-time
  useEffect(() => {
    if (!currentUser) return

    const transactionsQuery = query(
      collection(db, 'transactions'),
      where('userId', '==', currentUser.uid),
      orderBy('timestamp', 'desc')
    )

    const unsubscribe = onSnapshot(transactionsQuery, (snapshot) => {
      const transactionData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().timestamp?.toDate?.()?.toISOString() || new Date().toISOString()
      }))
      setTransactions(transactionData)
      setLoading(false)
    }, (error) => {
      console.error('Error fetching transactions:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [currentUser])

  // Track profile view
  useEffect(() => {
    trackActivity('profile_view', {
      activeTab: activeTab,
      timestamp: new Date().toISOString()
    })
  }, [activeTab, trackActivity])

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'referrals', label: 'Referrals', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  const filteredTransactions = transactions.filter(tx => 
    filterType === 'all' || tx.type === filterType
  )

  const totalEarned = transactions
    .filter(tx => tx.type === 'earn' && tx.status === 'completed')
    .reduce((sum, tx) => sum + tx.amount, 0)

  const totalRedeemed = Math.abs(transactions
    .filter(tx => tx.type === 'redeem' && tx.status === 'completed')
    .reduce((sum, tx) => sum + tx.amount, 0))

  const copyReferralLink = () => {
    const link = `https://baycoin.app/ref/${userData?.referralCode || '123456'}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    
    // Track activity
    trackActivity('referral_link_copied', {
      referralCode: userData?.referralCode,
      timestamp: new Date().toISOString()
    })
    
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRedemption = (redemptionData) => {
    // Add redemption transaction to history
    const newTransaction = {
      id: transactions.length + 1,
      type: 'redeem',
      method: redemptionData.method.charAt(0).toUpperCase() + redemptionData.method.slice(1),
      amount: -redemptionData.amount,
      date: new Date().toISOString(),
      status: 'pending'
    }
    
    setTransactions(prev => [newTransaction, ...prev])
    setShowRedemption(false)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTransactionIcon = (method) => {
    switch (method) {
      case 'Video Watch': return '📺'
      case 'PTC Task': return '🖱️'
      case 'Game Reward': return '🎮'
      case 'Daily Bonus': return '🎁'
      case 'Referral': return '👥'
      case 'PayPal': return '💳'
      case 'Bitcoin': return '₿'
      case 'Bank': return '🏦'
      default: return '💰'
    }
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Profile Header */}
            <div className="text-center">
              <motion.div 
                className="w-24 h-24 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center relative overflow-hidden"
                whileHover={{ scale: 1.1 }}
              >
                <User className="text-white" size={32} />
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 animate-pulse rounded-full" />
              </motion.div>
              
              <div className="text-center">
                <h2 className="text-2xl font-bold text-white">{userData?.username || currentUser?.displayName || 'User'}</h2>
                <p className="text-gray-400">{userData?.email || currentUser?.email || 'user@example.com'}</p>
                <div className="flex items-center justify-center mt-2 text-sm text-gray-500">
                  <Calendar size={16} className="mr-1" />
                  Member since {new Date(userData?.createdAt?.toDate?.() || new Date()).toLocaleDateString()}
                </div>
              </div>
            </div>
            
            {/* Enhanced Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <motion.div 
                className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-4 text-center"
                whileHover={{ scale: 1.05 }}
              >
                <div className="flex items-center justify-center mb-2">
                  <TrendingUp className="text-green-400 mr-2" size={20} />
                </div>
                <p className="text-2xl font-bold text-green-400">{totalEarned}</p>
                <p className="text-gray-400 text-sm">Total Earned</p>
              </motion.div>
              
              <motion.div 
                className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-4 text-center"
                whileHover={{ scale: 1.05 }}
              >
                <div className="flex items-center justify-center mb-2">
                  <Users className="text-purple-400 mr-2" size={20} />
                </div>
                <p className="text-2xl font-bold text-purple-400">{userData?.referrals || 0}</p>
                <p className="text-gray-400 text-sm">Referrals</p>
              </motion.div>
            </div>

            {/* Level Progress */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Level Progress</h3>
              <div className="flex items-center justify-between mb-2">
                <span className="text-cyan-400 font-medium">Level {userData?.level || 1}</span>
                <span className="text-gray-400 text-sm">{(userData?.xp || 0) % 100}/100 XP</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3">
                <motion.div 
                  className="bg-gradient-to-r from-cyan-400 to-purple-500 h-3 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((userData?.xp || 0) % 100)}%` }}
                  transition={{ duration: 1 }}
                />
              </div>
              <p className="text-gray-400 text-sm mt-2">
                {100 - (totalEarned % 100)} XP to next level
              </p>
            </div>

            {/* Achievements */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Achievements</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mr-3">
                    🏆
                  </div>
                  <div>
                    <p className="text-white font-medium">First Steps</p>
                    <p className="text-gray-400 text-sm">Joined Baycoin community</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mr-3">
                    💰
                  </div>
                  <div>
                    <p className="text-white font-medium">First Earnings</p>
                    <p className="text-gray-400 text-sm">Earned your first Baycoins</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )
      
      case 'wallet':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Balance Card */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Current Balance</h3>
                <button
                  onClick={() => setShowBalance(!showBalance)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {showBalance ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>
              
              <div className="text-center">
                <motion.p 
                  className="text-4xl font-bold text-cyan-400 mb-2"
                  animate={{ scale: showBalance ? 1 : 0.8 }}
                >
                  {showBalance ? (userData?.balance || 0) : '****'}
                </motion.p>
                <p className="text-gray-400">Baycoins</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="text-center">
                  <p className="text-xl font-bold text-green-400">{totalEarned}</p>
                  <p className="text-gray-400 text-sm">Total Earned</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-red-400">{totalRedeemed}</p>
                  <p className="text-gray-400 text-sm">Total Redeemed</p>
                </div>
              </div>
            </div>
            
            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowRedemption(true)}
                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-xl font-medium flex items-center justify-center"
              >
                <Download className="mr-2" size={20} />
                Redeem Coins
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-xl font-medium flex items-center justify-center"
              >
                <History className="mr-2" size={20} />
                Full History
              </motion.button>
            </div>
            
            {/* Transaction History */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center">
                  <History className="mr-2" size={20} />
                  Recent Transactions
                </h3>
                
                {/* Filter */}
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="bg-black/30 border border-gray-600/50 rounded-lg px-3 py-1 text-white text-sm"
                >
                  <option value="all">All</option>
                  <option value="earn">Earnings</option>
                  <option value="redeem">Redemptions</option>
                </select>
              </div>
              
              <div className="space-y-3 max-h-64 overflow-y-auto">
                <AnimatePresence>
                  {filteredTransactions.slice(0, 5).map((transaction, index) => (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 bg-black/30 rounded-xl"
                    >
                      <div className="flex items-center">
                        <div className="text-2xl mr-3">
                          {getTransactionIcon(transaction.method)}
                        </div>
                        <div>
                          <p className="text-white font-medium">{transaction.method}</p>
                          <p className="text-gray-400 text-sm">{formatDate(transaction.date)}</p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className={`font-bold ${
                          transaction.type === 'earn' ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {transaction.type === 'earn' ? '+' : ''}{transaction.amount}
                        </p>
                        <p className={`text-xs ${
                          transaction.status === 'completed' ? 'text-green-400' : 
                          transaction.status === 'pending' ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          {transaction.status}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              
              {filteredTransactions.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-400">No transactions found</p>
                </div>
              )}
            </div>
          </motion.div>
        )
      
      case 'referrals':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Referral Stats */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Users className="mr-2" size={20} />
                Referral Statistics
              </h3>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-cyan-400">{user?.referrals || 0}</p>
                  <p className="text-gray-400 text-sm">Total Referrals</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-400">0</p>
                  <p className="text-gray-400 text-sm">Active This Month</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-400">0</p>
                  <p className="text-gray-400 text-sm">Referral Earnings</p>
                </div>
              </div>
            </div>
            
            {/* Referral Link */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Your Referral Link</h3>
              <p className="text-gray-400 text-sm mb-4">
                Share this link and earn 20% of your friends' earnings! No limits on referrals.
              </p>
              
              <div className="flex items-center space-x-2 mb-4">
                <input
                  type="text"
                  value={`https://baycoin.app/ref/${user?.id || '123456'}`}
                  readOnly
                  className="flex-1 bg-black/30 border border-gray-600/50 rounded-xl px-4 py-3 text-white text-sm"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={copyReferralLink}
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white px-4 py-3 rounded-xl font-medium flex items-center"
                >
                  {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
                  <span className="ml-1">{copied ? 'Copied!' : 'Copy'}</span>
                </motion.button>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-medium"
              >
                Share with Friends
              </motion.button>
            </div>

            {/* Referral Rewards */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">How Referrals Work</h3>
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center mr-3 mt-1">
                    <span className="text-white text-sm font-bold">1</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">Share Your Link</p>
                    <p className="text-gray-400 text-sm">Send your referral link to friends</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center mr-3 mt-1">
                    <span className="text-white text-sm font-bold">2</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">Friends Join</p>
                    <p className="text-gray-400 text-sm">They sign up using your link</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mr-3 mt-1">
                    <span className="text-white text-sm font-bold">3</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">Earn Together</p>
                    <p className="text-gray-400 text-sm">Get 20% of their earnings forever</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )
      
      case 'settings':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* App Settings */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">App Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Push Notifications</p>
                    <p className="text-gray-400 text-sm">Get notified about new earning opportunities</p>
                  </div>
                  <motion.button 
                    className="w-12 h-6 bg-cyan-500 rounded-full relative"
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.div 
                      className="w-5 h-5 bg-white rounded-full absolute top-0.5"
                      animate={{ x: 24 }}
                    />
                  </motion.button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Sound Effects</p>
                    <p className="text-gray-400 text-sm">Play sounds for actions and rewards</p>
                  </div>
                  <motion.button 
                    className="w-12 h-6 bg-gray-600 rounded-full relative"
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.div 
                      className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5"
                    />
                  </motion.button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Dark Mode</p>
                    <p className="text-gray-400 text-sm">Always enabled for better experience</p>
                  </div>
                  <motion.button 
                    className="w-12 h-6 bg-cyan-500 rounded-full relative"
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.div 
                      className="w-5 h-5 bg-white rounded-full absolute top-0.5"
                      animate={{ x: 24 }}
                    />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Account Actions */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Account</h3>
              <div className="space-y-3">
                <button className="w-full text-left p-3 rounded-xl bg-black/30 hover:bg-black/50 transition-colors text-white">
                  Privacy Policy
                </button>
                <button className="w-full text-left p-3 rounded-xl bg-black/30 hover:bg-black/50 transition-colors text-white">
                  Terms of Service
                </button>
                <button className="w-full text-left p-3 rounded-xl bg-black/30 hover:bg-black/50 transition-colors text-white">
                  Contact Support
                </button>
                <button className="w-full text-left p-3 rounded-xl bg-black/30 hover:bg-black/50 transition-colors text-white">
                  Rate App
                </button>
              </div>
            </div>
            
            {/* Logout */}
            <motion.button
              onClick={onLogout}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-red-500 to-pink-500 text-white py-4 rounded-xl font-medium flex items-center justify-center"
            >
              <LogOut className="mr-2" size={20} />
              Logout
            </motion.button>
          </motion.div>
        )
      
      default:
        return null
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
          Profile
        </h1>
      </motion.div>

      {/* Tab Navigation */}
      <div className="flex bg-black/30 rounded-xl p-1 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-0 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 border border-cyan-500/50'
                  : 'text-gray-400 hover:text-white'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Icon size={16} className="mr-2" />
              <span className="truncate">{tab.label}</span>
            </motion.button>
          )
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderTabContent()}
        </motion.div>
      </AnimatePresence>

      {/* Redemption System Modal */}
      <AnimatePresence>
        {showRedemption && (
          <RedemptionSystem
            user={user}
            onClose={() => setShowRedemption(false)}
            onRedeem={handleRedemption}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default Profile
