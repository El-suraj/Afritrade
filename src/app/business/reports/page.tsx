'use client'

import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useRouter } from 'next/navigation'
import { 
  Shield, Download, Calendar, TrendingUp, 
  FileText, ArrowLeft, DollarSign, Clock,
  PieChart, BarChart3, Filter, CheckCircle
} from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

interface Transaction {
  id: number
  invoiceId: number
  date: string
  client: string
  clientWallet: string
  amount: number
  feesSaved: number
  status: 'completed' | 'pending' | 'refunded'
  paymentTime: number // days
  milestones: number
  txHash: string
}

export default function ReportsPage() {
  const { address, isConnected } = useAccount()
  const router = useRouter()
  
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [selectedMonth, setSelectedMonth] = useState('all')
  const [selectedClient, setSelectedClient] = useState('all')
  const [exportFormat, setExportFormat] = useState<'csv' | 'json' | 'pdf'>('csv')
  const [showExportModal, setShowExportModal] = useState(false)

  useEffect(() => {
    if (!isConnected) router.push('/')
  }, [isConnected, router])

  // Mock transactions - replace with actual data
  const [transactions] = useState<Transaction[]>([
    { 
      id: 1, 
      invoiceId: 101,
      date: '2026-01-15', 
      client: 'Acme Corp SA', 
      clientWallet: '0x742d35Cc6634C0532925a3b844Bc9e7595f35c4',
      amount: 5000, 
      feesSaved: 500, 
      status: 'completed',
      paymentTime: 1.2,
      milestones: 2,
      txHash: '0xabc123...'
    },
    { 
      id: 2, 
      invoiceId: 102,
      date: '2026-01-14', 
      client: 'TechHub Kenya', 
      clientWallet: '0x89abcdef1234567890abcdef1234567890abcdef',
      amount: 12000, 
      feesSaved: 1200, 
      status: 'completed',
      paymentTime: 0.8,
      milestones: 3,
      txHash: '0xdef456...'
    },
    { 
      id: 3, 
      invoiceId: 103,
      date: '2026-01-13', 
      client: 'DesignCo Ghana', 
      clientWallet: '0x45ef78gh1234567890abcdef1234567890abcdef',
      amount: 3500, 
      feesSaved: 350, 
      status: 'completed',
      paymentTime: 2.1,
      milestones: 1,
      txHash: '0xghi789...'
    },
    { 
      id: 4, 
      invoiceId: 104,
      date: '2026-01-10', 
      client: 'Startup Nigeria', 
      clientWallet: '0x1234567890abcdef1234567890abcdef12345678',
      amount: 8000, 
      feesSaved: 800, 
      status: 'completed',
      paymentTime: 1.5,
      milestones: 2,
      txHash: '0xjkl012...'
    },
    { 
      id: 5, 
      invoiceId: 105,
      date: '2026-01-08', 
      client: 'MediaHouse Rwanda', 
      clientWallet: '0xabcd1234567890abcdef1234567890abcdef12',
      amount: 15000, 
      feesSaved: 1500, 
      status: 'completed',
      paymentTime: 1.0,
      milestones: 4,
      txHash: '0xmno345...'
    },
    { 
      id: 6, 
      invoiceId: 106,
      date: '2026-01-05', 
      client: 'Acme Corp SA', 
      clientWallet: '0x742d35Cc6634C0532925a3b844Bc9e7595f35c4',
      amount: 7500, 
      feesSaved: 750, 
      status: 'completed',
      paymentTime: 1.8,
      milestones: 2,
      txHash: '0xpqr678...'
    },
  ])

  const filteredTransactions = transactions.filter(tx => {
    const matchesClient = selectedClient === 'all' || tx.client === selectedClient
    const matchesDate = (!startDate || tx.date >= startDate) && (!endDate || tx.date <= endDate)
    return matchesClient && matchesDate
  })

  const uniqueClients = Array.from(new Set(transactions.map(t => t.client)))

  const stats = {
    totalRevenue: filteredTransactions.reduce((sum, t) => sum + t.amount, 0),
    totalFeesSaved: filteredTransactions.reduce((sum, t) => sum + t.feesSaved, 0),
    avgPaymentTime: filteredTransactions.reduce((sum, t) => sum + t.paymentTime, 0) / filteredTransactions.length || 0,
    transactionCount: filteredTransactions.length,
    completedRate: (filteredTransactions.filter(t => t.status === 'completed').length / filteredTransactions.length * 100) || 0
  }

  const handleExportCSV = () => {
    const headers = ['Date', 'Invoice ID', 'Client', 'Client Wallet', 'Amount (USDC)', 'Fees Saved', 'Payment Time (days)', 'Milestones', 'Status', 'Tx Hash']
    const rows = filteredTransactions.map(t => [
      t.date,
      t.invoiceId,
      t.client,
      t.clientWallet,
      t.amount,
      t.feesSaved,
      t.paymentTime.toFixed(1),
      t.milestones,
      t.status,
      t.txHash
    ])

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `afritrade-report-${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleExportJSON = () => {
    const data = {
      exportDate: new Date().toISOString(),
      period: { start: startDate || 'All time', end: endDate || 'Present' },
      summary: stats,
      transactions: filteredTransactions
    }
    
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `afritrade-report-${format(new Date(), 'yyyy-MM-dd')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleExport = () => {
    if (exportFormat === 'csv') handleExportCSV()
    else if (exportFormat === 'json') handleExportJSON()
    else alert('PDF export coming soon!')
    setShowExportModal(false)
  }

  // Monthly revenue data for chart
  const monthlyData = [
    { month: 'Aug', revenue: 25000, fees: 2500 },
    { month: 'Sep', revenue: 32000, fees: 3200 },
    { month: 'Oct', revenue: 28000, fees: 2800 },
    { month: 'Nov', revenue: 35000, fees: 3500 },
    { month: 'Dec', revenue: 42000, fees: 4200 },
    { month: 'Jan', revenue: stats.totalRevenue, fees: stats.totalFeesSaved },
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
              <Link href="/business/dashboard" className="text-gray-300 hover:text-white">Dashboard</Link>
              <Link href="/business/clients" className="text-gray-300 hover:text-white">Clients</Link>
              <Link href="/business/reports" className="text-green-400 font-medium">Reports</Link>
            </nav>
          </div>
          <ConnectButton />
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Link
          href="/business/dashboard"
          className="text-gray-400 hover:text-white flex items-center gap-2 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Financial Reports & Analytics</h1>
            <p className="text-gray-400">Export transaction history and track performance</p>
          </div>
          <button
            onClick={() => setShowExportModal(true)}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            Export Report
          </button>
        </div>

        {/* Export Modal */}
        {showExportModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-white/10 rounded-lg p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-white mb-6">Export Report</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Export Format
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['csv', 'json', 'pdf'] as const).map((format) => (
                      <button
                        key={format}
                        onClick={() => setExportFormat(format)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          exportFormat === format
                            ? 'border-green-500 bg-green-500/20'
                            : 'border-white/10 bg-white/5 hover:border-white/30'
                        }`}
                      >
                        <div className="text-center">
                          <FileText className="w-6 h-6 mx-auto mb-2 text-white" />
                          <div className="text-sm font-medium text-white uppercase">{format}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4">
                  <p className="text-sm text-blue-300 mb-2">
                    📊 Report will include:
                  </p>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• {filteredTransactions.length} transactions</li>
                    <li>• Total revenue: ${stats.totalRevenue.toLocaleString()}</li>
                    <li>• Fees saved: ${stats.totalFeesSaved.toLocaleString()}</li>
                    <li>• Period: {startDate || 'All time'} to {endDate || 'Present'}</li>
                  </ul>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleExport}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    Download
                  </button>
                  <button
                    onClick={() => setShowExportModal(false)}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Revenue</span>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              ${stats.totalRevenue.toLocaleString()}
            </div>
            <div className="text-sm text-green-400">YTD</div>
          </div>

          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Fees Saved</span>
              <DollarSign className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              ${stats.totalFeesSaved.toLocaleString()}
            </div>
            <div className="text-sm text-blue-400">vs Traditional</div>
          </div>

          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Avg Payment</span>
              <Clock className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {stats.avgPaymentTime.toFixed(1)}d
            </div>
            <div className="text-sm text-purple-400">vs 10d bank</div>
          </div>

          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Transactions</span>
              <FileText className="w-5 h-5 text-yellow-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.transactionCount}</div>
            <div className="text-sm text-yellow-400">Total</div>
          </div>

          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Success Rate</span>
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {stats.completedRate.toFixed(0)}%
            </div>
            <div className="text-sm text-green-400">Completed</div>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-green-400" />
            Monthly Revenue & Savings
          </h2>
          <div className="h-64 flex items-end justify-between gap-2">
            {monthlyData.map((data, idx) => {
              const maxRevenue = Math.max(...monthlyData.map(d => d.revenue))
              const revenueHeight = (data.revenue / maxRevenue) * 100
              const feesHeight = (data.fees / maxRevenue) * 100
              
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex gap-1 items-end" style={{ height: '200px' }}>
                    <div 
                      className="flex-1 bg-gradient-to-t from-green-500 to-green-400 rounded-t"
                      style={{ height: `${revenueHeight}%` }}
                      title={`Revenue: $${data.revenue.toLocaleString()}`}
                    />
                    <div 
                      className="flex-1 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t"
                      style={{ height: `${feesHeight}%` }}
                      title={`Fees Saved: $${data.fees.toLocaleString()}`}
                    />
                  </div>
                  <div className="text-xs text-gray-400 font-medium">{data.month}</div>
                </div>
              )
            })}
          </div>
          <div className="flex justify-center gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-300">Revenue</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-300">Fees Saved</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Filter className="w-5 h-5 text-green-400" />
            Filter Transactions
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Client
              </label>
              <select
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500"
              >
                <option value="all">All Clients</option>
                {uniqueClients.map(client => (
                  <option key={client} value={client}>{client}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => {
                setStartDate('')
                setEndDate('')
                setSelectedClient('all')
              }}
              className="text-sm text-gray-400 hover:text-white"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Transaction Table */}
        <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-white">
              Transaction History ({filteredTransactions.length})
            </h2>
            <div className="text-sm text-gray-400">
              Showing results for: {selectedClient === 'all' ? 'All clients' : selectedClient}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Invoice</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Client</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Fees Saved</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Tx Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/5">
                    <td className="px-6 py-4 text-gray-400 text-sm">{tx.date}</td>
                    <td className="px-6 py-4 text-white font-mono text-sm">#{tx.invoiceId}</td>
                    <td className="px-6 py-4">
                      <div className="text-white text-sm">{tx.client}</div>
                      <div className="text-xs text-gray-500 font-mono">
                        {tx.clientWallet.slice(0, 8)}...{tx.clientWallet.slice(-6)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-white font-medium">${tx.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-green-400 font-medium">${tx.feesSaved.toLocaleString()}</td>
                    <td className="px-6 py-4 text-gray-400 text-sm">{tx.paymentTime.toFixed(1)}d</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        tx.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                        tx.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <a
                        href={`https://sepolia.basescan.org/tx/${tx.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 text-sm font-mono"
                      >
                        {tx.txHash.slice(0, 10)}...
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tax Information */}
        <div className="mt-8 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg p-6 border border-blue-500/30">
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Tax & Accounting Notes
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-blue-300 mb-2">For Your Records:</h4>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• All transactions are on Base Sepolia blockchain</li>
                <li>• Each transaction has verifiable tx hash</li>
                <li>• Fees saved can be claimed as cost savings</li>
                <li>• Smart contract address available for audits</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-medium text-blue-300 mb-2">Export Formats:</h4>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• CSV: For Excel/Google Sheets integration</li>
                <li>• JSON: For API/software integration</li>
                <li>• PDF: For professional reports (coming soon)</li>
                <li>• All exports include full transaction details</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Quick Stats Summary */}
        <div className="mt-8 bg-white/5 backdrop-blur rounded-lg border border-white/10 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Year-to-Date Summary</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400 mb-1">
                {((stats.totalFeesSaved / stats.totalRevenue) * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-gray-400">Effective Savings Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400 mb-1">
                ${(stats.totalRevenue / stats.transactionCount).toFixed(0)}
              </div>
              <div className="text-sm text-gray-400">Average Deal Size</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400 mb-1">
                {uniqueClients.length}
              </div>
              <div className="text-sm text-gray-400">Unique Clients</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-400 mb-1">
                {(stats.avgPaymentTime / 10 * 100).toFixed(0)}%
              </div>
              <div className="text-sm text-gray-400">Faster Than Banks</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}