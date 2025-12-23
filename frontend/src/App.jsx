import React, { useState } from 'react';
import { useNodesState } from 'reactflow'; 
import CaseForm from './components/CaseForm';
import CaseFlow from './components/CaseFlow';
import IntelligencePanel from './components/IntelligencePanel';
import PdfViewer from './components/PdfViewer';
import Dashboard from './components/Dashboard'; 
import { SCENARIOS } from './data/caseScenarios'; 
import { Home } from 'lucide-react';
import axios from 'axios';
import ManagerDashboard from './components/ManagerDashboard';
const STYLES = {
  DEFAULT: { background: '#fff', border: '1px solid #777', padding: '10px', borderRadius: '5px' },
  ACTIVE:  { background: '#eff6ff', border: '2px solid #3b82f6', fontWeight: 'bold' }, 
  VERIFIED:{ background: '#ecfdf5', border: '2px solid #10b981', fontWeight: 'bold', boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.2)' }, 
  CONFLICT:{ background: '#fef2f2', border: '2px solid #ef4444', fontWeight: 'bold', boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.2)' }
};

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [nodes, setNodes, onNodesChange] = useNodesState([]); 
  const [activeNodeId, setActiveNodeId] = useState(null);
  
  const [formData, setFormData] = useState({
    state: 'National', incident_year: 2024, claim_type: 'Medical', description: ''
  });

  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedCitation, setSelectedCitation] = useState(null);
  const [caseComplexity, setCaseComplexity] = useState('complex'); 

  // --- LOGIC: LOAD SCENARIO ---
  const handleSelectScenario = (scenario) => {
    setNodes(scenario.nodes);
    setCaseComplexity(scenario.complexity); 
    const startNode = scenario.nodes[0]; // Start at 1 for simple flow logic
    setActiveNodeId(startNode.id);

    setFormData({
      state: startNode.data.state,
      incident_year: startNode.data.incident_year,
      claim_type: startNode.data.claim_type,
      description: startNode.data.description
    });

    setCurrentView('workspace');
    setAiData(null); 
    setIsPanelOpen(false);
  };

  const goHome = () => {
    setCurrentView('dashboard');
  };

  // --- LOGIC 1: FORM EDITING ---
  const handleFormChange = (newFormData) => {
    setFormData(newFormData);
    setNodes((nds) =>
      nds.map((node) => {
        const globalUpdates = {
          state: newFormData.state,
          incident_year: newFormData.incident_year,
          claim_type: newFormData.claim_type
        };
        // Update local description only for the active node
        if (node.id === activeNodeId) {
          return { ...node, data: { ...node.data, ...globalUpdates, description: newFormData.description } };
        } 
        // Update global fields for all nodes
        return { ...node, data: { ...node.data, ...globalUpdates } };
      })
    );
  };

  // --- LOGIC 2: NODE SELECTION ---
  const handleNodeClick = (node) => {
    setActiveNodeId(node.id);
    
    // 1. Sync Form (Visual Update)
    setFormData({
      state: node.data.state,
      incident_year: node.data.incident_year,
      claim_type: node.data.claim_type,
      description: node.data.description || '' 
    });

    // 2. Visual Selection
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        style: n.id === node.id ? STYLES.ACTIVE : (n.style === STYLES.ACTIVE ? STYLES.DEFAULT : n.style)
      }))
    );

    // 3. AUTO TRIGGER (FIXED)
    // We pass the node's specific data explicitly, because 'formData' state hasn't updated yet!
    runAnalysis(node.id, node.data.description);
  };

  // --- LOGIC 3: ANALYSIS (FIXED) ---
  // We allow overriding the ID and Description to handle the "Click" event correctly
  const runAnalysis = async (overrideId = null, overrideDesc = null) => {
    setIsPanelOpen(true);
    setLoading(true);

    // Use Override ID if passed (from Click), otherwise use State ID (from Button)
    const currentId = overrideId || activeNodeId;
    const currentDesc = overrideDesc !== null ? overrideDesc : formData.description;

    // 1. DETERMINE STAGE
    let currentStage = 'incident';
    if (currentId === '2') currentStage = 'evidence';
    if (currentId === '3') currentStage = 'approval';

    // 2. GATHER CUMULATIVE DATA 
    const incidentNode = nodes.find(n => n.id === '1');
    const evidenceNode = nodes.find(n => n.id === '2');
    const approvalNode = nodes.find(n => n.id === '3');

    // Helper to get text: If this is the current node, use the live/override text. Otherwise use stored node text.
    const getText = (nodeId, node) => {
        if (nodeId === currentId) return currentDesc;
        return node?.data.description || "";
    };

    const payload = {
        stage: currentStage,
        incident_year: parseInt(formData.incident_year),
        state: formData.state,
        claim_type: formData.claim_type,
        complexity: caseComplexity, 
        
        // Dynamic History Building
        incident_text: getText('1', incidentNode),
        evidence_text: getText('2', evidenceNode),
        action_text: getText('3', approvalNode)
    };

    setAiData(prev => ({...payload, ...prev, contextYear: payload.incident_year }));

    try {
      console.log(payload)
      const response = await axios.post('http://localhost:8000/analyze_case', payload);
      
      let rawText = response.data.raw_response;
      rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsedAI = JSON.parse(rawText);

      setAiData({...formData, ...aiData, ...parsedAI, contextYear: payload.incident_year });

      // Update Node Color based on result
      setNodes((nds) => 
        nds.map(node => {
          if (node.id === currentId) { // Update the target node
            return {
              ...node,
              style: parsedAI.conflict_detected ? STYLES.CONFLICT : STYLES.VERIFIED
            };
          }
          return node;
        })
      );
    } catch (error) {
      console.error("AI Error:", error);
      setAiData({
        contextYear: payload.incident_year,
        summary: "Analysis Error: Fallback Protocol Initiated.",
        conflict_detected: true,
        conflict_reason: "System could not verify compliance. Manual review required.",
        citations: []
      });
      setNodes((nds) => 
        nds.map(node => { if (node.id === currentId) return { ...node, style: STYLES.CONFLICT }; return node; })
      );
    } finally {
      setLoading(false);
    }
  };

  if (currentView === 'dashboard') {
    return (
      <Dashboard 
        onSelectScenario={handleSelectScenario} 
        onOpenManager={() => setCurrentView('manager')}  // <--- HERE IS THE FIX
      />
    );
  }

  // 2. SHOW MANAGER DASHBOARD
  if (currentView === 'manager') {
    return (
      <ManagerDashboard 
        onBack={() => setCurrentView('dashboard')} // Allows going back to Home
      />
    );
  }

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-100 overflow-hidden">

      {/* ───────────────── Top App Bar ───────────────── */}
      <div className="h-12 flex items-center justify-between px-4 border-b border-slate-200 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={goHome}
            className="
              p-2 rounded
              text-slate-500 hover:text-blue-600
              hover:bg-slate-100 transition
            "
            title="Back to Dashboard"
          >
            <Home size={18} />
          </button>
          <span className="text-sm font-semibold text-slate-800">
            CaseMind Workspace
          </span>
        </div>

        <span className="text-xs text-slate-400">
          Compliance Intelligence System
        </span>
      </div>

      {/* ───────────────── Main Workspace ───────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: Case Form */}
        <aside
          className="
            w-90 shrink-0
            bg-white
            border-r border-slate-200
            overflow-hidden
          "
        >
          <CaseForm
            formData={formData}
            setFormData={handleFormChange}
            onAnalyze={() => runAnalysis()}
          />
        </aside>

        {/* Center: Flow Canvas */}
        <main
          className="
            flex-1 relative
            bg-slate-50
            border-r border-slate-200
          "
        >
          <CaseFlow
            nodes={nodes}
            onNodesChange={onNodesChange}
            onNodeClick={handleNodeClick}
          />
        </main>

        {/* Right: Intelligence Panel */}
        <IntelligencePanel
          isOpen={isPanelOpen}
          onClose={() => setIsPanelOpen(false)}
          data={aiData}
          loading={loading}
          onCitationClick={(c) => setSelectedCitation(c)}
        />

        {/* PDF Viewer Overlay */}
        {selectedCitation && (
          <PdfViewer
            url={selectedCitation.url}
            initialPage={selectedCitation.page}
            highlightText={selectedCitation.text}
            onClose={() => setSelectedCitation(null)}
          />
        )}
      </div>
    </div>
  );

}

export default App;