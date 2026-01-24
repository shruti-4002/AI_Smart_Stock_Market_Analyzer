import React from 'react'
import { Sparkles, Search, FileText } from 'lucide-react'

export default function Navbar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'research', label: 'Research', Icon: Search },
    { id: 'ipo', label: 'IPO Document', Icon: FileText },
  ]

  return (
    <header className="border-b border-[#232329] bg-[#0a0a0c]/95 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('research')}
          className="flex items-center space-x-3 text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#121216] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] shadow-inner group-hover:border-[#d4af37] transition-colors">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="font-serif italic text-lg md:text-xl font-bold text-[#d4af37] leading-tight">
              BharatEquity Due Diligence
            </div>
            <div className="text-[11px] font-mono text-gray-400">
              Indian Stock Research &amp; Compliance Assistant
            </div>
          </div>
        </button>

        <nav className="flex items-center gap-1.5 bg-[#121216] border border-[#232329] p-1.5 rounded-2xl">
          {navItems.map(({ id, label, Icon }) => {
            const isActive = activeTab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-mono transition-all ${
                  isActive
                    ? 'bg-[#1a1a20] text-[#d4af37] border border-[#d4af37]/50 shadow-sm'
                    : 'text-gray-400 hover:text-gray-200 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}