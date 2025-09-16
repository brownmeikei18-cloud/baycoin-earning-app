import { createContext, useContext, useEffect, useState } from 'react'
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth'
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db, analytics } from '../firebase'
import { logEvent } from 'firebase/analytics'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState(null)

  // Sign up function
  const signup = async (email, password, username) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const user = userCredential.user

      // Update user profile with username
      await updateProfile(user, {
        displayName: username
      })

      // Create user document in Firestore
      const userDoc = {
        uid: user.uid,
        email: user.email,
        username: username,
        balance: 0,
        totalEarned: 0,
        totalRedeemed: 0,
        referrals: 0,
        level: 1,
        xp: 0,
        dailyStreak: 0,
        lastLogin: serverTimestamp(),
        createdAt: serverTimestamp(),
        isActive: true,
        gameStats: {
          coinFlipWins: 0,
          coinFlipLosses: 0,
          runnerHighScore: 0,
          puzzleHighScore: 0
        },
        achievements: [],
        referralCode: user.uid.substring(0, 8).toUpperCase()
      }

      await setDoc(doc(db, 'users', user.uid), userDoc)
      
      // Log analytics event
      logEvent(analytics, 'sign_up', {
        method: 'email'
      })

      return userCredential
    } catch (error) {
      console.error('Signup error:', error)
      throw error
    }
  }

  // Sign in function
  const signin = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      
      // Update last login
      await updateDoc(doc(db, 'users', userCredential.user.uid), {
        lastLogin: serverTimestamp()
      })

      // Log analytics event
      logEvent(analytics, 'login', {
        method: 'email'
      })

      return userCredential
    } catch (error) {
      console.error('Signin error:', error)
      throw error
    }
  }

  // Sign out function
  const logout = async () => {
    try {
      await signOut(auth)
      setUserData(null)
      
      // Log analytics event
      logEvent(analytics, 'logout')
    } catch (error) {
      console.error('Logout error:', error)
      throw error
    }
  }

  // Update user balance
  const updateBalance = async (amount, type = 'earn', method = 'unknown') => {
    if (!currentUser) return

    try {
      const userRef = doc(db, 'users', currentUser.uid)
      const userSnap = await getDoc(userRef)
      
      if (userSnap.exists()) {
        const currentData = userSnap.data()
        const newBalance = currentData.balance + amount
        const newTotalEarned = type === 'earn' ? currentData.totalEarned + amount : currentData.totalEarned
        const newTotalRedeemed = type === 'redeem' ? currentData.totalRedeemed + Math.abs(amount) : currentData.totalRedeemed
        
        // Calculate new level and XP
        const newXP = type === 'earn' ? currentData.xp + amount : currentData.xp
        const newLevel = Math.floor(newXP / 100) + 1

        await updateDoc(userRef, {
          balance: newBalance,
          totalEarned: newTotalEarned,
          totalRedeemed: newTotalRedeemed,
          xp: newXP,
          level: newLevel
        })

        // Add transaction record
        const transactionDoc = {
          userId: currentUser.uid,
          type: type,
          method: method,
          amount: amount,
          balanceAfter: newBalance,
          timestamp: serverTimestamp(),
          status: 'completed'
        }

        await setDoc(doc(db, 'transactions', `${currentUser.uid}_${Date.now()}`), transactionDoc)

        // Update local user data
        setUserData(prev => ({
          ...prev,
          balance: newBalance,
          totalEarned: newTotalEarned,
          totalRedeemed: newTotalRedeemed,
          xp: newXP,
          level: newLevel
        }))

        // Log analytics event
        logEvent(analytics, 'earn_virtual_currency', {
          virtual_currency_name: 'Baycoins',
          value: amount,
          method: method
        })
      }
    } catch (error) {
      console.error('Update balance error:', error)
      throw error
    }
  }

  // Update game stats
  const updateGameStats = async (gameType, stats) => {
    if (!currentUser) return

    try {
      const userRef = doc(db, 'users', currentUser.uid)
      const userSnap = await getDoc(userRef)
      
      if (userSnap.exists()) {
        const currentData = userSnap.data()
        const updatedGameStats = {
          ...currentData.gameStats,
          ...stats
        }

        await updateDoc(userRef, {
          gameStats: updatedGameStats
        })

        setUserData(prev => ({
          ...prev,
          gameStats: updatedGameStats
        }))

        // Log analytics event
        logEvent(analytics, 'level_end', {
          level_name: gameType,
          success: stats.success || false
        })
      }
    } catch (error) {
      console.error('Update game stats error:', error)
      throw error
    }
  }

  // Fetch user data from Firestore
  const fetchUserData = async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid))
      if (userDoc.exists()) {
        const data = userDoc.data()
        setUserData(data)
        return data
      }
    } catch (error) {
      console.error('Fetch user data error:', error)
    }
  }

  // Track user activity
  const trackActivity = async (activity, data = {}) => {
    if (!currentUser) return

    try {
      // Log to analytics
      logEvent(analytics, activity, {
        user_id: currentUser.uid,
        ...data
      })

      // Store activity in Firestore for admin tracking
      const activityDoc = {
        userId: currentUser.uid,
        activity: activity,
        data: data,
        timestamp: serverTimestamp(),
        userAgent: navigator.userAgent,
        ip: 'client-side' // Would need backend for real IP
      }

      await setDoc(doc(db, 'activities', `${currentUser.uid}_${Date.now()}`), activityDoc)
    } catch (error) {
      console.error('Track activity error:', error)
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      if (user) {
        await fetchUserData(user.uid)
        // Track login activity
        trackActivity('user_login')
      } else {
        setUserData(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const value = {
    currentUser,
    userData,
    signup,
    signin,
    logout,
    updateBalance,
    updateGameStats,
    trackActivity,
    fetchUserData
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
