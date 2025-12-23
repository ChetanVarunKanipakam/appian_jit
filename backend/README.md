Here is the content for a winning **10-Slide Pitch Deck**. This flow is designed to hook the judges, explain the tech, and demonstrate business value.

---

### **Slide 1: Title Slide**
**Title:** CaseMind AI
**Subtitle:** Intelligent, Just-in-Time Knowledge Retrieval for Appian Case Management.
**Tagline:** "Killing the Alt-Tab. Automating Compliance."
**Team Name:** [Your Team Name]
**Footer:** Appian Hackathon 2025

---

### **Slide 2: The Problem (The "Alt-Tab" Fatigue)**
**Headline:** High-Stakes Casework is Broken.
**Visual:** *An icon of a stressed user switching between 5 different windows.*
*   **Fragmented Knowledge:** Agents must manually search PDFs, Wikis, and SOPs in separate systems.
*   **The "Alt-Tab" Tax:** Constant context switching increases Average Handling Time (AHT) and cognitive load.
*   **Compliance Risks:** Agents often miss critical updates (e.g., *2024 regulations vs. 2023*) or complex exclusion clauses.
*   **The Result:** Slow decisions, costly errors, and burnt-out agents.

---

### **Slide 3: The Solution**
**Headline:** Meet CaseMind AI: Your Proactive Case Partner.
**Visual:** *Screenshot of your 3-pane layout (Form | Graph | Intelligence Panel).*
*   **Just-in-Time Retrieval:** We don't wait for a search query. We read the case context (State, Year, Claim Type) and **push** answers automatically.
*   **Hybrid Workspace:** A "Digital Twin" interface that synchronizes the **Active Form** (Data Entry) with the **Case Timeline** (Visual History).
*   **Zero-Click Intelligence:**
    *   *Empty Description?* → AI suggests policy summaries.
    *   *Action Taken?* → AI runs a compliance check instantly.

---

### **Slide 4: Core Features**
**Headline:** Built for Accuracy and Speed.
*   **Context-Aware Suggestion:** Detects "Florida" + "Flood" + "2024" and retrieves the exact clause. No keywords needed.
*   **The "Time Machine":** Automatically filters policies by the **Incident Year**. (e.g., Applying 2022 laws to a 2022 accident, ignoring 2024 updates).
*   **Guardrails & Safety:** "No Hallucination" architecture. If the AI isn't sure, it flags it.
*   **Audit & Feedback:** RLHF (Reinforcement Learning) loop via Thumbs Up/Down to improve model accuracy over time.

---

### **Slide 5: The "Wow" Factors (Tech Differentiators)**
**Headline:** Why We Win.
*   **1. The "Trust Anchor" (Neon Highlighting):**
    *   We don't just cite the page. We **open the PDF** and **highlight the exact keywords** (Neon Yellow + Red Underline) in the source document.
*   **2. Real-Time Graph Sync:**
    *   Editing the Form updates the Graph instantly.
    *   Visual Status Indicators:
        *   🔵 **Blue:** Active/Editing
        *   🟢 **Green:** Verified/Compliant
        *   🔴 **Red:** Conflict Detected (with Shake Animation)
*   **3. Dual-Mode Reasoning:** The system intelligently switches between "Educational Mode" (Summaries) and "Auditor Mode" (Conflict Detection).

---

### **Slide 6: System Architecture**
**Headline:** Under the Hood.
**Visual:** *Simple Flowchart: React -> FastAPI -> LangChain -> Gemini -> Appian UI.*
*   **Frontend:** React + React Flow (Graph Visualization) + Framer Motion.
*   **Backend API:** Python FastAPI.
*   **Intelligence Layer:**
    *   **LLM:** Google Gemini 1.5 Flash (Fast & Cost-effective).
    *   **Vector DB:** ChromaDB (for semantic retrieval).
    *   **Embeddings:** HuggingFace (`all-MiniLM-L6-v2`).
*   **Document Processing:** Recursive Chunking with Metadata Tagging (Year, State, Type).

---

### **Slide 7: Business Impact**
**Headline:** ROI & Value Proposition.
*   **⬇️ Reduce AHT:** Eliminates manual searching (est. 45 seconds saved per case).
*   **⬆️ 100% Compliance:** Automated checks prevent human error on complex exclusions (e.g., Epilepsy Caps).
*   **Training Time:** New agents become experts instantly by having policy suggestions on-screen.
*   **Auditability:** Every AI suggestion is logged, cited, and verifiable.

---

### **Slide 8: The Demo Scenario**
**Headline:** What You Are About to See.
**The Story:** A "Pilot Loss of Licence" Claim.
1.  **Context:** Incident Year is **2024**. State is **National**.
2.  **The Trigger:** Medical evidence confirms **"Epilepsy."**
3.  **The Conflict:** The agent attempts to approve a **100% Payout**.
4.  **The Intervention:**
    *   CaseMind detects the **18% Cap** on Epilepsy claims.
    *   Node turns **Red** (Conflict).
    *   Citation proves it via **PDF Highlight**.

---

### **Slide 9: Future Roadmap**
**Headline:** What's Next?
*   **Multimodal Evidence:** Upload accident photos; AI detects damage type automatically.
*   **Internal vs. External:** Ingest internal SOPs to find conflicts between Company Policy and Government Law.
*   **Adaptive Learning:** The model fine-tunes itself based on the "Thumbs Up/Down" feedback from senior agents.

---

### **Slide 10: Conclusion**
**Headline:** CaseMind AI.
**Subtitle:** Empowering Agents. Enforcing Compliance.
*   **Summary:** We moved from "Searching" to "Solving."
*   **Call to Action:** Thank you! Questions?
*   **Contact:** [Team Email / GitHub Link]

---

### **💡 Speaker Notes / Tips for the Demo:**

*   **Slide 5 (Wow Factors):** This is your strongest slide. Spend time here explaining *why* PDF highlighting is hard and why your solution (DOM manipulation) is clever.
*   **Slide 8 (Demo):** Don't just read this slide. Use it to set the stage so the audience knows exactly what to look for when you switch to the live screen.
*   **During Q&A:** If asked about hallucinations, emphasize the **"Verifiable Citations"** and **"PDF Viewer"**. Say: *"We don't ask the user to trust the AI; we ask them to trust the document the AI pointed to."*