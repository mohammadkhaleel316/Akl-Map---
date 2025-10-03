'use client';

import '@xyflow/react/dist/style.css';
import {
  Background,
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
import { Controls } from '@xyflow/react';

type MindMapCanvasProps = {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onInit: Dispatch<SetStateAction<ReactFlowInstance | null>>;
};

export default function MindMapCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onInit,
}: MindMapCanvasProps) {

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onInit={onInit}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      className="bg-background"
      proOptions={{ hideAttribution: true }}
      nodeOrigin={[0.5, 0.5]}
    >
      <MiniMap />
      <Background variant="dots" gap={12} size={1} />
    </ReactFlow>
  );
}
