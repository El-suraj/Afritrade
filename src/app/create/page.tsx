'use client'

import { useState } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useRouter } from 'next/navigation'
import { ESCROW_ADDRESS, ESCROW_ABI, USDC_ADDRESS, parseUSDC } from '@/lib/contract'
import { Shield, Plus, Trash2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function CreateInvoice() {
  const { address } = useAccount()
  const router = useRouter()
  const [clientWallet, setClientWallet] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [deadline, setDeadline] = useState('')
  const [milestones, setMilestones] = useState([
    { amount: '', description: 'Initial delivery' }
  ])

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const addMilestone = () => {
    setMilestones([...milestones, { amount: '', description: '' }])
  }

  const removeMilestone = (index: number) => {
    setMilestones(milestones.filter((_, i) => i !== index))
  }

  const updateMilestone = (index: number, field: 'amount' | 'description', value: string) => {
    const updated = [...milestones]
    updated[index][field] = value
    setMilestones(updated)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const amounts = milestones.map(m => parseUSDC(m.amount))
    const descriptions = milestones.map(m => m.description)
    const deadlineTimestamp = Math.floor(new Date(deadline).getTime() / 1000)

    try {
      writeContract({
        address: ESCROW_ADDRESS,
        abi: ESCROW_ABI,
        functionName: 'createInvoice',
        args: [
          clientWallet as `0x${string}`,
          USDC_ADDRESS,
          parseUSDC(totalAmount),
          BigInt(deadlineTimestamp),
          amounts,
          descriptions
        ]
      })
    } catch (error) {
      console.error('Error creating invoice:', error)
    }
  }

  if (isSuccess) {
    setTimeout(() => router.push('/business/dashboard'), 2000)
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

      <main className="max-w-3xl mx-auto px-6 py-8">
        <Link
          href="/business/dashboard"
          className="text-gray-400 hover:text-white flex items-center gap-2 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 p-8">
          <h1 className="text-3xl font-bold text-white mb-2">Create Invoice</h1>
          <p className="text-gray-400 mb-8">Set up a new escrow payment with milestones</p>

          {isSuccess && (
            <div className="mb-6 bg-green-500/20 border border-green-500 rounded-lg p-4 text-green-400">
              ✅ Invoice created successfully! Redirecting...
            </div>
          )}

          <form onSubmit={handleCreate} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Client Wallet Address
              </label>
              <input
                type="text"
                value={clientWallet}
                onChange={(e) => setClientWallet(e.target.value)}
                placeholder="0x..."
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Total Amount (USDC)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  placeholder="5000"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Payment Deadline
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-medium text-gray-300">
                  Payment Milestones
                </label>
                <button
                  type="button"
                  onClick={addMilestone}
                  className="text-green-400 hover:text-green-300 text-sm flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Add Milestone
                </button>
              </div>

              <div className="space-y-4">
                {milestones.map((milestone, index) => (
                  <div key={index} className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-sm text-gray-400">Milestone {index + 1}</span>
                      {milestones.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMilestone(index)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <input
                        type="number"
                        step="0.01"
                        value={milestone.amount}
                        onChange={(e) => updateMilestone(index, 'amount', e.target.value)}
                        placeholder="Amount (USDC)"
                        className="bg-white/10 border border-white/20 rounded px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
                        required
                      />
                      <input
                        type="text"
                        value={milestone.description}
                        onChange={(e) => updateMilestone(index, 'description', e.target.value)}
                        placeholder="Description"
                        className="bg-white/10 border border-white/20 rounded px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
                        required
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 bg-blue-500/20 border border-blue-500/50 rounded-lg p-4">
                <p className="text-sm text-blue-300">
                  💡 Tip: Break down large projects into milestones for better cash flow and client trust
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending || isConfirming}
              className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-600 text-white font-semibold py-4 rounded-lg transition-colors"
            >
              {isPending || isConfirming ? 'Creating Invoice...' : 'Create Invoice'}
            </button>
          </form>

          <div className="mt-6 bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-4">
            <h3 className="text-yellow-400 font-semibold mb-2">Next Steps:</h3>
            <ol className="text-sm text-gray-300 space-y-1">
              <li>1. Share invoice link with your client</li>
              <li>2. Client funds the escrow with USDC</li>
              <li>3. Deliver work and request milestone releases</li>
              <li>4. Get paid instantly to your wallet</li>
            </ol>
          </div>
        </div>
      </main>
    </div>
  )
}