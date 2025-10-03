'use client';

import { FileJson, FileText, Image as ImageIcon, Maximize, Minimize, Lock, Unlock } from 'lucide-react';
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
  
  const isDisabled = !reactFlowInstance || reactFlowInstance.getNodes().length === 0;

  return (
    <div className="absolute top-4 right-4 z-10">
      <TooltipProvider>
        <div className="flex items-center gap-2 rounded-lg bg-card border p-2 shadow-lg">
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
