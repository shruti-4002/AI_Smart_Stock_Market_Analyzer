import React, { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

export default function TickerBar() {
  const [tickers, setTickers] = useState([
    { symbol: "NIFTY 50", name: "NIFTY 50", price: 23450.20, change_pct: 0.85 },
    { symbol: "SENSEX", name: "SENSEX", price: 77200.50, change_pct: 0.92 },
    { symbol: "RELIANCE", name: "Reliance Industries", price: 2950.40, change_pct: 1.45 },
    { symbol: "TCS", name: "Tata Consultancy Services", price: 4120.10, change_pct: -0.42 },
    { symbol: "HDFCBANK", name: "HDFC Bank", price: 1680.75, change_pct: 0.65 },
    { symbol: "INFY", name: "Infosys", price: 1890.30, change_pct: -0.15 },
  ])

  useEffect(() => {
    fetch((import.meta.env.VITE_API_URL || 'http://localhost:8000') + '/ticker')
      .then(res => res.json())
      .then(data => {
        if (data && data.tickers && data.tickers.length > 0) {
          setTickers(data.tickers)
        }
      })
      .catch(err => console.error("Failed to fetch live tickers:", err))
  }, [])

  return (
    <div className="w-full bg-[#070709] border-b border-[#232329] overflow-hidden py-2.5 relative">
      <div className="flex animate-marquee whitespace-nowrap hover:[animation-play-state:paused]">
        {[...tickers, ...tickers].map((item, idx) => {
          const isPositive = item.change_pct >= 0
          return (
            <div key={idx} className="flex items-center space-x-3 px-6 border-r border-[#232329]/60 font-mono text-xs">
              <span className="text-gray-300 font-bold">{item.symbol}</span>
              <span className="text-gray-400">₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              <span className={`flex items-center space-x-0.5 font-medium ${isPositive ? 'text-[#10b981]' : 'text-[#ef4444]'}`}>
                {isPositive ? <TrendingUp className="w-3.5 h-3.5 inline" /> : <TrendingDown className="w-3.5 h-3.5 inline" />}
                <span>{isPositive ? '+' : ''}{item.change_pct.toFixed(2)}%</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
