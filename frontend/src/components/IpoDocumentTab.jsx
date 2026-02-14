import React, { useState, useEffect } from 'react'
import {
  Upload,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  ArrowRight,
  ExternalLink,
  Loader2,
  RefreshCw
} from 'lucide-react'

export default function TipCheckerTab() {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState(null)

  const [companyName, setCompanyName] = useState('')
  const [ticker, setTicker] = useState('')
  const [claims, setClaims] = useState([])
  const [scamFlags, setScamFlags] = useState([])
  const [newClaimText, setNewClaimText] = useState('')

  const [verificationResults, setVerificationResults] = useState(null)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleFileChange = (e) => {
    const selected = e.target.files[0]
    if (selected) {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setFile(selected)
      setPreviewUrl(URL.createObjectURL(selected))
      setVerificationResults(null)
      setError(null)
    }
  }

  const handleUploadAndExtract = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    setVerificationResults(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:8000') + '/tip-check/extract', {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Failed to extract tip.')

      setCompanyName(data.company_name || 'Unknown Company')
      setTicker(data.ticker || '')
      setClaims(data.extracted_claims || [])
      setScamFlags(data.scam_flags || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(null)
    setPreviewUrl(null)
    setCompanyName('')
    setTicker('')
    setClaims([])
    setScamFlags([])
    setVerificationResults(null)
    setError(null)
  }

  const hasExtractedData = claims.length > 0 || scamFlags.length > 0

  return (
    <div className="space-y-8 pb-12 max-w-5xl mx-auto">
      <div className="text-center">
        <h2 className="font-serif italic text-3xl md:text-4xl font-bold text-gray-100 mb-2">
          Tip Checker
        </h2>
        <p className="text-gray-400 text-sm max-w-xl mx-auto">
          Upload screenshots to detect manipulation patterns &amp; verify claims.
        </p>
      </div>

      {!hasExtractedData && !loading && (
        <div className="bg-[#121216] border border-[#232329] rounded-2xl p-8 shadow-xl text-center space-y-6">
          <div className="border-2 border-dashed border-[#232329] hover:border-[#d4af37]/50 rounded-2xl p-8 transition-all bg-[#0a0a0c] relative">
            <input
              type="file"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="space-y-4 pointer-events-none">
              <div className="w-14 h-14 rounded-2xl bg-[#121216] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] mx-auto shadow-inner">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-medium text-gray-200 text-base">
                  Drop tip screenshot here
                </h3>
                <p className="text-xs text-gray-500 font-mono mt-1">
                  Supports PNG, JPG, WEBP
                </p>
              </div>
            </div>
          </div>

          {previewUrl && (
            <div className="space-y-4">
              <div className="relative inline-block max-w-xs mx-auto rounded-xl overflow-hidden border border-[#232329] shadow-md">
                <img
                  src={previewUrl}
                  alt="Tip Preview"
                  className="max-h-60 object-contain mx-auto"
                />
              </div>
              <div>
                <button
                  onClick={handleUploadAndExtract}
                  className="bg-[#d4af37] hover:bg-[#e5c558] text-[#0a0a0c] font-bold px-8 py-3 rounded-xl flex items-center space-x-2 mx-auto transition-all shadow-md text-sm"
                >
                  <span>Analyze Screenshot</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {loading && (
        <div className="bg-[#121216] border border-[#232329] rounded-2xl p-16 text-center space-y-6 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-[#0a0a0c] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] mx-auto shadow-inner animate-pulse">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <div className="space-y-2">
            <h3 className="font-serif italic text-2xl font-bold text-gray-200">
              Extracting Tip &amp; Scam Flags...
            </h3>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="bg-[#121216] border border-[#ef4444]/40 rounded-2xl p-6 text-center space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-[#ef4444]/15 border border-[#ef4444]/30 flex items-center justify-center text-[#ef4444] mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-100">Operation Failed</h3>
          <p className="text-sm font-mono text-gray-400 bg-[#0a0a0c] p-3 rounded-xl border border-[#232329] text-left">
            {error}
          </p>
          <button
            onClick={() => setError(null)}
            className="bg-[#232329] hover:bg-[#2e2e38] text-gray-200 font-medium px-5 py-2 rounded-xl text-sm transition-all"
          >
            Dismiss
          </button>
        </div>
      )}

      {hasExtractedData && !loading && (
        <div className="space-y-6">
          {scamFlags && scamFlags.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-serif italic text-lg font-bold text-[#ef4444] flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5" />
                <span>
                  Detected Manipulation &amp; Scam Patterns ({scamFlags.length})
                </span>
              </h3>
              {scamFlags.map((flag, idx) => (
                <div
                  key={idx}
                  className="bg-[#ef4444]/10 border border-[#ef4444]/40 rounded-2xl p-5 flex items-start space-x-4 shadow-lg"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#ef4444]/20 border border-[#ef4444]/40 flex items-center justify-center text-[#ef4444] shrink-0 mt-0.5">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-xs uppercase font-mono px-2.5 py-0.5 rounded bg-[#ef4444]/20 text-[#ef4444] border border-[#ef4444]/30">
                        {flag.category}
                      </span>
                      <span className="font-mono text-xs text-gray-400">
                        Matched Phrase: &ldquo;{flag.matched_phrase}&rdquo;
                      </span>
                    </div>
                    <p className="text-sm text-gray-200 pt-1 leading-relaxed">
                      {flag.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-[#121216] border border-[#232329] rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#232329] pb-4">
              <h3 className="font-serif italic text-xl font-bold text-gray-100">
                Review &amp; Edit Extracted Claims
              </h3>
              <button
                onClick={handleReset}
                className="flex items-center space-x-1.5 text-xs font-mono text-gray-400 hover:text-gray-200 bg-[#0a0a0c] px-3 py-1.5 rounded-lg border border-[#232329] transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Upload New</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1.5">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-[#232329] rounded-xl px-4 py-2.5 text-gray-100 font-mono text-sm focus:outline-none focus:border-[#d4af37]/60"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1.5">
                  Ticker (Optional)
                </label>
                <input
                  type="text"
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-[#232329] rounded-xl px-4 py-2.5 text-gray-100 font-mono text-sm focus:outline-none focus:border-[#d4af37]/60"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-mono text-gray-400">
                Extracted Claims ({claims.length})
              </label>
              {claims.map((claim, idx) => (
                <div
                  key={idx}
                  className="flex items-center space-x-3 bg-[#0a0a0c] p-2.5 rounded-xl border border-[#232329]"
                >
                  <span className="font-mono text-xs text-[#d4af37] font-bold pl-2">
                    0{idx + 1}
                  </span>
                  <input
                    type="text"
                    value={claim}
                    onChange={(e) => {
                      const updated = [...claims]
                      updated[idx] = e.target.value
                      setClaims(updated)
                    }}
                    className="flex-1 bg-transparent text-sm text-gray-200 font-mono focus:outline-none px-2"
                  />
                  <button
                    onClick={() => setClaims(claims.filter((_, i) => i !== idx))}
                    className="p-2 text-gray-500 hover:text-[#ef4444] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newClaimText}
                  onChange={(e) => setNewClaimText(e.target.value)}
                  placeholder="Add another claim to verify..."
                  className="flex-1 bg-[#0a0a0c] border border-[#232329] rounded-xl px-4 py-2 text-gray-200 font-mono text-sm focus:outline-none focus:border-[#d4af37]/60"
                />
                <button
                  onClick={() => {
                    if (newClaimText.trim()) {
                      setClaims([...claims, newClaimText.trim()])
                      setNewClaimText('')
                    }
                  }}
                  className="bg-[#232329] hover:bg-[#2e2e38] text-gray-200 font-medium px-4 py-2 rounded-xl text-sm flex items-center space-x-1 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={async () => {
                  setVerifying(true)
                  setError(null)
                  try {
                    const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:8000') + '/tip-check/verify', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        company_name: companyName || 'Unknown',
                        claims
                      })
                    })
                    const data = await res.json()
                    if (!res.ok) throw new Error(data.detail || 'Failed to verify claims.')
                    setVerificationResults(data.results || [])
                  } catch (err) {
                    setError(err.message)
                  } finally {
                    setVerifying(false)
                  }
                }}
                disabled={verifying || claims.length === 0}
                className="w-full bg-[#d4af37] hover:bg-[#e5c558] disabled:opacity-50 text-[#0a0a0c] font-bold py-3.5 rounded-xl flex items-center justify-center space-x-2 transition-all shadow-md text-sm"
              >
                {verifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Claims against Live Evidence...</span>
                  </>
                ) : (
                  <>
                    <span>Verify Claims &rarr;</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {verificationResults && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif italic text-2xl font-bold text-gray-100">
              Verification Results
            </h3>
            <span className="text-xs font-mono text-gray-400">
              {verificationResults.length} Claim
              {verificationResults.length === 1 ? '' : 's'} Checked
            </span>
          </div>

          <div className="space-y-4">
            {verificationResults.map((item, idx) => {
              const statusLower = (item.status || '').toLowerCase()
              const isSupported = statusLower === 'supported'
              const isNotSupported = statusLower === 'not supported'

              const badgeStyle = isSupported
                ? 'bg-[#10b981]/15 text-[#10b981] border-[#10b981]/40'
                : isNotSupported
                ? 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/40'
                : 'bg-[#d4af37]/15 text-[#d4af37] border-[#d4af37]/40'

              return (
                <div
                  key={idx}
                  className="bg-[#121216] border border-[#232329] rounded-2xl p-6 shadow-xl space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      <span className="font-mono text-xs text-[#d4af37] font-bold">
                        CLAIM 0{idx + 1}
                      </span>
                      <p className="text-base font-medium text-gray-100 leading-snug">
                        {item.claim}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border font-mono text-xs font-semibold shrink-0 ${badgeStyle}`}
                    >
                      {isSupported ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : isNotSupported ? (
                        <XCircle className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>{item.status || 'Cannot verify'}</span>
                    </span>
                  </div>

                  <p className="text-sm text-gray-300 leading-relaxed bg-[#0a0a0c] p-4 rounded-xl border border-[#232329]">
                    {item.explanation}
                  </p>

                  {item.sources && item.sources.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <span className="block text-xs font-mono text-gray-400">
                        Verified Sources
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {item.sources.map((src, sIdx) => (
                          <a
                            key={sIdx}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#0a0a0c] border border-[#232329] hover:border-[#d4af37]/60 text-xs text-gray-300 font-mono transition-colors"
                          >
                            <span className="truncate max-w-[240px]">
                              {src.title || src.url}
                            </span>
                            {src.date && (
                              <span className="text-gray-500">({src.date})</span>
                            )}
                            <ExternalLink className="w-3 h-3 text-[#d4af37] shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}