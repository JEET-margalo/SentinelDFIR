import React, { useCallback } from 'react';
import ReactFlow, { 
  useNodesState, 
  useEdgesState, 
  addEdge,
  Background,
  Controls,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';

const initialNodes = [
  { 
    id: '1', 
    position: { x: 0, y: 0 }, 
    data: { label: 'PE: powershell.exe' },
    style: { background: '#06b6d4', color: '#fff', border: '1px solid #22d3ee' }
  },
  { 
    id: '2', 
    position: { x: 200, y: 100 }, 
    data: { label: 'REG: Run Key' },
    style: { background: '#f59e0b', color: '#fff', border: '1px solid #fbbf24' }
  },
  { 
    id: '3', 
    position: { x: 400, y: 200 }, 
    data: { label: 'FILE: temp.exe' },
    style: { background: '#ef4444', color: '#fff', border: '1px solid #f87171' }
  },
];

const initialEdges = [
  { 
    id: 'e1-2', 
    source: '1', 
    target: '2', 
    label: 'referenced',
    animated: true,
    markerEnd: { type: MarkerType.ArrowClosed, color: '#06b6d4' },
    style: { stroke: '#06b6d4' }
  },
  { 
    id: 'e2-3', 
    source: '2', 
    target: '3', 
    label: 'launches',
    animated: true,
    markerEnd: { type: MarkerType.ArrowClosed, color: '#f59e0b' },
    style: { stroke: '#f59e0b' }
  },
];

const EvidenceGraph = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback((params: any) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  return (
    <div className="h-full w-full bg-slate-950/50 rounded-xl overflow-hidden border border-slate-800">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      >
        <Background color="#1e293b" gap={20} />
        <Controls />
      </ReactFlow>
    </div>
  );
};

export default EvidenceGraph;
