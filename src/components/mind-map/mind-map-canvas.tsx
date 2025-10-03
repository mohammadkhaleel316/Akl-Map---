
'use client';

import '@xyflow/react/dist/style.css';
import {
  Background,
  ReactFlow,
  type ReactFlowInstance,
  type NodeTypes,
} from '@xyflow/react';
import type { Dispatch, SetStateAction } from 'react';
import { useStore } from '@/lib/store';


type MindMapCanvasProps = {
  onInit: Dispatch<SetStateAction<ReactFlowInstance | null>>;
  nodeTypes?: NodeTypes;
};

export default function MindMapCanvas({
  onInit,
  nodeTypes,
}: MindMapCanvasProps) {
  const { nodes, edges, onNodesChange, onEdgesChange, isLocked, backgroundColor } = useStore();

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onInit={onInit}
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
      <Background variant="dots" gap={12} size={1} />
    </ReactFlow>
  );
}
