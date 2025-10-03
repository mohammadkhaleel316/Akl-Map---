
'use client';

import { Expand, Lock, Palette, Unlock, X, ZoomIn, ZoomOut } from 'lucide-react';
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
  onToggleLock: () => void;
  isLocked: boolean;
  onBackgroundColorChange: (color: string) => void;
  backgroundColor: string;
};

export default function Toolbar({ 
    reactFlowInstance, 
    onClose, 
    onToggleLock, 
    isLocked, 
    onBackgroundColorChange,
    backgroundColor
}: ToolbarProps) {

  const onFitView = () => {
    reactFlowInstance?.fitView({ duration: 300 });
  };
  
  const onZoomIn = () => {
    reactFlowInstance?.zoomIn({ duration: 300 });
  };

  const onZoomOut = () => {
    reactFlowInstance?.zoomOut({ duration: 300 });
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
              <Button variant="ghost" size="icon" onClick={onToggleLock}>
                {isLocked ? <Lock className="h-5 w-5" /> : <Unlock className="h-5 w-5" />}
                <span className="sr-only">{isLocked ? 'فتح القفل' : 'قفل'}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>{isLocked ? 'فتح القفل' : 'قفل الحركة'}</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onZoomIn} disabled={isDisabled}>
                <ZoomIn className="h-5 w-5" />
                <span className="sr-only">تكبير</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>تكبير</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onZoomOut} disabled={isDisabled}>
                <ZoomOut className="h-5 w-5" />
                <span className="sr-only">تصغير</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>تصغير</p>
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

          <div className="w-full h-px bg-border my-1"></div>

          <Tooltip>
            <TooltipTrigger asChild>
              <div className="relative">
                <label htmlFor="bg-color-picker" className="cursor-pointer">
                  <Palette className="h-5 w-5" />
                  <input
                    id="bg-color-picker"
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => onBackgroundColorChange(e.target.value)}
                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                  />
                </label>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>لون الخلفية</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  );
}
