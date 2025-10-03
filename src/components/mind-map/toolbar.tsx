
'use client';

import { FileText, Image as ImageIcon, Plus, Expand, Wrench } from 'lucide-react';
import type { ReactFlowInstance } from '@xyflow/react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { exportAsImage, exportAsPdf } from '@/lib/mindmap-export';

type ToolbarProps = {
  reactFlowInstance: ReactFlowInstance | null;
  onAddNode: () => void;
};

export default function Toolbar({ reactFlowInstance, onAddNode }: ToolbarProps) {
  const [isMenuOpen, setMenuOpen] = useState(false);

  const onImageExport = () => {
    exportAsImage(reactFlowInstance);
  }

  const onPdfExport = () => {
    exportAsPdf(reactFlowInstance);
  }

  const onFitView = () => {
    reactFlowInstance?.fitView({ duration: 300 });
  };
  
  const isDisabled = !reactFlowInstance || reactFlowInstance.getNodes().length === 0;

  return (
    <div className="absolute top-4 right-4 z-10">
      <TooltipProvider>
        <div className="flex items-center gap-2 rounded-lg bg-card border p-2 shadow-lg">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onAddNode}>
                <Plus className="h-5 w-5" />
                <span className="sr-only">إضافة عقدة</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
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
            <TooltipContent side="bottom">
              <p>ملائمة الشاشة</p>
            </TooltipContent>
          </Tooltip>

          <div className="w-px h-6 bg-border mx-1"></div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onImageExport} disabled={isDisabled}>
                <ImageIcon className="h-5 w-5" />
                <span className="sr-only">تصدير كـ PNG</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>تصدير كـ PNG</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onPdfExport} disabled={isDisabled}>
                <FileText className="h-5 w-5" />
                <span className="sr-only">تصدير كـ PDF</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>تصدير كـ PDF</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  );
}
