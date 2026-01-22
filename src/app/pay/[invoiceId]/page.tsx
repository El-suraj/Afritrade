'use client'

import { use, useState } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { ESCROW_ADDRESS, ESCROW_ABI, USDC_ADDRESS, USDC_ABI, formatUSDC } from '@/lib/contract'
import { Shield, CheckCircle, Lock, AlertCircle, ExternalLink } from 'lucide-react'
import { formatDistance } from 'date-fns'

export default function PaymentPortal({ params }: { params: Promise<{ invoiceId: string }> }) {
  const { invoiceId } = use(params)
  const { address } = useAccount()
  const [approving, setApproving] = useState(false)

  const { data: invoice } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getInvoice',
    args: [BigInt(invoiceId)]
  })

  const { data: milestones } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getMilestones',
    args: [BigInt(invoiceId)]
  })

  const { writeContract: approve } = useWriteContract()
  const { writeContract: fund } = useWriteContract()

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-white">Loading invoice...</p>
        </div>
      </div>
    )
  }

  const [id, seller, buyer, token, totalAmount, deadline, status, createdAt, releasedAmount] = invoice
  const isBuyer = address?.toLowerCase() === buyer.toLowerCase()

  const handleFundInvoice = async () => {
    try {
      setApproving(true)
      
      // Step 1: Approve USDC
      await approve({
        address: USDC_ADDRESS,
        abi: USDC_ABI,
        functionName: 'approve',
        args: [ESCROW_ADDRESS, totalAmount]
      })

      // Wait a bit for approval
      setTimeout(async () => {
        // Step 2: Fund escrow
        await fund({
          address: ESCROW_ADDRESS,
          abi: ESCROW_ABI,
          functionName: 'fundInvoice',
          args: [BigInt(invoiceId)]
        })
        setApproving(false)
      }, 3000)
    } catch (error) {
      console.error('Funding error:', error)
      setApproving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <nav className="border-b border-white/10 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-green-400" />
            <span className="text-2xl font-bold text-white">AfriTrade</span>
          </div>
          <ConnectButton />
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-12">
        {!isBuyer && (
          <div className="mb-6 bg-yellow-500/20 border border-yellow-500 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-yellow-400 font-medium">Not the invoice recipient</p>
              <p className="text-yellow-300 text-sm mt-1">
                This invoice is for wallet: {buyer.slice(0, 10)}...{buyer.slice(-8)}
              </p>
            </div>
          </div>
        )}

        <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-500/20 to-blue-500/20 px-8 py-6 border-b border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-white">Payment Invoice</h1>
              <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                status === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                status === 1 ? 'bg-blue-500/20 text-blue-400' :
                status === 2 ? 'bg-green-500/20 text-green-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {['Awaiting Payment', 'Funded', 'Completed', 'Refunded'][status]}
              </span>
            </div>
            <p className="text-gray-300">
              Invoice #{invoiceId} • Created {formatDistance(Number(createdAt) * 1000, new Date(), { addSuffix: true })}
            </p>
          </div>

          {/* Amount */}
          <div className="px-8 py-8 border-b border-white/10">
            <div className="text-center">
              <p className="text-gray-400 text-sm mb-2">Total Amount</p>
              <p className="text-6xl font-bold text-white mb-4">{formatUSDC(totalAmount)}</p>
              <p className="text-gray-300">USDC on Base Sepolia</p>
            </div>
          </div>

          {/* Details */}
          <div className="px-8 py-6 border-b border-white/10 space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-400">Payment Deadline</span>
              <span className="text-white font-medium">
                {new Date(Number(deadline) * 1000).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Service Provider</span>
              <span className="text-white font-mono text-sm">
                {seller.slice(0, 10)}...{seller.slice(-8)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Your Wallet</span>
              <span className="text-white font-mono text-sm">
                {buyer.slice(0, 10)}...{buyer.slice(-8)}
              </span>
            </div>
          </div>

          {/* Milestones */}
          <div className="px-8 py-6 border-b border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4">Payment Milestones</h3>
            <div className="space-y-3">
              {milestones && milestones.map((milestone: any, idx: number) => (
                <div key={idx} className={`bg-white/5 rounded-lg p-4 border ${
                  milestone.released ? 'border-green-500/50' : 'border-white/10'
                }`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white font-medium">Milestone {idx + 1}</span>
                        {milestone.released && (
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        )}
                      </div>
                      <p className="text-gray-400 text-sm">{milestone.description}</p>
                    </div>
                    <span className="text-white font-semibold">{formatUSDC(milestone.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <div className="px-8 py-6">
            {status === 0 && isBuyer && (
              <div>
                <button
                  onClick={handleFundInvoice}
                  disabled={approving}
                  className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 disabled:from-gray-600 disabled:to-gray-600 text-white font-bold py-4 rounded-lg text-lg transition-all flex items-center justify-center gap-2"
                >
                  <Lock className="w-5 h-5" />
                  {approving ? 'Processing...' : `Fund ${formatUSDC(totalAmount)} Securely`}
                </button>
                <p className="text-center text-sm text-gray-400 mt-4">
                  🔒 Your payment is secured by smart contract escrow
                </p>
              </div>
            )}

            {status === 1 && (
              <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-6 text-center">
                <CheckCircle className="w-12 h-12 text-blue-400 mx-auto mb-3" />
                <p className="text-lg font-semibold text-white mb-2">Payment Secured</p>
                <p className="text-gray-300 text-sm">
                  Your {formatUSDC(totalAmount)} is safely locked in escrow. Funds will be released as milestones are completed.
                </p>
              </div>
            )}

            {status === 2 && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-6 text-center">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                <p className="text-lg font-semibold text-white mb-2">Payment Completed</p>
                <p className="text-gray-300 text-sm">
                  All milestones have been released. Thank you for using AfriTrade!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Security Features */}
        <div className="mt-8 bg-white/5 backdrop-blur rounded-lg border border-white/10 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">🛡️ Secure Payment Features</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <h4 className="text-white font-medium mb-1">Smart Contract Escrow</h4>
                <p className="text-gray-400 text-sm">
                  Funds are locked on-chain until you release them
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h4 className="text-white font-medium mb-1">Milestone Control</h4>
                <p className="text-gray-400 text-sm">
                  You approve each payment as work is delivered
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h4 className="text-white font-medium mb-1">Blockchain Verified</h4>
                <p className="text-gray-400 text-sm">
                  Every transaction is transparent and auditable
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <ExternalLink className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <h4 className="text-white font-medium mb-1">Refund Protection</h4>
                <p className="text-gray-400 text-sm">
                  Automatic refund if deadline passes without delivery
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="mt-6 text-center">
          <p className="text-gray-400 text-sm">
            Need help? Contact{' '}
            <a href="mailto:support@afritrade.io" className="text-green-400 hover:text-green-300">
              support@afritrade.io
            </a>
          </p>
        </div>
      </main>
    </div>
  )
}