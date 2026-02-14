import React, { useState } from 'react'
import { Search, ArrowRight, ShieldCheck, AlertTriangle, CheckCircle2, XCircle, ExternalLink, Calendar, Loader2, BarChart3, Building2 } from 'lucide-react'

export default function ResearchTab() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleSearch = async (searchQuery) => {
    const q = searchQuery || query
    if (!q.trim()) return

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:8000') + '/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to complete research analysis.')
      }
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getVerdictBadge = (verdict) => {
    switch (verdict?.toLowerCase()) {
      case 'strong':
        return <span className="px-3 py-1 rounded-full bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30 font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5" /><span>Strong</span></span>
      case 'mixed':
        return <span className="px-3 py-1 rounded-full bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5"><AlertTriangle className="w-3.5 h-3.5" /><span>Mixed</span></span>
      case 'weak':
        return <span className="px-3 py-1 rounded-full bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/30 font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5"><XCircle className="w-3.5 h-3.5" /><span>Weak</span></span>
      default:
        return <span className="px-3 py-1 rounded-full bg-gray-800 text-gray-300 border border-gray-700 font-bold text-xs uppercase tracking-wider">Not enough data</span>
    }
  }

  return (
    <div className="space-y-8 pb-12">
      {!result && !loading && (
        <div className="max-w-3xl mx-auto text-center py-16 px-4">
          <h2 className="font-serif italic text-4xl md:text-5xl font-bold text-gray-100 mb-4 tracking-tight">
            Indian Equity <span className="text-[#d4af37] not-italic font-serif">Analyst</span>
          </h2>
          <p className="text-gray-400 text-sm md:text-base mb-8 max-w-xl mx-auto">
            Comprehensive due diligence, verified financials, and risk analysis grounded in real NSE/BSE data.
          </p>

          <div className="flex items-center bg-[#121216] border border-[#232329] rounded-2xl p-2 shadow-2xl focus-within:border-[#d4af37]/60 transition-all">
            <span className="pl-4 text-[#d4af37] font-mono text-sm">&gt;</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Enter company name or ticker..."
              className="flex-1 bg-transparent px-3 py-3 text-gray-100 placeholder-gray-500 font-mono text-sm focus:outline-none"
            />
            <button
              onClick={() => handleSearch()}
              className="bg-[#d4af37] hover:bg-[#e5c558] text-[#0a0a0c] font-bold px-6 py-3 rounded-xl flex items-center space-x-2 transition-all shadow-md text-sm"
            >
              <span>Analyze</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <span className="text-xs text-gray-500 font-mono">Quick Snapshot:</span>
            {['RELIANCE', 'TCS', 'HDFCBANK', 'INFY'].map((ticker) => (
              <button
                key={ticker}
                onClick={() => {
                  setQuery(ticker)
                  handleSearch(ticker)
                }}
                className="bg-[#121216] hover:bg-[#1a1a22] border border-[#232329] hover:border-[#d4af37]/40 text-gray-300 font-mono text-xs px-3.5 py-1.5 rounded-lg transition-all"
              >
                {ticker}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="max-w-4xl mx-auto py-20 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#121216] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] mx-auto shadow-inner animate-pulse">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <div className="space-y-2">
            <h3 className="font-serif italic text-2xl font-bold text-gray-200">Running Multi-Agent Research...</h3>
            <p className="text-xs font-mono text-gray-400">Confirming company identity, fetching financials & risks...</p>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="max-w-2xl mx-auto bg-[#121216] border border-[#ef4444]/40 rounded-2xl p-6 text-center space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-[#ef4444]/15 border border-[#ef4444]/30 flex items-center justify-center text-[#ef4444] mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-100">Research Analysis Failed</h3>
          <p className="text-sm font-mono text-gray-400 bg-[#0a0a0c] p-3 rounded-xl border border-[#232329] text-left">{error}</p>
          <button
            onClick={() => setResult(null)}
            className="bg-[#232329] hover:bg-[#2e2e38] text-gray-200 font-medium px-5 py-2 rounded-xl text-sm transition-all"
          >
            Try Another Search
          </button>
        </div>
      )}

      {result && !loading && (
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="bg-[#121216] border border-[#232329] rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#d4af37]/5 rounded-bl-full pointer-events-none"></div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-xl bg-[#0a0a0c] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-3">
                    <h2 className="font-serif italic text-2xl md:text-3xl font-bold text-gray-100">{result.company_name}</h2>
                    <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#0a0a0c] text-[#d4af37] border border-[#232329]">{result.ticker} ({result.exchange})</span>
                  </div>
                  <p className="text-xs text-gray-400 font-mono mt-1">Sector: <span className="text-gray-200">{result.sector}</span></p>
                </div>
              </div>
              <div className="flex items-center space-x-4 bg-[#0a0a0c] p-3 rounded-xl border border-[#232329]">
                <div>
                  <div className="text-[10px] uppercase font-mono text-gray-500">Python Score</div>
                  <div className="font-mono text-lg font-bold text-[#d4af37]">{result.score} / 100</div>
                </div>
                <div className="border-l border-[#232329] pl-4">
                  <div className="text-[10px] uppercase font-mono text-gray-500 mb-1">Verdict</div>
                  {getVerdictBadge(result.verdict)}
                </div>
              </div>
            </div>

            <p className="text-gray-300 text-sm md:text-base leading-relaxed bg-[#0a0a0c] p-4 rounded-xl border border-[#232329]">
              {result.overview}
            </p>

            <div className="mt-4 flex items-center justify-between text-xs font-mono text-gray-500 pt-2 border-t border-[#232329]">
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-[#10b981]" />
                <span>Compliance Verified: No recommendations or target prices</span>
              </div>
              <div>Grounding: {result.verified_sources?.length || 0} sources</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#121216] border border-[#232329] rounded-2xl p-6 shadow-xl">
              <h3 className="font-serif italic text-xl font-bold text-gray-100 mb-4 flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]"></span>
                <span>3 Key Positives</span>
              </h3>
              <ul className="space-y-3">
                {result.top_positives?.map((pos, idx) => (
                  <li key={idx} className="flex items-start space-x-3 bg-[#0a0a0c] p-3.5 rounded-xl border border-[#232329] text-sm text-gray-300">
                    <span className="text-[#10b981] font-mono font-bold mt-0.5">0{idx+1}</span>
                    <span className="leading-relaxed">{pos}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#121216] border border-[#232329] rounded-2xl p-6 shadow-xl">
              <h3 className="font-serif italic text-xl font-bold text-gray-100 mb-4 flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]"></span>
                <span>3 Key Concerns</span>
              </h3>
              <ul className="space-y-3">
                {result.top_concerns?.map((con, idx) => (
                  <li key={idx} className="flex items-start space-x-3 bg-[#0a0a0c] p-3.5 rounded-xl border border-[#232329] text-sm text-gray-300">
                    <span className="text-[#ef4444] font-mono font-bold mt-0.5">0{idx+1}</span>
                    <span className="leading-relaxed">{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-[#121216] border border-[#232329] rounded-2xl p-6 shadow-xl">
            <h3 className="font-serif italic text-xl font-bold text-gray-100 mb-4 flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-[#d4af37]" />
              <span>Extracted Financial Metrics</span>
            </h3>
            {result.structured_metrics && result.structured_metrics.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-[#232329]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0a0a0c] border-b border-[#232329] text-xs font-mono text-gray-400">
                      <th className="p-3.5 font-semibold">Metric Name</th>
                      <th className="p-3.5 font-semibold">Value</th>
                      <th className="p-3.5 font-semibold">Period</th>
                      <th className="p-3.5 font-semibold">Date</th>
                      <th className="p-3.5 font-semibold">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#232329] text-sm font-mono">
                    {result.structured_metrics.map((m, idx) => (
                      <tr key={idx} className="hover:bg-[#0a0a0c]/50 transition-colors">
                        <td className="p-3.5 text-gray-200 font-medium">{m.metric_name}</td>
                        <td className="p-3.5 text-[#d4af37] font-bold">{m.value}</td>
                        <td className="p-3.5 text-gray-400">{m.period}</td>
                        <td className="p-3.5 text-gray-400">{m.date}</td>
                        <td className="p-3.5">
                          {m.source_url ? (
                            <a href={m.source_url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex items-center space-x-1 text-xs">
                              <span>Link</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-gray-600">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-xs font-mono text-gray-500 bg-[#0a0a0c] p-4 rounded-xl border border-[#232329]">
                No structured financial metrics extracted for this query.
              </div>
            )}
          </div>

          <div className="bg-[#121216] border border-[#232329] rounded-2xl p-6 shadow-xl">
            <h3 className="font-serif italic text-xl font-bold text-gray-100 mb-4 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-[#d4af37]" />
              <span>Verified Sources & Grounding</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.verified_sources?.map((src, idx) => {
                let domain = src.url
                try {
                  domain = new URL(src.url).hostname
                } catch (e) {}
                return (
                  <a
                    key={idx}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between bg-[#0a0a0c] p-3.5 rounded-xl border border-[#232329] hover:border-[#d4af37]/40 transition-all group"
                  >
                    <div className="flex items-center space-x-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-lg bg-[#121216] border border-[#232329] flex items-center justify-center text-gray-400 shrink-0 group-hover:text-[#d4af37] transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-mono font-medium text-gray-200 truncate group-hover:text-[#d4af37] transition-colors">{domain}</div>
                        <div className="text-[10px] font-mono text-gray-500 truncate">{src.url}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-gray-400 shrink-0 ml-3">{src.date || 'Verified'}</span>
                  </a>
                )
              })}
            </div>
          </div>

          <div className="text-center pt-4">
            <button
              onClick={() => setResult(null)}
              className="bg-[#121216] hover:bg-[#1a1a22] border border-[#232329] hover:border-[#d4af37]/40 text-gray-300 font-medium px-6 py-2.5 rounded-xl text-sm transition-all shadow-md"
            >
              Analyze Another Company
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
