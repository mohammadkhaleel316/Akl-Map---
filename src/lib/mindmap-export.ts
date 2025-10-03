'use client';
import type { ReactFlowInstance } from '@xyflow/react';

export const exportAsJson = (reactFlowInstance: ReactFlowInstance | null) => {
  if (!reactFlowInstance) {
    console.error('React Flow instance not found.');
    return;
  }

  const flow = reactFlowInstance.toObject();
  const jsonString = JSON.stringify(flow, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = 'akl-map.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
