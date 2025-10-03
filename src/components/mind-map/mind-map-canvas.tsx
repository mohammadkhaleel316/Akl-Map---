
'use client';

import '@xyflow/react/dist/style.css';
import {
  Background,
  MiniMap,
  ReactFlow,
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
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onInit: Dispatch<SetStateAction<ReactFlowInstance | null>>;
  onPaneClick?: () => void;
  isLocked: boolean;
};

export default function MindMapCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onInit,
  onPaneClick,
  isLocked,
}: MindMapCanvasProps) {

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onInit={onInit}
      onPaneClick={onPaneClick}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      className="bg-background"
      proOptions={{ hideAttribution: true }}
      nodeOrigin={[0.5, 0.5]}
      nodesDraggable={!isLocked}
      nodesConnectable={!isLocked}
      elementsSelectable={!isLocked}
      panOnDrag={!isLocked}
    >
      <MiniMap />
      <Background variant="dots" gap={12} size={1} />
    </ReactFlow>
  );
}
