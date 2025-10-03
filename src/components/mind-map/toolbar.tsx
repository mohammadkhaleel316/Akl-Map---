
'use client';

import { Expand, Lock, Palette, Unlock, ZoomIn, ZoomOut, Shapes, Share2 } from 'lucide-react';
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
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useStore } from '@/lib/store';
import { useState } from 'react';

type ToolbarProps = {
  reactFlowInstance: ReactFlowInstance | null;
};

export default function Toolbar({ 
    reactFlowInstance, 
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
    <div className="absolute top-2 left-2 z-10">
      <TooltipProvider>
        <div className="grid grid-cols-4 gap-1 rounded-lg bg-card border p-1 shadow-lg">
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onZoomIn} disabled={isDisabled} className="h-8 w-8">
                <ZoomIn className="h-4 w-4" />
                <span className="sr-only">تكبير</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>تكبير</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onZoomOut} disabled={isDisabled} className="h-8 w-8">
                <ZoomOut className="h-4 w-4" />
                <span className="sr-only">تصغير</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>تصغير</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onFitView} disabled={isDisabled} className="h-8 w-8">
                <Expand className="h-4 w-4" />
                <span className="sr-only">ملائمة الشاشة</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>ملائمة الشاشة</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={toggleLock} className="h-8 w-8">
                {isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                <span className="sr-only">{isLocked ? 'فتح القفل' : 'قفل'}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>{isLocked ? 'فتح القفل' : 'قفل الحركة'}</p>
            </TooltipContent>
          </Tooltip>
          
          <DropdownMenu>
            <Tooltip>
                <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={isDisabled} className="h-8 w-8">
                    <Shapes className="h-4 w-4" />
                    <span className="sr-only">تغيير شكل العقد</span>
                    </Button>
                </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                <p>تغيير شكل العقد</p>
                </TooltipContent>
            </Tooltip>
            <DropdownMenuContent side="bottom">
                <DropdownMenuItem onClick={() => setAllNodesShape('rectangle')}>مستطيل</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAllNodesShape('circle')}>دائرة</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAllNodesShape('diamond')}>معين</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAllNodesShape('pill')}>بيضاوي</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAllNodesShape('parallelogram')}>متوازي أضلاع</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" disabled={isDisabled} className="h-8 w-8">
                    <Share2 className="h-4 w-4" />
                    <span className="sr-only">تغيير نمط الخطوط</span>
                  </Button>
                </DropdownMenuTrigger>              
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>تغيير نمط الخطوط</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent side="bottom">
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

          <Tooltip>
            <TooltipTrigger asChild>
              <div className="relative h-8 w-8 flex items-center justify-center rounded-md hover:bg-accent">
                <label htmlFor="bg-color-picker" className="cursor-pointer">
                  <Palette className="h-4 w-4" />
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
            <TooltipContent side="bottom">
              <p>لون الخلفية</p>
            </TooltipContent>
          </Tooltip>

        </div>
      </TooltipProvider>
    </div>
  );
}
