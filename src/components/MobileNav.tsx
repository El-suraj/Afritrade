'use client'

import { useState } from 'react'
import { Menu, X, Home, Users, FileText, Plus } from 'lucide-react'
import Link from 'next/link'

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false)

  const navItems = [
    { href: '/business/dashboard', icon: Home, label: 'Dashboard' },
    { href: '/business/clients', icon: Users, label: 'Clients' },
    { href: '/business/reports', icon: FileText, label: 'Reports' },
    { href: '/create', icon: Plus, label: 'New Invoice' }
  ]

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden text-white p-2 hover:bg-white/10 rounded-lg"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed top-16 left-0 right-0 bg-slate-900 border-b border-white/10 z-50 p-6 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-white hover:text-green-400 hover:bg-white/5 p-3 rounded-lg transition-colors"
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}