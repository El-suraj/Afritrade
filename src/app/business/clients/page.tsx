'use client'

import { useState, useEffect } from 'react'
import { useAccount, useReadContract } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useRouter } from 'next/navigation'
import { ESCROW_ADDRESS, ESCROW_ABI, formatUSDC } from '@/lib/contract'
import { 
  Shield, Plus, Users, Mail, TrendingUp, 
  Search, Filter, ArrowLeft, ExternalLink,
  CheckCircle, Clock, XCircle, DollarSign
} from 'lucide-react'
import Link from 'next/link'

interface Client {
  wallet: string
  name: string
  email: string
  totalPaid: number
  activeInvoices: number
  completedInvoices: number
  lastPayment: string
  status: 'active' | 'pending' | 'inactive'
}

export default function ClientsPage() {
  const { address, isConnected } = useAccount()
  const router = useRouter()
  const [showAddClient, setShowAddClient] = useState(false)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'pending' | 'inactive'>('all')
  
  // Form states
  const [clientName, setClientName] = useState('')
  const [email, setEmail] = useState('')
  const [wallet, setWallet] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')

  // Mock clients data - replace with actual API call
  const [clients, setClients] = useState<Client[]>([
    { 
      wallet: '0x742d35Cc6634C0532925a3b844Bc9e7595f35c4',
      name: 'Acme Corp SA',
      email: 'finance@acmecorp.za',
      totalPaid: 18500,
      activeInvoices: 2,
      completedInvoices: 4,
      lastPayment: '2026-01-15',
      status: 'active'
    },
    { 
      wallet: '0x89abcdef1234567890abcdef1234567890abcdef',
      name: 'TechHub Kenya',
      email: 'payments@techhub.ke',
      totalPaid: 32000,
      activeInvoices: 1,
      completedInvoices: 7,
      lastPayment: '2026-01-14',
      status: 'active'
    },
    { 
      wallet: '0x45ef78gh1234567890abcdef1234567890abcdef',
      name: 'DesignCo Ghana',
      email: 'info@designco.gh',
      totalPaid: 12300,
      activeInvoices: 0,
      completedInvoices: 3,
      lastPayment: '2026-01-10',
      status: 'inactive'
    },
    { 
      wallet: '0x1234567890abcdef1234567890abcdef12345678',
      name: 'Startup Nigeria',
      email: 'ceo@startup.ng',
      totalPaid: 0,
      activeInvoices: 1,
      completedInvoices: 0,
      lastPayment: 'N/A',
      status: 'pending'
    },
  ])

  useEffect(() => {
    if (!isConnected) router.push('/')
  }, [isConnected, router])

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const newClient: Client = {
      wallet: wallet || `0x${Math.random().toString(16).slice(2, 42)}`,
      name: clientName,
      email,
      totalPaid: 0,
      activeInvoices: 0,
      completedInvoices: 0,
      lastPayment: 'N/A',
      status: 'pending'
    }

    setClients([...clients, newClient])
    setShowAddClient(false)
    setClientName('')
    setEmail('')
    setWallet('')

    // Show success message
    alert(`✅ Client "${clientName}" added successfully!`)
  }

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault()
    // Send invite email logic
    alert(`📧 Invite sent to ${inviteEmail}`)
    setShowInviteModal(false)
    setInviteEmail('')
  }

  const filteredClients = clients
    .filter(client => filterStatus === 'all' || client.status === filterStatus)
    .filter(client => 
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.wallet.toLowerCase().includes(searchTerm.toLowerCase())
    )

  const stats = {
    totalClients: clients.length,
    activeClients: clients.filter(c => c.status === 'active').length,
    totalRevenue: clients.reduce((sum, c) => sum + c.totalPaid, 0),
    pendingClients: clients.filter(c => c.status === 'pending').length
  }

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
              <Link href="/business/clients" className="text-green-400 font-medium">Clients</Link>
              <Link href="/business/reports" className="text-gray-300 hover:text-white">Reports</Link>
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
            <h1 className="text-3xl font-bold text-white mb-2">Client Management</h1>
            <p className="text-gray-400">Manage relationships and track payments</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowInviteModal(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
            >
              <Mail className="w-5 h-5" />
              Invite Client
            </button>
            <button
              onClick={() => setShowAddClient(true)}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Client
            </button>
          </div>
        </div>

        {/* Add Client Form */}
        {showAddClient && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-white/10 rounded-lg p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-white mb-6">Add New Client</h2>
              <form onSubmit={handleAddClient} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Acme Corp Ltd"
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="finance@client.com"
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Wallet Address (Optional)
                  </label>
                  <input
                    type="text"
                    value={wallet}
                    onChange={(e) => setWallet(e.target.value)}
                    placeholder="0x..."
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
                  />
                  <p className="text-xs text-gray-400 mt-2">
                    If empty, client will be prompted to connect their wallet
                  </p>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    Add Client
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddClient(false)}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Invite Modal */}
        {showInviteModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-white/10 rounded-lg p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-white mb-6">Invite Client to AfriTrade</h2>
              <form onSubmit={handleSendInvite} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Client Email
                  </label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="client@company.com"
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4">
                  <p className="text-sm text-blue-300">
                    💡 They'll receive an email with instructions to:
                  </p>
                  <ul className="text-sm text-gray-300 mt-2 space-y-1">
                    <li>• Connect their wallet</li>
                    <li>• View & fund invoices</li>
                    <li>• Release milestone payments</li>
                  </ul>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    Send Invite
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInviteModal(false)}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Clients</span>
              <Users className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.totalClients}</div>
            <div className="text-sm text-green-400">{stats.activeClients} active</div>
          </div>

          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Revenue</span>
              <DollarSign className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              ${stats.totalRevenue.toLocaleString()}
            </div>
            <div className="text-sm text-blue-400">From all clients</div>
          </div>

          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Active Deals</span>
              <TrendingUp className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {clients.reduce((sum, c) => sum + c.activeInvoices, 0)}
            </div>
            <div className="text-sm text-purple-400">In progress</div>
          </div>

          <div className="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Pending</span>
              <Clock className="w-5 h-5 text-yellow-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.pendingClients}</div>
            <div className="text-sm text-yellow-400">Awaiting first payment</div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, or wallet..."
                className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'active', 'pending', 'inactive'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                    filterStatus === status
                      ? 'bg-green-500 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Clients Table */}
        <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-white">
              All Clients ({filteredClients.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Client</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Total Paid</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Invoices</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Last Payment</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredClients.map((client, idx) => (
                  <tr key={idx} className="hover:bg-white/5">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-white font-medium">{client.name}</div>
                        <div className="text-xs text-gray-400 font-mono">
                          {client.wallet.slice(0, 10)}...{client.wallet.slice(-8)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <Mail className="w-4 h-4" />
                        {client.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-white font-medium">
                      ${client.totalPaid.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      <div className="text-sm">
                        <div>{client.completedInvoices} completed</div>
                        <div className="text-yellow-400">{client.activeInvoices} active</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        client.status === 'active' ? 'bg-green-500/20 text-green-400' :
                        client.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {client.status === 'active' && <CheckCircle className="w-3 h-3 inline mr-1" />}
                        {client.status === 'pending' && <Clock className="w-3 h-3 inline mr-1" />}
                        {client.status === 'inactive' && <XCircle className="w-3 h-3 inline mr-1" />}
                        {client.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm">
                      {client.lastPayment}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/create?client=${client.wallet}`}
                          className="text-green-400 hover:text-green-300 text-sm font-medium"
                        >
                          New Invoice
                        </Link>
                        <button
                          onClick={() => setSelectedClient(client)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredClients.length === 0 && (
          <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 p-12 text-center">
            <Users className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No clients found</h3>
            <p className="text-gray-400 mb-6">
              {searchTerm ? 'Try adjusting your search' : 'Add your first client to get started'}
            </p>
            <button
              onClick={() => setShowAddClient(true)}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold"
            >
              Add First Client
            </button>
          </div>
        )}

        {/* Tips */}
        <div className="mt-8 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg p-6 border border-blue-500/30">
          <h3 className="text-lg font-semibold text-white mb-3">💡 Client Management Tips</h3>
          <ul className="text-sm text-gray-300 space-y-2">
            <li>• Use email invites to onboard clients who don't have Web3 wallets yet</li>
            <li>• Track client payment history to identify your top relationships</li>
            <li>• Set up recurring invoices for regular clients (coming soon)</li>
            <li>• Export client data for CRM integration via Reports page</li>
          </ul>
        </div>
      </main>
    </div>
  )
}