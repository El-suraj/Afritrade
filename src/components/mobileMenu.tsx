'use client'

import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import Link from 'next/link'

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="md:hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-white p-2"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {isOpen && (
        <div className="absolute top-16 left-0 right-0 bg-slate-900 border-b border-white/10 p-6 space-y-4">
          <Link href="/business/dashboard" className="block text-white hover:text-green-400">
            Dashboard
          </Link>
          <Link href="/business/clients" className="block text-white hover:text-green-400">
            Clients
          </Link>
          <Link href="/business/reports" className="block text-white hover:text-green-400">
            Reports
          </Link>
          <Link href="/create" className="block bg-green-500 text-white text-center py-2 rounded-lg">
            New Invoice
          </Link>
        </div>
      )}
    </div>
  )
}