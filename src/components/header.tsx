
'use client';
import { useState, useEffect } from "react";
import { BrainCircuit, PanelLeftOpen, PanelRightOpen, ImageDown, FileDown } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Button } from "./ui/button";
import { useSidebar } from "./ui/sidebar";
import { cn } from "@/lib/utils";

type AppHeaderProps = {
  onExportImage: () => void;
  onExportPdf: () => void;
  isMapEmpty: boolean;
};

export default function AppHeader({ onExportImage, onExportPdf, isMapEmpty }: AppHeaderProps) {
  const { open, toggleSidebar } = useSidebar();
  const [isPulsing, setIsPulsing] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPulsing(false);
    }, 5000); // Stop pulsing after 5 seconds

    return () => clearTimeout(timer);
  }, []);
  
  return (
    <header className="flex h-16 items-center justify-between border-b px-4 shrink-0 z-20 bg-background/80 backdrop-blur-sm">
      <div className="flex items-center gap-2">
         <TooltipProvider>
           <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={toggleSidebar}
                className={cn(
                    isPulsing && !open && 'animate-pulse bg-primary/20 ring-2 ring-primary/50'
                )}
               >
                {open ? <PanelRightOpen /> : <PanelLeftOpen />}
                <span className="sr-only">{open ? 'إغلاق' : 'فتح'} الشريط الجانبي</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{open ? 'إغلاق' : 'فتح'} الشريط الجانبي</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      
      <div className="flex items-center justify-center flex-1 min-w-0">
        <BrainCircuit className="h-10 w-10 text-primary drop-shadow -mr-1" />
        <div className="flex flex-col items-start justify-center">
          <h1 className="text-xl font-bold font-headline truncate leading-tight">
            Akl Map
          </h1>
          <span className="text-xs font-bold text-muted-foreground leading-tight -mt-0.5">عقل ماب</span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={onExportImage} disabled={isMapEmpty}>
                <ImageDown className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">تصدير صورة</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>تصدير كملف PNG</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={onExportPdf} disabled={isMapEmpty}>
                <FileDown className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">تصدير PDF</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>تصدير كملف PDF</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </header>
  );
}
