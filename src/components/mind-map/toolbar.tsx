
'use client';

import { Expand, Plus, X } from 'lucide-react';
import type { ReactFlowInstance } from '@xyflow/react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type ToolbarProps = {
  reactFlowInstance: ReactFlowInstance | null;
  onClose: () => void;
  onAddNode: () => void;
};

export default function Toolbar({ reactFlowInstance, onClose, onAddNode }: ToolbarProps) {

  const onFitView = () => {
    reactFlowInstance?.fitView({ duration: 300 });
  };
  
  const isDisabled = !reactFlowInstance || reactFlowInstance.getNodes().length === 0;

  return (
    <div className="absolute top-4 left-4 z-10">
      <TooltipProvider>
        <div className="flex flex-col items-center gap-2 rounded-lg bg-card border p-2 shadow-lg">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-5 w-5" />
                <span className="sr-only">إغلاق</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>إغلاق</p>
            </TooltipContent>
          </Tooltip>

          <div className="w-full h-px bg-border my-1"></div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onAddNode}>
                <Plus className="h-5 w-5" />
                <span className="sr-only">إضافة عقدة</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>إضافة عقدة</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onFitView} disabled={isDisabled}>
                <Expand className="h-5 w-5" />
                <span className="sr-only">ملائمة الشاشة</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>ملائمة الشاشة</p>
            </TooltipContent>
          </Tooltip>

        </div>
      </TooltipProvider>
    </div>
  );
}
