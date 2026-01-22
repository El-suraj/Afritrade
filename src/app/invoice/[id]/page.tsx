'use client'

import { use, useState } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { ESCROW_ADDRESS, ESCROW_ABI, USDC_ADDRESS, USDC_ABI, formatUSDC } from '@/lib/contract'
import { Shield, CheckCircle, Clock, ArrowLeft, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { waitForTransactionReceipt } from '@wagmi/core'
import { config } from '@/lib/config'
import { formatDistance } from 'date-fns'

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { address } = useAccount()
  const [selectedMilestone, setSelectedMilestone] = useState<number | null>(null)

  const { data: invoice } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getInvoice',
    args: [BigInt(id)]
  })

  const { data: milestones } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getMilestones',
    args: [BigInt(id)]
  })

  const { writeContract: approveAsync, data: approveHash } = useWriteContract()
  const { writeContract: fundAsync, data: fundHash } = useWriteContract()
  const { writeContract: release, data: releaseHash } = useWriteContract()

  const { isLoading: isApproving } = useWaitForTransactionReceipt({ hash: approveHash })
  const { isLoading: isFunding } = useWaitForTransactionReceipt({ hash: fundHash })
  const { isLoading: isReleasing } = useWaitForTransactionReceipt({ hash: releaseHash })

  if (!invoice) {
    return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
        <p>Loading invoice...</p>
      </div>
    </div>
  }

  const [invoiceId, seller, buyer, token, totalAmount, deadline, status, createdAt, releasedAmount] = invoice
  const isSeller = address?.toLowerCase() === seller.toLowerCase()
  const isBuyer = address?.toLowerCase() === buyer.toLowerCase()

  const statusLabels = ['Created', 'Funded', 'Completed', 'Refunded', 'Disputed']
  const statusColors = ['yellow', 'blue', 'green', 'red', 'orange']

const handleApproveAndFund = async () => {
  try {
    console.log("Starting Approval...")
    
    // 1. Trigger Approval
    approveAsync({
      address: USDC_ADDRESS,
      abi: USDC_ABI,
      functionName: 'approve',
      args: [ESCROW_ADDRESS, totalAmount]
    })
    if (!approveHash) return;

    // 2. Once approval is confirmed, trigger funding
    await waitForTransactionReceipt(config, {
      hash: approveHash,
      confirmations: 1 // wait for at least 1 block
    })

    console.log("Approval confirmed! Now funding...")
    console.log("Approval initiated...")

    // 3. Trigger Funding
    fundAsync({
      address: ESCROW_ADDRESS,
      abi: ESCROW_ABI,
      functionName: 'fundInvoice',
      args: [BigInt(id)]
    })

    console.log("Funding transaction initiated")

  } catch (error) {
    console.error("Payment flow failed:", error)
  }
}

  const handleReleaseMilestone = (index: number) => {
    release({
      address: ESCROW_ADDRESS,
      abi: ESCROW_ABI,
      functionName: 'releaseMilestone',
      args: [BigInt(id), BigInt(index)]
    })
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

      <main className="max-w-4xl mx-auto px-6 py-8">
        <Link
          href="/business/dashboard"
          className="text-gray-400 hover:text-white flex items-center gap-2 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 overflow-hidden">
          <div className="bg-white/10 px-6 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white">Invoice #{id}</h1>
              <p className="text-gray-400 text-sm">
                Created {formatDistance(Number(createdAt) * 1000, new Date(), { addSuffix: true })}
              </p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-medium bg-${statusColors[status]}-500/20 text-${statusColors[status]}-400`}>
              {statusLabels[status]}
            </span>
          </div>

          <div className="p-6 space-y-6">
            {/* Amount Card */}
            <div className="bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-lg p-6 border border-green-500/30">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-300 text-sm mb-1">Total Amount</p>
                  <p className="text-4xl font-bold text-white">{formatUSDC(totalAmount)}</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Released: {formatUSDC(releasedAmount)} / {formatUSDC(totalAmount)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-300 text-sm mb-1">Deadline</p>
                  <p className="text-lg text-white">
                    {new Date(Number(deadline) * 1000).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Parties */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <p className="text-gray-400 text-sm mb-2">Seller (Service Provider)</p>
                <p className="text-white font-mono text-sm">{seller.slice(0, 10)}...{seller.slice(-8)}</p>
                {isSeller && <span className="inline-block mt-2 text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">You</span>}
              </div>
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <p className="text-gray-400 text-sm mb-2">Buyer (Client)</p>
                <p className="text-white font-mono text-sm">{buyer.slice(0, 10)}...{buyer.slice(-8)}</p>
                {isBuyer && <span className="inline-block mt-2 text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">You</span>}
              </div>
            </div>

            {/* Milestones */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Payment Milestones</h2>
              <div className="space-y-3">
                {milestones && milestones.map((milestone: any, index: number) => (
                  <div key={index} className={`bg-white/5 rounded-lg p-4 border ${milestone.released ? 'border-green-500/50' : 'border-white/10'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium">Milestone {index + 1}</span>
                          {milestone.released && (
                            <CheckCircle className="w-5 h-5 text-green-400" />
                          )}
                        </div>
                        <p className="text-gray-400 text-sm mt-1">{milestone.description}</p>
                      </div>
                      <p className="text-white font-semibold">{formatUSDC(milestone.amount)}</p>
                    </div>
                    {!milestone.released && isBuyer && status === 1 && (
                      <button
                        onClick={() => handleReleaseMilestone(index)}
                        disabled={isReleasing}
                        className="mt-3 w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-600 text-white text-sm py-2 rounded transition-colors"
                      >
                        {isReleasing ? 'Releasing...' : 'Release Payment'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            {isBuyer && status === 0 && (
              <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-2">Fund This Invoice</h3>
                <p className="text-gray-300 text-sm mb-4">
                  Securely lock {formatUSDC(totalAmount)} in escrow. Funds will be released as milestones are completed.
                </p>
                <button
                  onClick={handleApproveAndFund}
                  disabled={isApproving || isFunding}
                  className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  {isApproving || isFunding ? 'Processing...' : `Fund ${formatUSDC(totalAmount)}`}
                </button>
              </div>
            )}

            {isSeller && status === 1 && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 text-center">
                <Clock className="w-12 h-12 text-green-400 mx-auto mb-2" />
                <p className="text-green-400 font-medium">Invoice Funded - Awaiting Client Milestone Release</p>
              </div>
            )}

            {status === 2 && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 text-center">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                <p className="text-green-400 font-medium text-lg">Payment Completed Successfully! 🎉</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}