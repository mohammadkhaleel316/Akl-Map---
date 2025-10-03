'use client';

import { FileJson, FileText, Image as ImageIcon, Maximize, Minimize } from 'lucide-react';
import type { ReactFlowInstance } from '@xyflow/react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { exportAsJson, exportAsImage, exportAsPdf } from '@/lib/mindmap-export';

type ToolbarProps = {
  reactFlowInstance: ReactFlowInstance | null;
};

export default function Toolbar({ reactFlowInstance }: ToolbarProps) {
  const onJsonExport = () => {
    exportAsJson(reactFlowInstance);
  };

  const onImageExport = () => {
    exportAsImage(reactFlowInstance);
  }

  const onPdfExport = () => {
    exportAsPdf(reactFlowInstance);
  }

  const onZoomIn = () => {
    reactFlowInstance?.zoomIn({ duration: 300 });
  };

  const onZoomOut = () => {
    reactFlowInstance?.zoomOut({ duration: 300 });
  };

  const onFitView = () => {
    reactFlowInstance?.fitView({ duration: 300 });
  };
  
  const isDisabled = !reactFlowInstance || reactFlowInstance.getNodes().length === 0;

  return (
    <div className="absolute top-4 left-4 z-10">
      <TooltipProvider>
        <div className="flex items-center gap-2 rounded-lg bg-card border p-2 shadow-lg">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onZoomIn} disabled={isDisabled}>
                <Maximize className="h-5 w-5" />
                <span className="sr-only">تكبير</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>تكبير</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onZoomOut} disabled={isDisabled}>
                <Minimize className="h-5 w-5" />
                <span className="sr-only">تصغير</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>تصغير</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onFitView} disabled={isDisabled}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M20.994 11a8.999 8.999 0 1 0-8.999 8.999"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.5 10.5-2 2"/><path d="m21.5 10.5-2 2"/><path d="M12 12v-2"/></svg>
                <span className="sr-only">ملائمة الشاشة</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>ملائمة الشاشة</p>
            </TooltipContent>
          </Tooltip>

          <div className="h-6 w-px bg-border mx-1"></div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onJsonExport} disabled={isDisabled}>
                <FileJson className="h-5 w-5" />
                <span className="sr-only">تصدير كـ JSON</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>تصدير كـ JSON</p>
            </TooltipContent>
          </Tooltip>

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
