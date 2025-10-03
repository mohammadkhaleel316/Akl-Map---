
'use client';

import { Button } from '@/components/ui/button';
import { Plus, Trash2, Pencil, Palette, ZoomIn, ZoomOut, RotateCcw, RotateCw } from 'lucide-react';
import { MouseEvent } from 'react';
import { useStore } from '@/lib/store';

type NodeToolbarProps = {
  nodeId: string;
  onEdit: () => void;
  currentColor: string;
};

export default function NodeToolbar({
  nodeId,
  onEdit,
  currentColor,
}: NodeToolbarProps) {
    
  const { addNode, deleteNode, updateNodeColor, updateNodeFontSize, updateNodeRotation } = useStore();
  const stopPropagation = (e: MouseEvent) => e.stopPropagation();

  return (
    <div
      className="nodrag nopan absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 bg-background border rounded-lg shadow-lg z-10"
      onMouseDown={stopPropagation}
      onClick={stopPropagation}
      onDoubleClick={stopPropagation}
    >
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
        <Pencil className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => addNode(nodeId)}>
        <Plus className="h-4 w-4" />
      </Button>
      <div className="relative">
        <label htmlFor={`color-picker-${nodeId}`} className="cursor-pointer h-8 w-8 flex items-center justify-center hover:bg-accent rounded-md">
          <Palette className="h-4 w-4" />
        </label>
        <input
          id={`color-picker-${nodeId}`}
          type="color"
          defaultValue={currentColor}
          onChange={(e) => updateNodeColor(nodeId, e.target.value)}
          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
        />
      </div>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateNodeFontSize(nodeId, 2)}>
        <ZoomIn className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateNodeFontSize(nodeId, -2)}>
        <ZoomOut className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateNodeRotation(nodeId, -15)}>
        <RotateCcw className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateNodeRotation(nodeId, 15)}>
        <RotateCw className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => deleteNode(nodeId)}>
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
    </div>
  );
}
