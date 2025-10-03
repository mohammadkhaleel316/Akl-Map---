
'use client';

import type { Node } from '@xyflow/react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type NodeToolbarProps = {
  node: Node;
  onDelete: () => void;
  onAdd: () => void;
};

export default function NodeToolbar({ node, onDelete, onAdd }: NodeToolbarProps) {
  if (!node.selected || !node.position) {
    return null;
  }
  
  const style = {
    position: 'absolute',
    transform: `translate(-50%, -100%)`,
    top: `${node.position.y - (node.height ? node.height / 2 : 25) -10}px`,
    left: `${node.position.x}px`,
    zIndex: 10,
  };

  return (
    <div style={style} className="nodrag nopan">
      <TooltipProvider>
        <div className="flex items-center gap-1 rounded-lg bg-card border p-1 shadow-lg">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onAdd}>
                <Plus className="h-4 w-4" />
                <span className="sr-only">إضافة عقدة</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              <p>إضافة عقدة</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onDelete}>
                <Trash2 className="h-4 w-4 text-destructive" />
                <span className="sr-only">حذف العقدة</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              <p>حذف العقدة</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  );
}
