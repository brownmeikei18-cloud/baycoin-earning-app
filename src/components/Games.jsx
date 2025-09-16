import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Trophy, Zap, ArrowLeft, RotateCcw, Coins, Star, Target } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Games = ({ user }) => {
  const [activeGame, setActiveGame] = useState(null)
  const [gameState, setGameState] = useState({})
  const [earnedCoins, setEarnedCoins] = useState(0)
  const [showReward, setShowReward] = useState(false)
  
  const { userData, updateBalance, updateGameStats, trackActivity } = useAuth()

  const games = [
    {
      id: 1,
      name: 'Neon Runner',
      description: 'Endless runner with neon graphics',
      reward: '5-20 Baycoins',
      icon: Zap,
      color: 'from-cyan-500 to-blue-500',
      type: 'runner'
    },
    {
      id: 2,
      name: 'Coin Flip',
      description: 'Test your luck with coin flips',
      reward: '10-100 Baycoins',
      icon: Trophy,
      color: 'from-yellow-500 to-orange-500',
      type: 'coinflip'
    },
    {
      id: 3,
      name: 'Puzzle Blast',
      description: 'Match tiles and earn rewards',
      reward: '15-50 Baycoins',
      icon: Play,
      color: 'from-purple-500 to-pink-500',
      type: 'puzzle'
    }
  ]

  const startGame = (game) => {
    if (typeof Show_9443909 !== 'undefined') {
      Show_9443909().then(() => {
        // Ad watched, now start the game
        setActiveGame(game)
        if (game.type === 'coinflip') {
          setGameState({ 
            balance: 50, 
            bet: 10, 
            isFlipping: false, 
            result: null,
            streak: 0
          })
        } else if (game.type === 'runner') {
          setGameState({ 
            score: 0, 
            isRunning: false, 
            obstacles: [],
            playerY: 50,
            gameSpeed: 1
          })
        } else if (game.type === 'puzzle') {
          setGameState({
            grid: generatePuzzleGrid(),
            score: 0,
            moves: 0,
            timeLeft: 60
          })
        }
      }).catch(e => {
        console.error("Rewarded interstitial ad failed to show or was closed early:", e);
        // Optionally, inform the user or prevent game start
        alert("Ad could not be loaded. Please try again.");
      });
    } else {
      // SDK not loaded, proceed without ad
      setActiveGame(game)
      if (game.type === 'coinflip') {
        setGameState({ 
          balance: 50, 
          bet: 10, 
          isFlipping: false, 
          result: null,
          streak: 0
        })
      } else if (game.type === 'runner') {
        setGameState({ 
          score: 0, 
          isRunning: false, 
          obstacles: [],
          playerY: 50,
          gameSpeed: 1
        })
      } else if (game.type === 'puzzle') {
        setGameState({
          grid: generatePuzzleGrid(),
          score: 0,
          moves: 0,
          timeLeft: 60
        })
      }
    }
  }

  const generatePuzzleGrid = () => {
    const colors = ['red', 'blue', 'green', 'yellow', 'purple']
    const grid = []
    for (let i = 0; i < 6; i++) {
      const row = []
      for (let j = 0; j < 6; j++) {
        row.push(colors[Math.floor(Math.random() * colors.length)])
      }
      grid.push(row)
    }
    return grid
  }

  const flipCoin = async (choice) => {
    if (gameState.isFlipping) return
    
    setGameState(prev => ({ ...prev, isFlipping: true }))
    
    setTimeout(async () => {
      const result = Math.random() > 0.5 ? 'heads' : 'tails'
      const won = result === choice
      const reward = won ? gameState.bet * 2 : 0
      const newBalance = gameState.balance - gameState.bet + reward
      const newStreak = won ? gameState.streak + 1 : 0
      
      setGameState(prev => ({
        ...prev,
        isFlipping: false,
        result,
        balance: newBalance,
        streak: newStreak
      }))
      
      try {
        // Update game stats in Firebase
        const currentStats = userData?.gameStats || {}
        const updatedStats = {
          coinFlipWins: won ? (currentStats.coinFlipWins || 0) + 1 : currentStats.coinFlipWins || 0,
          coinFlipLosses: !won ? (currentStats.coinFlipLosses || 0) + 1 : currentStats.coinFlipLosses || 0
        }
        
        await updateGameStats('coinflip', updatedStats)
        
        // Track activity
        trackActivity('game_coinflip_played', {
          choice: choice,
          result: result,
          won: won,
          bet: gameState.bet,
          reward: reward,
          timestamp: new Date().toISOString()
        })
        
        if (won) {
          // Update balance in Firebase
          await updateBalance(reward, 'earn', 'game_coinflip')
          setEarnedCoins(reward)
          setShowReward(true)
          setTimeout(() => setShowReward(false), 2000)
        }
      } catch (error) {
        console.error('Error updating game stats:', error)
      }
    }, 2000)
  }

  const startRunner = () => {
    setGameState(prev => ({ ...prev, isRunning: true, score: 0 }))
    
    const gameInterval = setInterval(async () => {
      setGameState(prev => {
        if (!prev.isRunning) {
          clearInterval(gameInterval)
          return prev
        }
        
        const newScore = prev.score + 1
        const reward = Math.floor(newScore / 100) * 5 // 5 coins per 100 points
        
        if (newScore % 100 === 0 && reward > 0) {
          // Update balance in Firebase
          updateBalance(reward, 'earn', 'game_runner').catch(console.error)
          
          setEarnedCoins(reward)
          setShowReward(true)
          setTimeout(() => setShowReward(false), 1500)
        }
        
        return { ...prev, score: newScore }
      })
    }, 100)
    
    // Auto-stop after 30 seconds and update high score
    setTimeout(async () => {
      setGameState(prev => {
        const finalScore = prev.score
        
        // Update high score in Firebase
        const currentStats = userData?.gameStats || {}
        if (finalScore > (currentStats.runnerHighScore || 0)) {
          updateGameStats('runner', {
            runnerHighScore: finalScore
          }).catch(console.error)
        }
        
        // Track activity
        trackActivity('game_runner_completed', {
          score: finalScore,
          duration: 30,
          timestamp: new Date().toISOString()
        })
        
        return { ...prev, isRunning: false }
      })
    }, 30000)
  }

  const playPuzzleMove = (row, col) => {
    setGameState(prev => {
      const newGrid = [...prev.grid]
      const newMoves = prev.moves + 1
      const newScore = prev.score + 10
      
      // Simple match logic - remove clicked tile and adjacent same-colored tiles
      const color = newGrid[row][col]
      const toRemove = []
      
      // Check adjacent tiles
      const directions = [[-1,0], [1,0], [0,-1], [0,1]]
      const queue = [[row, col]]
      const visited = new Set()
      
      while (queue.length > 0) {
        const [r, c] = queue.shift()
        const key = `${r},${c}`
        
        if (visited.has(key) || r < 0 || r >= 6 || c < 0 || c >= 6) continue
        if (newGrid[r][c] !== color) continue
        
        visited.add(key)
        toRemove.push([r, c])
        
        directions.forEach(([dr, dc]) => {
          queue.push([r + dr, c + dc])
        })
      }
      
      // Remove matched tiles if more than 2
      if (toRemove.length >= 3) {
        toRemove.forEach(([r, c]) => {
          newGrid[r][c] = null
        })
        
        // Drop tiles down
        for (let c = 0; c < 6; c++) {
          const column = []
          for (let r = 5; r >= 0; r--) {
            if (newGrid[r][c] !== null) {
              column.push(newGrid[r][c])
            }
          }
          
          for (let r = 5; r >= 0; r--) {
            newGrid[r][c] = column[5 - r] || null
          }
        }
        
        const reward = toRemove.length * 5
        
        // Update balance in Firebase
        updateBalance(reward, 'earn', 'game_puzzle').catch(console.error)
        
        // Track activity
        trackActivity('game_puzzle_match', {
          tilesMatched: toRemove.length,
          reward: reward,
          timestamp: new Date().toISOString()
        })
        
        setEarnedCoins(reward)
        setShowReward(true)
        setTimeout(() => setShowReward(false), 1500)
      }
      
      return {
        ...prev,
        grid: newGrid,
        moves: newMoves,
        score: newScore
      }
    })
  }

  const closeGame = () => {
    // Track game exit
    trackActivity('game_exited', {
      gameType: activeGame?.type,
      gameName: activeGame?.name,
      timestamp: new Date().toISOString()
    })
    
    if (typeof Show_9443909 !== 'undefined') {
      Show_9443909('pop').then(() => {
        // user watch ad till the end or close it in interstitial format
        // your code to reward user for rewarded format
        alert('You have seen an ad!');
        setActiveGame(null)
        setGameState({})
      }).catch(e => {
        // user get error during playing ad
        // do nothing or whatever you want
        console.error("Rewarded popup ad failed to show:", e);
        setActiveGame(null)
        setGameState({})
      })
    } else {
      setActiveGame(null)
      setGameState({})
    }
  }

  if (activeGame) {
    return (
      <div className="p-6 space-y-6">
        {/* Game Header */}
        <div className="flex items-center justify-between">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={closeGame}
            className="bg-black/20 backdrop-blur-xl border border-cyan-500/30 rounded-xl p-3"
          >
            <ArrowLeft className="text-white" size={24} />
          </motion.button>
          
          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {activeGame.name}
          </h1>
          
          <div className="w-12" /> {/* Spacer */}
        </div>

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
                transition={{ duration: 1.5 }}
                className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full p-6 text-center"
              >
                <Coins size={32} className="text-white mx-auto mb-2" />
                <h2 className="text-xl font-bold text-white">+{earnedCoins}</h2>
                <p className="text-white text-sm">Baycoins!</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Game Content */}
        {activeGame.type === 'coinflip' && (
          <div className="space-y-6">
            {/* Game Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-cyan-500/30 p-4 text-center">
                <p className="text-cyan-400 text-2xl font-bold">{gameState.balance}</p>
                <p className="text-gray-400 text-sm">Balance</p>
              </div>
              <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-cyan-500/30 p-4 text-center">
                <p className="text-yellow-400 text-2xl font-bold">{gameState.bet}</p>
                <p className="text-gray-400 text-sm">Bet</p>
              </div>
              <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-cyan-500/30 p-4 text-center">
                <p className="text-green-400 text-2xl font-bold">{gameState.streak}</p>
                <p className="text-gray-400 text-sm">Streak</p>
              </div>
            </div>

            {/* Coin */}
            <div className="flex justify-center">
              <motion.div
                animate={gameState.isFlipping ? { rotateY: 1440 } : {}}
                transition={{ duration: 2 }}
                className="w-32 h-32 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center border-4 border-yellow-300/50 shadow-2xl"
              >
                <Coins size={48} className="text-white" />
              </motion.div>
            </div>

            {/* Result */}
            {gameState.result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <p className="text-2xl font-bold text-white">
                  {gameState.result.toUpperCase()}
                </p>
              </motion.div>
            )}

            {/* Bet Controls */}
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setGameState(prev => ({ ...prev, bet: Math.max(5, prev.bet - 5) }))}
                className="bg-red-500 text-white px-4 py-2 rounded-xl"
              >
                -5
              </button>
              <button
                onClick={() => setGameState(prev => ({ ...prev, bet: Math.min(prev.balance, prev.bet + 5) }))}
                className="bg-green-500 text-white px-4 py-2 rounded-xl"
              >
                +5
              </button>
            </div>

            {/* Flip Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => flipCoin('heads')}
                disabled={gameState.isFlipping || gameState.balance < gameState.bet}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-xl font-bold text-lg disabled:opacity-50"
              >
                HEADS
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => flipCoin('tails')}
                disabled={gameState.isFlipping || gameState.balance < gameState.bet}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-bold text-lg disabled:opacity-50"
              >
                TAILS
              </motion.button>
            </div>
          </div>
        )}

        {activeGame.type === 'runner' && (
          <div className="space-y-6">
            {/* Score */}
            <div className="text-center">
              <p className="text-4xl font-bold text-cyan-400">{gameState.score}</p>
              <p className="text-gray-400">Score</p>
            </div>

            {/* Game Area */}
            <div className="bg-black/40 rounded-2xl h-64 relative overflow-hidden border border-cyan-500/30">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10" />
              
              {/* Player */}
              <motion.div
                animate={gameState.isRunning ? { x: [0, 20, 0] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="absolute left-8 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
              />
              
              {/* Track lines */}
              {gameState.isRunning && (
                <>
                  {[...Array(10)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ x: '100%' }}
                      animate={{ x: '-100%' }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                      className="absolute top-1/2 w-8 h-1 bg-cyan-400/50"
                    />
                  ))}
                </>
              )}
            </div>

            {/* Controls */}
            <div className="text-center">
              {!gameState.isRunning ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startRunner}
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white px-8 py-4 rounded-xl font-bold text-lg"
                >
                  START RUNNING
                </motion.button>
              ) : (
                <p className="text-gray-400">Keep running to earn more coins!</p>
              )}
            </div>
          </div>
        )}

        {activeGame.type === 'puzzle' && (
          <div className="space-y-6">
            {/* Game Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-cyan-500/30 p-4 text-center">
                <p className="text-purple-400 text-2xl font-bold">{gameState.score}</p>
                <p className="text-gray-400 text-sm">Score</p>
              </div>
              <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-cyan-500/30 p-4 text-center">
                <p className="text-cyan-400 text-2xl font-bold">{gameState.moves}</p>
                <p className="text-gray-400 text-sm">Moves</p>
              </div>
              <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-cyan-500/30 p-4 text-center">
                <p className="text-yellow-400 text-2xl font-bold">{gameState.timeLeft}</p>
                <p className="text-gray-400 text-sm">Time</p>
              </div>
            </div>

            {/* Puzzle Grid */}
            <div className="grid grid-cols-6 gap-1 bg-black/40 p-4 rounded-2xl border border-cyan-500/30">
              {gameState.grid?.map((row, rowIndex) =>
                row.map((color, colIndex) => (
                  <motion.button
                    key={`${rowIndex}-${colIndex}`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => playPuzzleMove(rowIndex, colIndex)}
                    className={`aspect-square rounded-lg ${
                      color === 'red' ? 'bg-red-500' :
                      color === 'blue' ? 'bg-blue-500' :
                      color === 'green' ? 'bg-green-500' :
                      color === 'yellow' ? 'bg-yellow-500' :
                      color === 'purple' ? 'bg-purple-500' :
                      'bg-gray-800'
                    } ${color ? 'shadow-lg' : ''}`}
                  />
                ))
              )}
            </div>

            {/* Instructions */}
            <div className="text-center">
              <p className="text-gray-400 text-sm">
                Match 3 or more adjacent tiles of the same color to earn coins!
              </p>
            </div>
          </div>
        )}
      </div>
    )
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
          Games
        </h1>
        <p className="text-gray-400 mt-2">Play fun games and earn Baycoins!</p>
      </motion.div>

      {/* Games Grid */}
      <div className="space-y-4">
        {games.map((game, index) => {
          const Icon = game.icon
          return (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative bg-black/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6 overflow-hidden group"
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${game.color} opacity-10 group-hover:opacity-20 transition-opacity duration-300 rounded-2xl`} />
              
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`bg-gradient-to-r ${game.color} p-3 rounded-xl mr-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-lg">{game.name}</h3>
                    <p className="text-gray-400 text-sm">{game.description}</p>
                    <p className="text-cyan-400 text-xs mt-1">Reward: {game.reward}</p>
                  </div>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => startGame(game)}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-medium flex items-center"
                >
                  <Play className="mr-2" size={16} />
                  Play Now
                </motion.button>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default Games

