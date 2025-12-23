# 🧠 CaseMind AI: Adaptive Intelligence for Case Management

**CaseMind AI** is a "Just-in-Time" intelligence engine that transforms how support agents handle casework. It replaces static, one-size-fits-all workflows with a dynamic system that adapts to case complexity and learns from human feedback.

> **One-Liner:** Context-Aware Retrieval, Dynamic Workflows, and Continuous Learning for Modern Support Teams.

---

## 🚨 The Problem: The "One-Size-Fits-None" Dilemma
Support agents today face a massive variety of cases, from simple address changes to multi-million dollar regulatory claims. Current systems fail them because:
1.  **Fragmented Knowledge:** Agents "Alt-Tab" through 100+ page PDFs to find answers.
2.  **Rigid Processes:** A simple task takes as long as a complex fraud check.
3.  **Static Intelligence:** If an agent finds a policy gap, there is no way to report it. Managers remain blind to operational risks.

---

## 💡 The Solution: Adaptive & Closed-Loop
CaseMind doesn't just retrieve documents; it understands the *context* of the work.

### Key Differentiators:
*   **🔄 Adaptive Routing:** Automatically distinguishes between "Simple" (SOP-based) and "Complex" (Regulatory-heavy) cases.
*   **🕵️ Stage-Aware Intelligence:** The AI shifts personas (from "Educator" to "Auditor") based on the workflow stage.
*   **🤝 Manager-Agent Feedback Loop:** A dedicated dashboard where agent feedback directly updates the knowledge base.

---

## ⚙️ Core Innovation 1: Adaptive Complexity Logic
Not every case requires a forensic audit. CaseMind optimizes the agent's journey based on risk.

### 🟢 Scenario A: The "Fast-Track" (Simple Case)
*   **Use Case:** Address changes, Renewals.
*   **Logic:** The AI acts as an **SOP Validator**. It scans a single document for auto-approval criteria.
*   **Result:** Instant "Pass/Fail" for rapid processing.

### 🔴 Scenario B: The "Deep Audit" (Complex Case)
*   **Use Case:** Medical Liability, Legal Disputes, High-Value Claims.
*   **Logic:** Triggers a **3-Stage Analysis Flow** using React Flow and LangChain:
    1.  **Discovery (The Educator):** Checks basic eligibility (State/Year).
    2.  **Analysis (The Investigator):** Scans evidence against exclusion lists.
    3.  **Audit (The Gatekeeper):** Detects conflicts between agent proposals and financial statutes.

---

## 🔄 Core Innovation 2: The Manager-Agent Feedback Loop
AI models can become outdated. CaseMind implements **RLHF (Reinforcement Learning from Human Feedback) Lite** to bridge the gap between AI and human expertise.

1.  **The Agent:** Flags an incorrect or helpful AI insight via "Thumbs Up/Down" in the Intelligence Panel.
2.  **The Manager:** Reviews aggregated feedback in the **Manager Dashboard**.
3.  **The Fix:** Manager updates the policy document → Vector Database refreshes → **The AI gets smarter instantly.**

---

## 🛠️ Technical Architecture

*   **Frontend:** React, React Flow (for dynamic graphs), Framer Motion (UX).
*   **Backend:** FastAPI (Python) for high-performance async processing.
*   **The "Brain":**
    *   **LLM:** Google Gemini Pro (Temperature 0.2 for strict factual accuracy).
    *   **Orchestration:** LangChain.
    *   **Vector Store:** ChromaDB (Metadata filtering by `State` + `Year`).
*   **Verification:** "Zero-Trust" citation system. Every answer includes a deep link to the exact page in the PDF.

---

## 🚀 Installation & Setup

### Prerequisites
*   Node.js & npm
*   Python 3.9+
*   Google Gemini API Key

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/casemind-ai.git
cd casemind-ai
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create a .env file and add your keys
# GOOGLE_API_KEY=your_key_here

uvicorn main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

---

## 📸 Usage Scenario (Demo Flow)

**Scenario:** A 2024 Pilot Loss of License Claim (Florida).

1.  **Input:** Agent enters claim details regarding "Epilepsy".
2.  **Detection:** System identifies this as a **Complex** case and triggers the 3-Stage Workflow.
3.  **Retrieval:** Pulls `pilot_policy_2024.pdf`.
4.  **Conflict Alert:** AI warns: *"Agent proposes 100% payout, but Florida Statute caps Epilepsy liability at 18%."*
5.  **Resolution:** Agent accepts the finding.
6.  **Feedback:** Agent clicks "Thumbs Up." Manager Dashboard records a "Compliance Success."

---

**Developed by K Chetan Varun 

