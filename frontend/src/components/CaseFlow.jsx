import React from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap, 
  useEdgesState // We keep edges local for now as they are static structure
} from 'reactflow';
import 'reactflow/dist/style.css';

// Define structure statically, but data is dynamic
const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: true }, 
  { id: 'e2-3', source: '2', target: '3', animated: true }
];

export default function CaseFlow({ nodes, onNodesChange, onNodeClick }) {
  // Edges can stay local since we aren't adding/removing steps in this demo
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-full bg-gray-50">
      <ReactFlow 
        nodes={nodes} // Controlled by Parent (App.jsx)
        edges={edges} 
        onNodesChange={onNodesChange} 
        onEdgesChange={onEdgesChange} 
        onNodeClick={(e, node) => onNodeClick(node)}
        fitView
      >
        <Background variant="dots" gap={12} size={1} />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}