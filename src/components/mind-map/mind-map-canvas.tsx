'use client';

import '@xyflow/react/dist/style.css';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useNodesState,
  useEdgesState,
  type Edge,
  type Node,
  type ReactFlowInstance,
  type OnNodesChange,
  type OnEdgesChange,
} from '@xyflow/react';
import type { Dispatch, SetStateAction } from 'react';

type MindMapCanvasProps = {
  nodes: Node[];
  edges: Edge[];
  setNodes: Dispatch<SetStateAction<Node[]>>;
  setEdges: Dispatch<SetStateAction<Edge[]>>;
  setReactFlowInstance: Dispatch<SetStateAction<ReactFlowInstance | null>>;
};

export default function MindMapCanvas({
  nodes,
  edges,
  setNodes,
  setEdges,
  setReactFlowInstance,
}: MindMapCanvasProps) {
  const onNodesChange: OnNodesChange = (changes) => setNodes((nds) => {
    // This is a workaround for a bug in @xyflow/react where changes are not applied correctly
    // See: https://github.com/xyflow/xyflow/issues/2222
    let newNodes = [...nds];
    changes.forEach(change => {
      if (change.type === 'position' && change.position) {
        const node = newNodes.find(n => n.id === change.id);
        if (node) {
          node.position = change.position;
          node.positionAbsolute = { x: change.position.x, y: change.position.y };
        }
      } else if (change.type === 'dimensions') {
        const node = newNodes.find(n => n.id === change.id);
        if (node && change.dimensions) {
          node.width = change.dimensions.width;
          node.height = change.dimensions.height;
        }
      } else if (change.type === 'select') {
        const node = newNodes.find(n => n.id === change.id);
        if (node) {
          node.selected = change.selected;
        }
      }
    });
    return newNodes;
  });
  const onEdgesChange: OnEdgesChange = (changes) => setEdges((eds) => {
    let newEdges = [...eds];
     changes.forEach(change => {
      if (change.type === 'select') {
        const edge = newEdges.find(e => e.id === change.id);
        if (edge) {
          edge.selected = change.selected;
        }
      }
    });
    return newEdges;
  });


  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onInit={setReactFlowInstance}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      className="bg-background"
      proOptions={{ hideAttribution: true }}
      nodeOrigin={[0.5, 0.5]}
    >
      <Controls />
      <MiniMap />
      <Background variant="dots" gap={12} size={1} />
    </ReactFlow>
  );
}
