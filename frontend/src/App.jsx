import React, { useState } from 'react'
import TickerBar from './components/TickerBar'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ResearchTab from './components/ResearchTab'
import TipCheckerTab from './components/TipCheckerTab'
import IpoDocumentTab from './components/IpoDocumentTab'

export default function App() {
  const [activeTab, setActiveTab] = useState('research')

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-gray-100 flex flex-col font-sans selection:bg-[#d4af37]/30 selection:text-gray-100">
      <TickerBar />
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'research' && <ResearchTab />}
        {activeTab === 'tip-check' && <TipCheckerTab />}
        {activeTab === 'ipo' && <IpoDocumentTab />}
      </main>

      <Footer />
    </div>
  )
}

