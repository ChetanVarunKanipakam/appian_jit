import React from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useEdgesState
} from 'reactflow';
import 'reactflow/dist/style.css';

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: false },
  { id: 'e2-3', source: '2', target: '3', animated: false }
];

export default function CaseFlow({ nodes, onNodesChange, onNodeClick }) {
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-full bg-[#f8fafc]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(e, node) => onNodeClick(node)}
        fitView
        className="caseflow-light"
        proOptions={{ hideAttribution: true }}
      >
        {/* Very subtle grid */}
        <Background
          variant="dots"
          gap={28}
          size={0.8}
          color="#e5e7eb"
        />

        <Controls className="caseflow-controls-light" />

        <MiniMap
          className="caseflow-minimap-light"
          nodeColor="#3b82f6"
          maskColor="rgba(248,250,252,0.7)"
        />
      </ReactFlow>
    </div>
  );
}
