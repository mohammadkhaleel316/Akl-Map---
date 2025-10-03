
'use client';

import { FileText, Image as ImageIcon, Expand, X } from 'lucide-react';
import type { ReactFlowInstance } from '@xyflow/react';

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
  onClose: () => void;
};

export default function Toolbar({ reactFlowInstance, onClose }: ToolbarProps) {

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
              <Button variant="ghost" size="icon" onClick={onImageExport} disabled={isDisabled}>
                <ImageIcon className="h-5 w-5" />
                <span className="sr-only">تصدير كـ PNG</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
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
            <TooltipContent side="right">
              <p>تصدير كـ PDF</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  );
}
