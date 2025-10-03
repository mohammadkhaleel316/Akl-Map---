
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
  type NodeTypes,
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
  nodeTypes?: NodeTypes;
  backgroundColor: string;
};

export default function MindMapCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onInit,
  onPaneClick,
  isLocked,
  nodeTypes,
  backgroundColor,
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
      style={{ backgroundColor }}
      proOptions={{ hideAttribution: true }}
      nodeOrigin={[0.5, 0.5]}
      nodesDraggable={!isLocked}
      nodesConnectable={!isLocked}
      elementsSelectable={!isLocked}
      panOnDrag={!isLocked}
      nodeTypes={nodeTypes}
    >
      <MiniMap />
      <Background variant="dots" gap={12} size={1} />
    </ReactFlow>
  );
}
