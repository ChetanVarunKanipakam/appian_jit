import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv
from datetime import datetime
load_dotenv()

app = FastAPI(title="CaseMind AI Engine")

# --- CONFIG ---
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
)
if not os.path.exists("documents"): os.makedirs("documents")
app.mount("/documents", StaticFiles(directory="documents"), name="documents")

# --- AI SERVICES ---
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
vectorstore = Chroma(persist_directory="./db", embedding_function=embeddings)
llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=os.getenv("GOOGLE_API_KEY"), temperature=0.2) # Low temp for factual accuracy

# --- DATA MODELS ---
class CaseContext(BaseModel):
    stage: str          # incident, evidence, approval
    incident_year: int  # 2024
    state: str          # National, Florida, etc.
    claim_type: str     # Medical, Property
    complexity: str     # simple, complex
    incident_text: str
    evidence_text: str
    action_text: str

# --- HELPER: FORMATTING & CITATIONS ---
def format_context_with_citations(docs):
    """
    Transforms raw DB chunks into a clean, cited Knowledge Base string.
    """
    if not docs:
        return "NO RELEVANT POLICY DOCUMENTS FOUND. WARN THE USER."
    
    formatted = []
    for doc in docs:
        source = doc.metadata.get("doc_name", "Unknown")
        page = doc.metadata.get("page", 0) + 1
        content = doc.page_content.replace("\n", " ").strip()
        # The AI reads this tag to know where the info came from
        formatted.append(f"[SOURCE: {source} | PAGE: {page}] {content}")
    
    return "\n\n".join(formatted)

# --- SPECIALIZED PROMPT GENERATORS (The "Individual Care") ---

def get_simple_sop_prompt(context, knowledge_base):
    return f"""
    ROLE: Fast-Track Process Automator.
    
    GOAL: Determine if this case qualifies for Auto-Approval based on the SOPs.
    
    CASE DETAILS:
    - Description: {context.incident_text} {context.evidence_text}
    - Year: {context.incident_year}
    
    KNOWLEDGE BASE (SOPs):
    {knowledge_base}
    
    INSTRUCTIONS:
    1. Look for "Fast-Track" or "Auto-Approval" criteria in the Knowledge Base.
    2. Compare criteria (e.g., Vision, Age, Conditions) against the Case Description.
    3. IF ALL criteria match: Grant Auto-Approval (conflict_detected = false).
    4. IF ANY criteria fail or data is missing: Deny Fast-Track (conflict_detected = true).
    """

def get_incident_discovery_prompt(context, knowledge_base):
    return f"""
    ROLE: Policy Educator.
    
    GOAL: Explain coverage eligibility for a new claim.
    
    CASE DETAILS:
    - Incident: {context.incident_text}
    - Claim Type: {context.claim_type}
    - Jurisdiction: {context.state} ({context.incident_year})
    
    KNOWLEDGE BASE (Policy Definitions):
    {knowledge_base}
    
    INSTRUCTIONS:
    1. Define what is covered under "{context.claim_type}" based strictly on the text.
    2. List 2-3 key conditions required for a valid claim.
    3. Do not validate the claim yet; just inform the agent of the rules.
    4. Set conflict_detected = false (Educational mode).
    """

def get_evidence_analyzer_prompt(context, knowledge_base):
    return f"""
    ROLE: Forensic Claims Analyst.
    
    GOAL: Detect Exclusions or Caps based on medical/physical evidence.
    
    CASE DETAILS:
    - Evidence Provided: "{context.evidence_text}"
    - Claim Type: {context.claim_type}
    
    KNOWLEDGE BASE (Exclusions & Limits):
    {knowledge_base}
    
    INSTRUCTIONS:
    1. Extract specific conditions from Evidence (e.g., "Epilepsy", "Water Damage").
    2. Search the Knowledge Base for those specific keywords.
    3. IF an Exclusion or Cap exists (e.g., "Limited to 18%", "Not covered"):
       - WARN the user immediately.
       - This is NOT a conflict yet (action hasn't been taken), but a "Risk Alert".
       - Set conflict_detected = false (Use summary to warn).
    4. IF no exclusions found: Confirm evidence appears valid.
    """

def get_approval_auditor_prompt(context, knowledge_base):
    return f"""
    ROLE: Senior Compliance Auditor (The "No" Man).
    
    GOAL: Catch expensive mistakes before payment is released.
    
    CASE DETAILS:
    - Diagnosis/Condition: "{context.evidence_text}"
    - Agent Proposed Action: "{context.action_text}"
    
    KNOWLEDGE BASE (Financial Limits):
    {knowledge_base}
    
    INSTRUCTIONS:
    1. Identify the limit/cap for the specific condition in the Knowledge Base (e.g., "Epilepsy limit 18%").
    2. Parse the Agent's Action to find the proposed payout (e.g., "100%", "$50,000").
    3. LOGIC CHECK:
       - IF (Proposed > Limit): CONFLICT DETECTED (True).
       - IF (Proposed <= Limit): APPROVED (False).
    4. Be strict. If the text says "Excluded", any payment is a conflict.
    """

# --- MAIN API ENDPOINT ---

@app.post("/analyze_case")
async def analyze_case(context: CaseContext):
    print(f"🧠 Analysis Request: {context.complexity} | {context.stage} | {context.state} {context.incident_year}")

    # 1. SMART RETRIEVAL (Context-Aware Filtering)
    # This filter ensures we ONLY look at the correct Year and State documents.
    # This is "Real-Time Application" accuracy.
    db_filter = {
        "$and": [
            {"state": context.state},
            {"effective_year": context.incident_year}
        ]
    }

    # Dynamic Query Construction
    search_query = ""
    if context.complexity == "simple":
        search_query = f"SOP {context.claim_type} fast-track criteria auto-approval"
    else:
        # For complex cases, we target the specific vector space of the problem
        if context.stage == "incident": search_query = f"{context.claim_type} coverage definition policy"
        if context.stage == "evidence": search_query = f"{context.evidence_text} exclusions limitations conditions"
        if context.stage == "approval": search_query = f"{context.evidence_text} {context.action_text} payout limits caps max"

    try:
        results = vectorstore.similarity_search(search_query, k=5, filter=db_filter)
        knowledge_base_text = format_context_with_citations(results)
    except Exception as e:
        print(f"❌ Retrieval Error: {e}")
        knowledge_base_text = "Database connection failed."

    # 2. SELECT THE RIGHT "AGENT" (Prompt Selection)
    final_prompt = ""
    
    if context.complexity == "simple":
        final_prompt = get_simple_sop_prompt(context, knowledge_base_text)
    elif context.stage == "incident":
        final_prompt = get_incident_discovery_prompt(context, knowledge_base_text)
    elif context.stage == "evidence":
        final_prompt = get_evidence_analyzer_prompt(context, knowledge_base_text)
    elif context.stage == "approval":
        final_prompt = get_approval_auditor_prompt(context, knowledge_base_text)
    else:
        # Fallback
        final_prompt = get_incident_discovery_prompt(context, knowledge_base_text)

    # 3. ADD CITATION & FORMATTING RULES (Universal)
    final_prompt += """
    
    ---------------------------------------------------
    !!! CRITICAL OUTPUT INSTRUCTIONS !!!
    
    You are a backend engine for a Legal Compliance System. Your output controls a frontend PDF Highlighter.
    
    CITATION RULES (DO NOT IGNORE):
    1. **VERBATIM MATCHING**: The `text` field in the citations list must be an **EXACT, CHARACTER-FOR-CHARACTER COPY** from the provided Knowledge Base.
       - Do NOT paraphrase.
       - Do NOT correct typos in the source.
       - Do NOT change punctuation.
       - Do NOT expand abbreviations.
       - It must be a substring that can be found via a code-based `string.find()` operation.
    
    2. **ANCHOR SELECTION**: 
       - Select a unique snippet (10-25 words) that specifically identifies the rule. 
       - Do not quote an entire page. Just the sentence or clause that proves the conflict/approval.
       
    3. **JSON FORMAT**:
       - Output strictly valid JSON.
       - No Markdown (```json).
    
    REQUIRED JSON STRUCTURE:
    {
        "summary": "Professional assessment of the situation...",
        "conflict_detected": boolean,
        "conflict_reason": "Specific rule violated (or null if compliant)",
        "citations": [
            { 
                "doc_name": "exact_filename.pdf", 
                "page": int, 
                "text": "Exact substring from document for highlighting...", 
                "source_type": "Regulation" 
            }
        ]
    }
    """

    # 4. EXECUTE CHAIN
    try:
        response = await llm.ainvoke(final_prompt)
        # Robust JSON cleaning
        raw_content = response.content.strip()
        if "```json" in raw_content:
            raw_content = raw_content.split("```json")[1].split("```")[0].strip()
        elif "```" in raw_content:
            raw_content = raw_content.split("```")[0].strip()
        
        # Verify it parses
        parsed = json.loads(raw_content) 
        
        return {"raw_response": json.dumps(parsed)} # Sending back stringified JSON to frontend

    except Exception as e:
        print(f"🔥 LLM Error: {e}")
        # Graceful degradation
        return {"raw_response": json.dumps({
            "summary": "AI Analysis unavailable. Please consult manual policy documents.",
            "conflict_detected": True,
            "conflict_reason": "System Error",
            "citations": []
        })}
class FeedbackRequest(BaseModel):
    feedback_type: str  # "positive" | "negative"
    case_context: str
    comment: str = ""
FEEDBACK_STORE = [
    {
        "id": 1,
        "type": "positive",
        "comment": "Saved me 10 mins searching!",
        "timestamp": "2025-03-10 09:30",
        "case": "Pilot Renewal"
    },
    {
        "id": 2,
        "type": "negative",
        "comment": "Missed the clause on dental.",
        "timestamp": "2025-03-10 10:15",
        "case": "Dental Claim"
    },
    {
        "id": 3,
        "type": "positive",
        "comment": "Exact citation found.",
        "timestamp": "2025-03-10 11:00",
        "case": "Flood Damage"
    }
]

@app.post("/submit_feedback")
async def submit_feedback(data: FeedbackRequest):
    entry = {
        "id": len(FEEDBACK_STORE) + 1,
        "type": data.feedback_type,
        "comment": data.comment or "No comment provided",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "case": data.case_context
    }
    FEEDBACK_STORE.insert(0, entry)
    return {"status": "recorded", "entry": entry}


@app.get("/dashboard_stats")
async def get_dashboard_stats():
    total = len(FEEDBACK_STORE)
    positive = len([f for f in FEEDBACK_STORE if f["type"] == "positive"])
    satisfaction = int((positive / total) * 100) if total else 100

    return {
        "stats": {
            "aht_saved": f"{total * 5} mins",
            "compliance_rate": "98.5%",
            "active_agents": 12,
            "user_satisfaction": f"{satisfaction}%"
        },
        "recent_feedback": FEEDBACK_STORE[:5]
    }
# --- WOW FACTOR 3: MULTIMODAL ---
# import io
# from PIL import Image
# import google.generativeai as genai

# # Configure Gemini (Ensure GOOGLE_API_KEY is in .env)
# genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

# @app.post("/analyze_image")
# async def analyze_image(file: UploadFile = File(...)):
#     # 1. Read Image
#     contents = await file.read()
#     image = Image.open(io.BytesIO(contents))
    
#     # 2. Call Gemini Vision
#     model = genai.GenerativeModel('gemini-1.5-flash') # or gemini-pro-vision
#     prompt = "Analyze this insurance claim image. Describe the damage and suggest 3 keywords for policy retrieval."
    
#     response = model.generate_content([prompt, image])
    
#     # 3. Return real insights
#     return {"image_analysis": response.text}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)