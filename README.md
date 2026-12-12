# 📈 Live Demo: [https://bharatequity-inky.vercel.app](https://bharatequity-inky.vercel.app)
# BharatEquity — AI Indian Stock Research & Due Diligence Assistant

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://bharatequity-inky.vercel.app)
[![Python](https://img.shields.io/badge/Python-3.11+-blue?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)

BharatEquity is an agentic AI-powered financial research and due diligence assistant tailored for the Indian stock market. Built with **LangGraph**, **FastAPI**, **Google Gemini**, and **ChromaDB**, it synthesizes real-time market intelligence, performs source-grounded Retrieval-Augmented Generation (RAG) on IPO DRHP filings, and verifies viral stock tips using OCR and reliable financial data.

---

## Key Features

- **Agentic Stock Research Workflow:** Orchestrates multi-step financial research using **LangGraph** and **Tavily Search** to aggregate company fundamentals, recent news, and market sentiment.
- **RAG-Based IPO DRHP Analysis:** Ingests and indexes Draft Red Herring Prospectus (DRHP) documents into **ChromaDB**, enabling investors to query risk factors, financials, and business models with source-backed citations.
- **OCR Stock Tip & Claim Verifier:** Extracts text from social media screenshots or forwarded stock tips via OCR and cross-checks claims against verified market data to flag misleading or unsubstantiated advice.
- **Interactive Research Dashboard:** Responsive **React + Vite + Tailwind CSS** interface for querying stocks, inspecting IPO filings, and reviewing structured due diligence reports.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js, Vite, Tailwind CSS |
| **Backend** | Python, FastAPI, Pydantic |
| **AI & Agent Orchestration** | LangGraph, LangChain, Google Gemini 2.5 Flash |
| **Vector Store & Retrieval** | ChromaDB, RAG Pipeline |
| **Search & Data Enrichment** | Tavily Search API, OCR Processing |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## Architecture Overview

1. **Query Routing (LangGraph):** Incoming user queries are routed across specialized agent nodes for live market search, DRHP document retrieval, or claim verification.
2. **Document Indexing (ChromaDB):** IPO DRHP PDFs are chunked, embedded, and stored in ChromaDB for low-latency semantic retrieval with source grounding.
3. **Real-Time Web Search (Tavily):** Fetches up-to-date Indian equity news, corporate announcements, and financial metrics to supplement LLM reasoning.
4. **API & UI Layer:** FastAPI exposes asynchronous REST endpoints consumed by the React/Vite frontend hosted on Vercel.

---

## Local Setup & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- API keys for **Google Gemini** and **Tavily**

### 1. Clone the Repository
```bash
git clone [https://github.com/shruti-4002/BharatEquity.git](https://github.com/shruti-4002/BharatEquity.git)
cd BharatEquity
