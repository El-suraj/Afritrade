'use client'

import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { ArrowRight, Shield, Zap, Globe, TrendingDown } from 'lucide-react'

export default function Home() {
  const { isConnected } = useAccount()
  const router = useRouter()

  useEffect(() => {
    if (isConnected) {
      router.push('/business/dashboard')
    }
  }, [isConnected, router])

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

      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-white mb-6">
            Cross-Border Payments,
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-blue-500">
              Zero Hassle
            </span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Save 10% on payment fees and get paid 90% faster with blockchain-powered escrow for African SMEs
          </p>
          <div className="flex gap-4 justify-center">
            <ConnectButton.Custom>
              {({ openConnectModal }) => (
                <button
                  onClick={openConnectModal}
                  className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-lg font-semibold flex items-center gap-2 transition-all"
                >
                  Get Started Free
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </ConnectButton.Custom>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-20">
          {[
            { icon: TrendingDown, label: '$800 Saved', desc: 'Per $10K deal' },
            { icon: Zap, label: '1.2 Days', desc: 'Avg payment time' },
            { icon: Shield, label: '100% Secure', desc: 'Smart contract escrow' },
            { icon: Globe, label: 'Pan-African', desc: 'Multi-currency support' }
          ].map((stat, i) => (
            <div key={i} className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10 text-center">
              <stat.icon className="w-12 h-12 mx-auto mb-3 text-green-400" />
              <div className="text-2xl font-bold text-white mb-1">{stat.label}</div>
              <div className="text-sm text-gray-400">{stat.desc}</div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-lg p-8 border border-green-500/30">
          <h2 className="text-2xl font-bold text-white mb-4">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '1', title: 'Create Invoice', desc: 'Set amount, milestones & client wallet' },
              { step: '2', title: 'Client Funds', desc: 'USDC locked in secure escrow' },
              { step: '3', title: 'Get Paid Instantly', desc: 'Release milestones as you deliver' }
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-gray-300 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}