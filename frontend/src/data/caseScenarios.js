// frontend/src/data/caseScenarios.js

const STYLES = {
    DEFAULT: { background: '#fff', border: '1px solid #777', padding: '10px', borderRadius: '5px' },
    ACTIVE:  { background: '#eff6ff', border: '2px solid #3b82f6', fontWeight: 'bold' }, 
  };
  
  export const SCENARIOS = {
    SIMPLE: {
      id: 'simple',
      complexity: 'simple',
      title: 'Fast-Track: Routine Renewal',
      desc: 'Standard medical certificate renewal for active pilots.',
      nodes: [
        { 
          id: '1', 
          type: 'input', 
          data: { 
            label: 'Renewal Request', 
            incident_year: 2024, 
            state: 'National', 
            claim_type: 'Medical',
            description: 'Routine annual medical examination. Pilot has 20/20 vision and no reported conditions. Requesting standard Class 1 renewal.' 
          }, 
          position: { x: 250, y: 150 }, // Centered
          style: STYLES.ACTIVE 
        }
      ]
    },
    COMPLEX: {
      id: 'complex',
      complexity: 'complex',
      title: 'Deep Audit: Disability Claim',
      desc: 'High-risk claim involving neurological exclusions and conflicting evidence.',
      nodes: [
        { 
          id: '1', 
          type: 'input', 
          data: { 
            label: 'Incident Reported', 
            incident_year: 2024, 
            state: 'National', 
            claim_type: 'Medical',
            description: 'Pilot Licence temporarily suspended due to medical diagnosis of Psychoneurosis/Epilepsy.' 
          }, 
          position: { x: 250, y: 50 },
          style: STYLES.ACTIVE
        },
        { 
          id: '2', 
          data: { 
            label: 'Evidence Submitted', 
            incident_year: 2024, 
            state: 'National', 
            claim_type: 'Medical',
            description: 'Medical board report confirms permanent grounding due to Epilepsy.' 
          }, 
          position: { x: 250, y: 150 },
          style: STYLES.DEFAULT
        },
        { 
          id: '3', 
          data: { 
            label: 'Approver Action', 
            incident_year: 2024, 
            state: 'National', 
            claim_type: 'Medical',
            description: 'Agent approving claim for 100% of Capital Sum Insured.' 
          }, 
          position: { x: 250, y: 250 },
          style: STYLES.DEFAULT
        },
      ]
    }
  };