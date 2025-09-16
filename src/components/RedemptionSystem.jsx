import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, 
  CreditCard, 
  Bitcoin, 
  Building2, 
  CheckCircle, 
  AlertCircle, 
  Info,
  Coins,
  Clock,
  Shield
} from 'lucide-react'

const RedemptionSystem = ({ user, onClose, onRedeem }) => {
  const [selectedMethod, setSelectedMethod] = useState(null)
  const [formData, setFormData] = useState({})
  const [isProcessing, setIsProcessing] = useState(false)
  const [redemptionComplete, setRedemptionComplete] = useState(false)
  const [errors, setErrors] = useState({})

  const redemptionMethods = [
    {
      id: 'paypal',
      name: 'PayPal',
      icon: CreditCard,
      color: 'from-blue-500 to-blue-600',
      minAmount: 50,
      processingTime: '1-3 business days',
      fee: '2%',
      description: 'Fast and secure payment to your PayPal account'
    },
    {
      id: 'bitcoin',
      name: 'Bitcoin',
      icon: Bitcoin,
      color: 'from-orange-500 to-yellow-500',
      minAmount: 100,
      processingTime: '24-48 hours',
      fee: '1%',
      description: 'Cryptocurrency payment to your Bitcoin wallet'
    },
    {
      id: 'bank',
      name: 'Bank Transfer',
      icon: Building2,
      color: 'from-green-500 to-emerald-500',
      minAmount: 200,
      processingTime: '3-5 business days',
      fee: '3%',
      description: 'Direct transfer to your bank account'
    }
  ]

  const handleMethodSelect = (method) => {
    setSelectedMethod(method)
    setFormData({})
    setErrors({})
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.amount || formData.amount < selectedMethod.minAmount) {
      newErrors.amount = `Minimum amount is ${selectedMethod.minAmount} Baycoins`
    }
    
    if (formData.amount > (user?.balance || 0)) {
      newErrors.amount = 'Insufficient balance'
    }

    switch (selectedMethod.id) {
      case 'paypal':
        if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
          newErrors.email = 'Valid PayPal email is required'
        }
        break
      
      case 'bitcoin':
        if (!formData.address || formData.address.length < 26) {
          newErrors.address = 'Valid Bitcoin address is required'
        }
        break
      
      case 'bank':
        if (!formData.accountNumber || formData.accountNumber.length < 8) {
          newErrors.accountNumber = 'Valid account number is required'
        }
        if (!formData.routingNumber || formData.routingNumber.length < 9) {
          newErrors.routingNumber = 'Valid routing number is required'
        }
        if (!formData.accountName || formData.accountName.length < 2) {
          newErrors.accountName = 'Account holder name is required'
        }
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsProcessing(true)
    
    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false)
      setRedemptionComplete(true)
      
      // Call parent redemption handler
      if (onRedeem) {
        onRedeem({
          method: selectedMethod.id,
          amount: formData.amount,
          details: formData
        })
      }
      
      // Auto close after 3 seconds
      setTimeout(() => {
        onClose()
      }, 3000)
    }, 3000)
  }

  const calculateFee = (amount) => {
    const feePercent = parseFloat(selectedMethod.fee.replace('%', ''))
    return Math.round(amount * (feePercent / 100))
  }

  const calculateTotal = (amount) => {
    return amount - calculateFee(amount)
  }

  if (redemptionComplete) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-black/40 backdrop-blur-xl rounded-3xl border border-cyan-500/30 p-8 max-w-md w-full mx-4 text-center"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 360, 0]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle size={40} className="text-white" />
          </motion.div>
          
          <h2 className="text-2xl font-bold text-white mb-2">Redemption Submitted!</h2>
          <p className="text-gray-400 mb-4">
            Your {selectedMethod.name} redemption request has been submitted successfully.
          </p>
          
          <div className="bg-black/30 rounded-xl p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-400">Amount:</span>
              <span className="text-white font-bold">{formData.amount} Baycoins</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-400">Fee:</span>
              <span className="text-red-400">-{calculateFee(formData.amount)} Baycoins</span>
            </div>
            <div className="flex justify-between items-center border-t border-gray-600 pt-2">
              <span className="text-gray-400">You'll receive:</span>
              <span className="text-green-400 font-bold">{calculateTotal(formData.amount)} Baycoins</span>
            </div>
          </div>
          
          <p className="text-sm text-gray-500">
            Processing time: {selectedMethod.processingTime}
          </p>
        </motion.div>
      </div>
    )
  }

  if (isProcessing) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-black/40 backdrop-blur-xl rounded-3xl border border-cyan-500/30 p-8 max-w-md w-full mx-4 text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto mb-6"
          />
          
          <h2 className="text-xl font-bold text-white mb-2">Processing Redemption</h2>
          <p className="text-gray-400">
            Please wait while we process your {selectedMethod.name} redemption...
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="bg-black/40 backdrop-blur-xl rounded-3xl border border-cyan-500/30 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-600/30">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="bg-black/20 backdrop-blur-xl border border-cyan-500/30 rounded-xl p-2"
          >
            <ArrowLeft className="text-white" size={20} />
          </motion.button>
          
          <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Redeem Coins
          </h1>
          
          <div className="w-10" />
        </div>

        <div className="p-6">
          {!selectedMethod ? (
            /* Method Selection */
            <div className="space-y-4">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center mb-2">
                  <Coins className="text-cyan-400 mr-2" size={24} />
                  <span className="text-2xl font-bold text-white">{user?.balance || 0}</span>
                </div>
                <p className="text-gray-400">Available Balance</p>
              </div>

              <h2 className="text-lg font-semibold text-white mb-4">Choose Redemption Method</h2>
              
              {redemptionMethods.map((method, index) => {
                const Icon = method.icon
                const canRedeem = (user?.balance || 0) >= method.minAmount
                
                return (
                  <motion.button
                    key={method.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => canRedeem && handleMethodSelect(method)}
                    disabled={!canRedeem}
                    className={`w-full p-4 rounded-xl border text-left transition-all duration-300 ${
                      canRedeem 
                        ? 'border-cyan-500/30 hover:border-cyan-500/50 hover:scale-105' 
                        : 'border-gray-600/30 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`bg-gradient-to-r ${method.color} p-3 rounded-xl mr-4`}>
                          <Icon className="text-white" size={24} />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold">{method.name}</h3>
                          <p className="text-gray-400 text-sm">{method.description}</p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-cyan-400 text-sm">Min: {method.minAmount}</p>
                        <p className="text-gray-400 text-xs">Fee: {method.fee}</p>
                      </div>
                    </div>
                    
                    {!canRedeem && (
                      <div className="mt-2 flex items-center text-red-400 text-sm">
                        <AlertCircle size={16} className="mr-1" />
                        Insufficient balance (need {method.minAmount - (user?.balance || 0)} more)
                      </div>
                    )}
                  </motion.button>
                )
              })}

              {/* Info Box */}
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mt-6">
                <div className="flex items-start">
                  <Info className="text-blue-400 mr-2 mt-0.5" size={16} />
                  <div>
                    <p className="text-blue-400 font-medium text-sm">Processing Information</p>
                    <p className="text-gray-400 text-xs mt-1">
                      All redemptions are processed securely. Processing times may vary based on the selected method.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Redemption Form */
            <div className="space-y-6">
              <div className="text-center">
                <div className={`bg-gradient-to-r ${selectedMethod.color} p-4 rounded-xl inline-flex mb-4`}>
                  <selectedMethod.icon className="text-white" size={32} />
                </div>
                <h2 className="text-xl font-bold text-white">{selectedMethod.name} Redemption</h2>
                <p className="text-gray-400 text-sm mt-1">{selectedMethod.description}</p>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-white font-medium mb-2">Amount (Baycoins)</label>
                <input
                  type="number"
                  min={selectedMethod.minAmount}
                  max={user?.balance || 0}
                  value={formData.amount || ''}
                  onChange={(e) => handleInputChange('amount', parseInt(e.target.value) || 0)}
                  className="w-full bg-black/30 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:outline-none"
                  placeholder={`Minimum ${selectedMethod.minAmount}`}
                />
                {errors.amount && (
                  <p className="text-red-400 text-sm mt-1">{errors.amount}</p>
                )}
              </div>

              {/* Method-specific fields */}
              {selectedMethod.id === 'paypal' && (
                <div>
                  <label className="block text-white font-medium mb-2">PayPal Email</label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full bg-black/30 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:outline-none"
                    placeholder="your@paypal.com"
                  />
                  {errors.email && (
                    <p className="text-red-400 text-sm mt-1">{errors.email}</p>
                  )}
                </div>
              )}

              {selectedMethod.id === 'bitcoin' && (
                <div>
                  <label className="block text-white font-medium mb-2">Bitcoin Address</label>
                  <input
                    type="text"
                    value={formData.address || ''}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full bg-black/30 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:outline-none"
                    placeholder="1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"
                  />
                  {errors.address && (
                    <p className="text-red-400 text-sm mt-1">{errors.address}</p>
                  )}
                </div>
              )}

              {selectedMethod.id === 'bank' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-white font-medium mb-2">Account Holder Name</label>
                    <input
                      type="text"
                      value={formData.accountName || ''}
                      onChange={(e) => handleInputChange('accountName', e.target.value)}
                      className="w-full bg-black/30 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:outline-none"
                      placeholder="John Doe"
                    />
                    {errors.accountName && (
                      <p className="text-red-400 text-sm mt-1">{errors.accountName}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-white font-medium mb-2">Account Number</label>
                    <input
                      type="text"
                      value={formData.accountNumber || ''}
                      onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                      className="w-full bg-black/30 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:outline-none"
                      placeholder="1234567890"
                    />
                    {errors.accountNumber && (
                      <p className="text-red-400 text-sm mt-1">{errors.accountNumber}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-white font-medium mb-2">Routing Number</label>
                    <input
                      type="text"
                      value={formData.routingNumber || ''}
                      onChange={(e) => handleInputChange('routingNumber', e.target.value)}
                      className="w-full bg-black/30 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-cyan-500/50 focus:outline-none"
                      placeholder="123456789"
                    />
                    {errors.routingNumber && (
                      <p className="text-red-400 text-sm mt-1">{errors.routingNumber}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Summary */}
              {formData.amount && formData.amount >= selectedMethod.minAmount && (
                <div className="bg-black/30 rounded-xl p-4">
                  <h3 className="text-white font-medium mb-3">Redemption Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Amount:</span>
                      <span className="text-white">{formData.amount} Baycoins</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Fee ({selectedMethod.fee}):</span>
                      <span className="text-red-400">-{calculateFee(formData.amount)} Baycoins</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-600 pt-2">
                      <span className="text-gray-400">You'll receive:</span>
                      <span className="text-green-400 font-bold">{calculateTotal(formData.amount)} Baycoins</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center mt-3 text-sm text-gray-400">
                    <Clock size={16} className="mr-1" />
                    Processing time: {selectedMethod.processingTime}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedMethod(null)}
                  className="flex-1 bg-gray-600 text-white py-3 rounded-xl font-medium"
                >
                  Back
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSubmit}
                  disabled={!formData.amount || Object.keys(errors).length > 0}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <Shield className="mr-2" size={16} />
                  Confirm Redemption
                </motion.button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

export default RedemptionSystem
