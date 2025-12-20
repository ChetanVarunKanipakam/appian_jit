# 🧠 CaseMind AI: Intelligent Just-in-Time Knowledge Retrieval

## 1. Executive Summary
**CaseMind AI** is a "Just-in-Time" knowledge retrieval system designed to eliminate the "Alt-Tab" fatigue for support agents. Unlike traditional search bars, CaseMind monitors the active case data in real-time and **proactively pushes** relevant policy clauses, compliance warnings, and verifiable citations before the agent even asks.

It transforms the agent's workspace from a static form into a **Hybrid Intelligent Environment** combining Case History (Graph), Active Data (Form), and Legal Intelligence (AI Panel).

---

## 2. The Problem
*   **High Latency:** Agents manually search fragmented libraries (PDFs, Wikis, SOPs) for every case.
*   **Compliance Risks:** Agents often miss critical updates (e.g., 2024 vs 2023 regulations) or complex exclusion clauses (e.g., Epilepsy caps).
*   **Context Switching:** Constant switching between Appian and document viewers breaks focus and increases Average Handling Time (AHT).

---

## 3. Key Features ("The Wow Factors")

### 🔹 1. Proactive Context-Awareness
The system reads the **State**, **Claim Type**, and **Incident Year** from the active form.
*   **Auto-Trigger:** Clicking a case step immediately fetches relevant policies without typing a search query.
*   **Dual-Mode Intelligence:**
    *   *Suggestion Mode:* If no action is taken, it summarizes the rules.
    *   *Compliance Mode:* If an action is typed (e.g., "Approving 100%"), it checks against specific exclusion clauses.

### 🔹 2. The "Time Machine" (Temporal Filtering)
Insurance policies change annually. CaseMind filters knowledge based on the **Incident Year** (e.g., 2022), ignoring irrelevant newer laws, ensuring accurate historical compliance.

### 🔹 3. Verifiable Citations with "Neon Highlighting"
We do not trust black-box AI. Every insight includes a **Provenance Link**.
*   **Deep-Linking:** Opens the original PDF source.
*   **Visual Anchor:** Automatically scrolls to and **highlights** the exact keywords (Neon Yellow + Red Underline) in the PDF to verify the AI's claim instantly.

### 🔹 4. Hybrid Workspace (Form + Graph)
*   **Live Sync:** Editing the case form updates the visual Case Timeline (Graph) in real-time.
*   **Visual Status:** Nodes change color based on AI analysis:
    *   🔵 **Blue:** Active/Editing
    *   🟢 **Green:** Verified/Compliant
    *   🔴 **Red:** Conflict Detected (with Shake Animation)

### 🔹 5. Analytics & Feedback Loop
*   **RLHF (Reinforcement Learning from Human Feedback):** Agents can Thumbs Up/Down suggestions.
*   **Audit Trail:** The backend logs every interaction for compliance auditing.

---

## 4. System Architecture

### 🛠 Tech Stack
*   **Frontend:** React.js, Vite, Tailwind CSS, React Flow (Graph), Framer Motion (Animations).
*   **Backend:** Python FastAPI.
*   **AI Orchestration:** LangChain.
*   **LLM:** Google Gemini 1.5 Flash.
*   **Vector Database:** ChromaDB (Local).
*   **Embeddings:** HuggingFace (`all-MiniLM-L6-v2`).
*   **PDF Engine:** React-PDF with custom DOM manipulation for highlighting.

### 🏗 Architecture Diagram
```mermaid
[Appian User] <--> [React Frontend (Form + Graph)]
                          |
                    (Async API Calls)
                          v
                  [FastAPI Gateway]
                          |
        +-----------------+-----------------+
        |                 |                 |
  [ChromaDB]        [Gemini LLM]      [PDF Storage]
  (Vector Search)   (Reasoning)       (Static Files)
        |                 |
   [Policy Docs]     [Conflict Check]
```

---

## 5. Installation & Setup

### Prerequisites
*   Node.js (v18+)
*   Python (v3.10+)
*   Google Gemini API Key

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt

# Create .env file
echo "GOOGLE_API_KEY=your_api_key_here" > .env

# Ingest Documents (Run this once to build the DB)
python ingest.py

# Start Server
python main.py
# Running on http://localhost:8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
# Running on http://localhost:5173
```

---

## 6. How to Demo (The Script)

**Scene 1: The Context Setup**
1.  Open the App. The **"Incident Reported"** node is selected.
2.  Point out the **"Incident Year: 2024"**. Explain that the AI is now locked to 2024 regulations (The Time Machine).
3.  Show the **AI Panel**: It automatically displays a summary of "Medical Claim Rules" because the description is empty.

**Scene 2: The Data Entry**
1.  Click **Node 2 ("Evidence Submitted")**.
2.  Note how the form updates automatically.
3.  The description mentions **"Epilepsy"**. The AI Panel updates to show specific clauses regarding neurological conditions.

**Scene 3: The Conflict (The Climax)**
1.  Click **Node 3 ("Approver Action")**.
2.  The description reads: *"Agent approving claim for 100% payout."*
3.  **Click "Run Compliance Check".**
4.  **RESULT:**
    *   The Node shakes and turns **RED**.
    *   The AI Panel shows a **Conflict Alert**: *"100% payout violation. Epilepsy is capped at 18%."*

**Scene 4: The Verification (The Trust)**
1.  Ask: *"But is the AI hallucinating?"*
2.  Click the **Citation Link** in the panel.
3.  **RESULT:** The PDF Viewer opens, auto-scrolls to Page 1, and **Neon Highlights** the words "Permanent Total Disablement" and "Epilepsy".

---

## 7. Future Roadmap
1.  **Multimodal Ingestion:** Allow agents to upload photos of accident damage for AI analysis.
2.  **SOP Integration:** Ingest internal "Standard Operating Procedures" alongside external laws to find conflicts between company policy and law.
3.  **User Roles:** Different views for Junior Agents vs. Senior Auditors.

---

## 8. License & Team
Built for the **Appian Hackathon 2025**.
*   **Team:** [Your Team Name]
*   **License:** MIT


Here is the technical documentation breakdown of every critical file in your **CaseMind AI** project. This guide explains **why** the file exists (Significance) and **how** it achieves the "Wow" factors (Working Techniques).

---

## 📂 Backend Architecture (`/backend`)

The brain of the operation. Handles logic, memory, and reasoning.

### 1. `main.py`
*   **Significance:** The entry point for the FastAPI server. It exposes endpoints that the Frontend calls to analyze cases and serves the PDF documents.
*   **Key Techniques:**
    *   **Dual-Mode Prompting:** The `analyze_case` function detects if the user has provided a description or not. If empty, it runs "Suggestion Mode"; if filled, it runs "Compliance Check Mode."
    *   **The "Demo Safety Net":** Includes a `try/except` block that catches API errors (503/429) and instantly swaps to a pre-calculated "Demo Response" so your presentation never crashes.
    *   **Static File Mounting:** Uses `app.mount` to turn your local `documents/` folder into a public URL server (`http://localhost:8000/documents/...`) for the PDF viewer.

### 2. `ingest.py`
*   **Significance:** The "ETL" (Extract, Transform, Load) pipeline. It runs *offline* to read your PDFs and turn them into mathematical vectors for the AI to search.
*   **Key Techniques:**
    *   **Metadata Tagging:** Adds critical tags like `{"effective_year": 2024, "state": "National"}` to every chunk. This enables the "Time Machine" feature (filtering searches by year).
    *   **Recursive Chunking:** Uses `RecursiveCharacterTextSplitter` to break PDFs into logical paragraphs so the AI doesn't lose context.
    *   **Vector Embeddings:** Uses `HuggingFaceEmbeddings` to convert text into numbers stored in **ChromaDB**.

### 3. `documents/` (Folder)
*   **Significance:** The "Fragmented Library." Contains your raw PDFs (e.g., `pilot_policy.pdf`).
*   **Key Techniques:**
    *   Acts as the **Single Source of Truth**. The frontend PDF Viewer loads files directly from here, ensuring 100% provenance.

---

## 📂 Frontend Architecture (`/frontend`)

The interface. Handles state, synchronization, and visualization.

### 1. `src/App.jsx`
*   **Significance:** The **Orchestrator**. It holds the "Single Source of Truth" state and manages the synchronization between the Graph and the Form.
*   **Key Techniques:**
    *   **State Lifting:** Manages `nodes` and `formData` at the top level. When one updates, it forces the other to sync.
    *   **Unified Initialization:** Uses a lazy state initializer `useState(() => ...)` to ensure the Form starts with the exact data contained in the active Graph Node.
    *   **Style Injection:** dynamically injects CSS classes (`node-conflict-anim`, `node-success-anim`) into the Graph Nodes based on the AI's analysis result.

### 2. `src/components/CaseFlow.jsx`
*   **Significance:** The **Timeline Visualization**. Uses `React Flow` to show the case progression (Incident -> Evidence -> Action).
*   **Key Techniques:**
    *   **Controlled Component:** It doesn't manage its own data. It receives `nodes` from `App.jsx` and reports clicks via `onNodeClick`.
    *   **Visual States:** Renders distinct visual styles (Blue for Active, Green for Verified, Red for Conflict) based on the props passed down.

### 3. `src/components/CaseForm.jsx`
*   **Significance:** The **Active Workspace**. Simulates the Appian form where agents actually work.
*   **Key Techniques:**
    *   **Real-Time Sync:** Every keystroke triggers `handleFormChange`, which bubbles up to `App.jsx` and updates the text inside the Graph Node immediately.
    *   **Context Triggers:** The "Run Compliance Check" button triggers the specific API call to the backend.

### 4. `src/components/IntelligencePanel.jsx`
*   **Significance:** The **Just-in-Time AI Assistant**. Slides in to show insights, warnings, and citations.
*   **Key Techniques:**
    *   **CSS Transitions:** Uses `transform: translateX(...)` for a smooth, high-performance slide-in animation that sits on top of the graph (`z-index: 50`).
    *   **Feedback Loop:** Contains the Thumbs Up/Down logic that sends feedback data back to the server.
    *   **Smart Rendering:** Conditionally renders "Conflict Alerts" (Red) vs "Policy Summaries" (Green) based on the JSON response.

### 5. `src/components/PdfViewer.jsx`
*   **Significance:** The **Trust Anchor**. Displays the source document to prove the AI isn't hallucinating.
*   **Key Techniques:**
    *   **DOM Manipulation (The Neon Highlight):** Uses `useEffect` and `document.querySelectorAll` to find text spans inside the PDF canvas after it renders.
    *   **CSS Injection:** Manually injects `<style>` tags to force the browser to paint semi-transparent yellow backgrounds and red underlines over the text matches.
    *   **Auto-Scroll:** Uses `scrollIntoView()` to automatically jump the user to the exact paragraph the AI cited.

### 6. `src/index.css`
*   **Significance:** Global styling and animation definitions.
*   **Key Techniques:**
    *   **Tailwind Directives:** Initializes the utility-first CSS framework used throughout the app.

---

## 🔄 The Data Flow Summary

1.  **Ingestion:** `ingest.py` reads PDFs -> Vector Store.
2.  **User Action:** User types in `CaseForm.jsx` -> Updates `App.jsx` State -> Updates `CaseFlow.jsx` Visuals.
3.  **Trigger:** User clicks "Run" -> `App.jsx` calls `main.py` (`/analyze_case`).
4.  **Reasoning:** `main.py` queries Vector Store -> Prompts Gemini LLM -> Returns JSON.
5.  **Visualization:** `App.jsx` receives JSON -> Updates Node Colors (Green/Red) -> Opens `IntelligencePanel.jsx`.
6.  **Verification:** User clicks Citation -> Opens `PdfViewer.jsx` -> Highlights Text via DOM manipulation.