
import { BrainCircuit, PanelLeftOpen, PanelRightOpen, ImageDown, FileDown } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Button } from "./ui/button";
import { useSidebar } from "./ui/sidebar";

type AppHeaderProps = {
  onExportImage: () => void;
  onExportPdf: () => void;
  isMapEmpty: boolean;
};

export default function AppHeader({ onExportImage, onExportPdf, isMapEmpty }: AppHeaderProps) {

  const { open: isSidebarOpen, toggleSidebar } = useSidebar();
  
  return (
    <header className="flex h-16 items-center justify-between border-b px-4 shrink-0">
      <div className="flex items-center gap-2">
         <TooltipProvider>
           <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={toggleSidebar} className="md:hidden">
                {isSidebarOpen ? <PanelRightOpen /> : <PanelLeftOpen />}
                <span className="sr-only">{isSidebarOpen ? 'إغلاق' : 'فتح'} الشريط الجانبي</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isSidebarOpen ? 'إغلاق' : 'فتح'} الشريط الجانبي</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
         <Button variant="ghost" size="icon" onClick={toggleSidebar} className="hidden md:flex">
            {isSidebarOpen ? <PanelRightOpen /> : <PanelLeftOpen />}
            <span className="sr-only">{isSidebarOpen ? 'إغلاق' : 'فتح'} الشريط الجانبي</span>
        </Button>
      </div>
      
      <div className="flex items-center justify-center gap-1 flex-1 min-w-0">
        <BrainCircuit className="h-8 w-8 sm:h-9 sm:w-9 text-primary" />
        <h1 className="text-lg sm:text-xl font-bold font-headline truncate">
          Akl Map <span className="hidden sm:inline text-base font-normal text-muted-foreground">| عقل ماب</span>
        </h1>
      </div>

      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={onExportImage} disabled={isMapEmpty}>
                <ImageDown className="h-4 w-4" />
                <span className="hidden sm:inline ml-2">تصدير صورة</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>تصدير كملف PNG</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={onExportPdf} disabled={isMapEmpty}>
                <FileDown className="h-4 w-4" />
                <span className="hidden sm:inline ml-2">تصدير PDF</span>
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
