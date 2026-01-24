import uuid
import io
import chromadb
from pypdf import PdfReader
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field
from app.config import settings

chroma_client = chromadb.Client()

class IpoAnalysisResult(BaseModel):
    business_summary: str = Field(..., description="Business summary with exact [Page X] citations.")
    key_risks: str = Field(..., description="Key risks with exact [Page X] citations.")
    debt_and_financials: str = Field(..., description="Debt & financials with exact [Page X] citations.")
    use_of_ipo_proceeds: str = Field(..., description="Use of IPO proceeds with exact [Page X] citations.")

class IpoAnswerResult(BaseModel):
    answer: str = Field(..., description="Answer grounded in retrieved chunks with exact [Page X] citations.")

def upload_and_analyze_ipo(file_bytes: bytes, filename: str) -> dict:
    doc_id = f"ipo_{uuid.uuid4().hex[:8]}"
    reader = PdfReader(io.BytesIO(file_bytes))
    documents, metadatas, ids = [], [], []
    
    chunk_counter = 0
    for page_idx, page in enumerate(reader.pages):
        page_num = page_idx + 1
        text = page.extract_text() or ""
        for i in range(0, len(text), 1000):
            chunk_text = text[i:i+1000].strip()
            if chunk_text:
                documents.append(chunk_text)
                metadatas.append({"page_number": page_num, "filename": filename})
                ids.append(f"{doc_id}_p{page_num}_c{chunk_counter}")
                chunk_counter += 1

    if not documents:
        raise ValueError("Could not extract any text from the uploaded PDF document.")

    collection = chroma_client.get_or_create_collection(name=doc_id)
    collection.add(documents=documents, metadatas=metadatas, ids=ids)

    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=settings.GEMINI_API_KEY, temperature=0.1)
    structured_llm = llm.with_structured_output(IpoAnalysisResult)

    def get_ctx(query_str: str) -> str:
        res = collection.query(query_texts=[query_str], n_results=min(5, len(documents)))
        docs, metas = res.get("documents", [[]])[0], res.get("metadatas", [[]])[0]
        return "\n\n".join([f"[Page {m.get('page_number', 1)}] {d}" for d, m in zip(docs, metas)])

    prompt = f"""
Analyze the provided IPO DRHP excerpts and generate a structured analysis.
Every claim must include exact page citations like [Page X]. If missing, output "Not found in uploaded document."

--- BUSINESS ---
{get_ctx("business model products services operations overview")}
--- RISKS ---
{get_ctx("key risks threat litigation promoter issues risk factors")}
--- FINANCIALS ---
{get_ctx("debt revenue profit financial statements balance sheet")}
--- PROCEEDS ---
{get_ctx("use of IPO proceeds objects of the issue")}
"""
    result = structured_llm.invoke(prompt)
    return {
        "doc_id": doc_id, "filename": filename, "total_pages": len(reader.pages),
        "business_summary": result.business_summary, "key_risks": result.key_risks,
        "debt_and_financials": result.debt_and_financials, "use_of_ipo_proceeds": result.use_of_ipo_proceeds
    }

def ask_ipo_question(doc_id: str, question: str) -> str:
    try:
        collection = chroma_client.get_collection(name=doc_id)
    except Exception:
        raise ValueError("IPO document session expired or not found. Please re-upload.")

    res = collection.query(query_texts=[question], n_results=5)
    docs, metas = res.get("documents", [[]])[0], res.get("metadatas", [[]])[0]
    if not docs:
        return "This information is not mentioned in the uploaded IPO document."

    full_ctx = "\n\n".join([f"[Page {m.get('page_number', 1)}] {d}" for d, m in zip(docs, metas)])
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=settings.GEMINI_API_KEY, temperature=0.1)
    structured_llm = llm.with_structured_output(IpoAnswerResult)

    prompt = f"""
Answer strictly using the context chunks. Every claim must include exact [Page X].
If absent, return exactly: "This information is not mentioned in the uploaded IPO document."
Context:\n{full_ctx}\nQuestion: {question}
"""
    ans = structured_llm.invoke(prompt)
    if not ans or not ans.answer or "not mentioned" in ans.answer.lower():
        return "This information is not mentioned in the uploaded IPO document."
    return ans.answer
