
'use client';

import { Button } from '@/components/ui/button';
import { Plus, Trash2, Pencil, Palette, Minus } from 'lucide-react';
import { MouseEvent } from 'react';

type NodeToolbarProps = {
  nodeId: string;
  onEdit: () => void;
  onAdd: () => void;
  onDelete: () => void;
  onColorChange: (color: string) => void;
  onSizeChange: (increment: number) => void;
  currentColor: string;
};

export default function NodeToolbar({
  nodeId,
  onEdit,
  onAdd,
  onDelete,
  onColorChange,
  onSizeChange,
  currentColor,
}: NodeToolbarProps) {
    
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
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onAdd}>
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
          onChange={(e) => onColorChange(e.target.value)}
          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
        />
      </div>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onSizeChange(20)}>
        <Plus className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onSizeChange(-20)}>
        <Minus className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onDelete}>
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
    </div>
  );
}
