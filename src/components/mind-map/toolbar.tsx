
'use client';

import { Expand, Lock, Palette, Unlock, X, ZoomIn, ZoomOut, Shapes, Share2 } from 'lucide-react';
import type { ReactFlowInstance } from '@xyflow/react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { useStore } from '@/lib/store';
import { useState } from 'react';

type ToolbarProps = {
  reactFlowInstance: ReactFlowInstance | null;
  onClose: () => void;
};

export default function Toolbar({ 
    reactFlowInstance, 
    onClose
}: ToolbarProps) {

  const { 
      isLocked, 
      toggleLock, 
      backgroundColor, 
      setBackgroundColor,
      setAllNodesShape,
      setAllEdgesType,
      toggleAllEdgesAnimation,
      edges
  } = useStore();

  const [isAnimated, setIsAnimated] = useState(edges.every(e => e.animated));

  const onFitView = () => {
    reactFlowInstance?.fitView({ duration: 300 });
  };
  
  const onZoomIn = () => {
    reactFlowInstance?.zoomIn({ duration: 300 });
  };

  const onZoomOut = () => {
    reactFlowInstance?.zoomOut({ duration: 300 });
  };
  
  const handleAnimationChange = (checked: boolean) => {
    setIsAnimated(checked);
    toggleAllEdgesAnimation(checked);
  }

  const isDisabled = !reactFlowInstance || reactFlowInstance.getNodes().length === 0;

  return (
    <div className="absolute top-4 left-4 z-10">
      <TooltipProvider>
        <div className="flex flex-col items-center gap-2 rounded-lg bg-card border p-2 shadow-lg relative">
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onClose} className="absolute -top-3 -right-3 h-6 w-6 bg-secondary rounded-full">
                <X className="h-4 w-4" />
                <span className="sr-only">إغلاق</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>إغلاق</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={toggleLock}>
                {isLocked ? <Lock className="h-5 w-5" /> : <Unlock className="h-5 w-5" />}
                <span className="sr-only">{isLocked ? 'فتح القفل' : 'قفل'}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>{isLocked ? 'فتح القفل' : 'قفل الحركة'}</p>
            </TooltipContent>
          </Tooltip>
          
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" disabled={isDisabled}>
                    <Shapes className="h-5 w-5" />
                    <span className="sr-only">تغيير شكل العقد</span>
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>تغيير شكل العقد</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent side="right">
              <DropdownMenuItem onClick={() => setAllNodesShape('rectangle')}>مستطيل</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setAllNodesShape('circle')}>دائرة</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setAllNodesShape('diamond')}>معين</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" disabled={isDisabled}>
                    <Share2 className="h-5 w-5" />
                    <span className="sr-only">تغيير نمط الخطوط</span>
                  </Button>
                </DropdownMenuTrigger>              
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>تغيير نمط الخطوط</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent side="right">
              <DropdownMenuItem onClick={() => setAllEdgesType('default')}>منحني (Bezier)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setAllEdgesType('straight')}>مستقيم</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setAllEdgesType('step')}>متدرج</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setAllEdgesType('smoothstep')}>منحني ناعم</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={isAnimated} onCheckedChange={handleAnimationChange}>
                خطوط متحركة
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="w-full h-px bg-border my-1"></div>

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
              <div className="relative p-2 rounded-md hover:bg-accent">
                <label htmlFor="bg-color-picker" className="cursor-pointer">
                  <Palette className="h-5 w-5" />
                  <input
                    id="bg-color-picker"
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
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
