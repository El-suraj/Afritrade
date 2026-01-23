'use client'



import { useAccount, useReadContracts } from 'wagmi'

import { ConnectButton } from '@rainbow-me/rainbowkit'

import { useRouter } from 'next/navigation'

import { useState, useEffect } from 'react'

import { ESCROW_ADDRESS, ESCROW_ABI, formatUSDC } from '@/lib/contract'

import {

  DollarSign, TrendingDown, Clock, Plus,

  ArrowUpRight, Shield, Users, FileText

} from 'lucide-react'

import Link from 'next/link'



export default function Dashboard() {

  const { address, isConnected } = useAccount()

  const router = useRouter()

  const [invoices, setInvoices] = useState<any[]>([])



  const { data: invoiceIds } = useReadContracts({

    contracts: [{

      address: ESCROW_ADDRESS,

      abi: ESCROW_ABI,

      functionName: 'getSellerInvoices',

      args: address ? [address] : undefined

    }],

    query: { enabled: !!address }

  })



  useEffect(() => {

    if (!isConnected) router.push('/')

  }, [isConnected, router])



  // Mock data for demo

  const stats = {

    totalRevenue: 42000,

    feesSaved: 4200,

    avgPaymentDays: 1.8,

    activeInvoices: 3

  }



  const recentInvoices = [

    { id: 1, client: 'Acme Corp SA', amount: 5000, status: 'Funded', date: '2026-01-15' },

    { id: 2, client: 'TechHub Kenya', amount: 12000, status: 'Released', date: '2026-01-14' },

    { id: 3, client: 'DesignCo Ghana', amount: 3500, status: 'Created', date: '2026-01-13' },

  ]



  return (

    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">

      <nav className="border-b border-white/10 backdrop-blur">

        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

          <div className="flex items-center gap-8">

            <div className="flex items-center gap-3">

              <Shield className="w-8 h-8 text-green-400" />

              <span className="text-2xl font-bold text-white">AfriTrade</span>

            </div>

            <nav className="hidden md:flex gap-6">

              <Link href="/business/dashboard" className="text-green-400 font-medium">Dashboard</Link>

              <Link href="/business/clients" className="text-gray-300 hover:text-white">Clients</Link>

              <Link href="/business/reports" className="text-gray-300 hover:text-white">Reports</Link>

            </nav>

          </div>

          <ConnectButton />

        </div>

      </nav>



      <main className="max-w-7xl mx-auto px-6 py-8">

        <div className="flex justify-between items-center mb-8">

          <div>

            <h1 className="text-3xl font-bold text-white mb-2">Business Dashboard</h1>

            <p className="text-gray-400">Track your revenue and payment efficiency</p>

          </div>

          <Link

            href="/create"

            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"

          >

            <Plus className="w-5 h-5" />

            New Invoice

          </Link>

        </div>



        {/* Stats Grid */}

        <div className="grid md:grid-cols-4 gap-6 mb-8">

          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">

            <div className="flex items-center justify-between mb-2">

              <span className="text-gray-400 text-sm">Total Revenue</span>

              <DollarSign className="w-5 h-5 text-green-400" />

            </div>

            <div className="text-3xl font-bold text-white mb-1">

              ${stats.totalRevenue.toLocaleString()}

            </div>

            <div className="text-sm text-green-400">YTD</div>

          </div>



          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">

            <div className="flex items-center justify-between mb-2">

              <span className="text-gray-400 text-sm">Fees Saved</span>

              <TrendingDown className="w-5 h-5 text-blue-400" />

            </div>

            <div className="text-3xl font-bold text-white mb-1">

              ${stats.feesSaved.toLocaleString()}

            </div>

            <div className="text-sm text-blue-400">vs Traditional</div>

          </div>



          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">

            <div className="flex items-center justify-between mb-2">

              <span className="text-gray-400 text-sm">Avg Payment</span>

              <Clock className="w-5 h-5 text-purple-400" />

            </div>

            <div className="text-3xl font-bold text-white mb-1">

              {stats.avgPaymentDays}d

            </div>

            <div className="text-sm text-purple-400">vs 10d bank</div>

          </div>



          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">

            <div className="flex items-center justify-between mb-2">

              <span className="text-gray-400 text-sm">Active Deals</span>

              <FileText className="w-5 h-5 text-yellow-400" />

            </div>

            <div className="text-3xl font-bold text-white mb-1">

              {stats.activeInvoices}

            </div>

            <div className="text-sm text-yellow-400">In progress</div>

          </div>

        </div>



        {/* Recent Invoices */}

        <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 overflow-hidden">

          <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center">

            <h2 className="text-xl font-semibold text-white">Recent Invoices</h2>

            <Link href="/business/reports" className="text-green-400 hover:text-green-300 text-sm flex items-center gap-1">

              View All

              <ArrowUpRight className="w-4 h-4" />

            </Link>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-white/5">

                <tr>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Client</th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Amount</th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Date</th>

                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase">Action</th>

                </tr>

              </thead>

              <tbody className="divide-y divide-white/10">

                {recentInvoices.map((invoice) => (

                  <tr key={invoice.id} className="hover:bg-white/5">

                    <td className="px-6 py-4 text-white">{invoice.client}</td>

                    <td className="px-6 py-4 text-white font-medium">

                      ${invoice.amount.toLocaleString()}

                    </td>

                    <td className="px-6 py-4">

                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${

                        invoice.status === 'Released' ? 'bg-green-500/20 text-green-400' :

                        invoice.status === 'Funded' ? 'bg-blue-500/20 text-blue-400' :

                        'bg-yellow-500/20 text-yellow-400'

                      }`}>

                        {invoice.status}

                      </span>

                    </td>

                    <td className="px-6 py-4 text-gray-400">{invoice.date}</td>

                    <td className="px-6 py-4 text-right">

                      <Link

                        href={`/invoice/${invoice.id}`}

                        className="text-green-400 hover:text-green-300"

                      >

                        View →

                      </Link>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>



        {/* ROI Calculator */}

        <div className="mt-8 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-lg p-6 border border-green-500/30">

          <h3 className="text-xl font-semibold text-white mb-4">💰 Your Impact</h3>

          <div className="grid md:grid-cols-3 gap-6">

            <div className="text-center">

              <div className="text-3xl font-bold text-white mb-1">$4,200</div>

              <div className="text-sm text-gray-300">Saved in fees this year</div>

            </div>

            <div className="text-center">

              <div className="text-3xl font-bold text-white mb-1">8.2 days</div>

              <div className="text-sm text-gray-300">Saved in payment time</div>

            </div>

            <div className="text-center">

              <div className="text-3xl font-bold text-white mb-1">12</div>

              <div className="text-sm text-gray-300">Successful transactions</div>

            </div>

          </div>

        </div>

      </main>

    </div>

  )

}