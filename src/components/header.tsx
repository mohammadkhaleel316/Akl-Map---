
import { BrainCircuit, PanelLeftOpen, PanelRightOpen, ImageDown, FileDown, Settings } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Button } from "./ui/button";
import { useSidebar } from "./ui/sidebar";
import { Separator } from "./ui/separator";

type AppHeaderProps = {
  onExportImage: () => void;
  onExportPdf: () => void;
  onToggleToolbar: () => void;
  isMapEmpty: boolean;
};

export default function AppHeader({ onExportImage, onExportPdf, onToggleToolbar, isMapEmpty }: AppHeaderProps) {

  const { open: isSidebarOpen, toggleSidebar } = useSidebar();
  
  return (
    <header className="grid grid-cols-3 h-24 sm:h-16 items-center border-b px-4 shrink-0">
      <div className="flex items-center justify-start gap-2">
         <TooltipProvider>
           <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={toggleSidebar}>
                {isSidebarOpen ? <PanelRightOpen /> : <PanelLeftOpen />}
                <span className="sr-only">{isSidebarOpen ? 'إغلاق' : 'فتح'} الشريط الجانبي</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isSidebarOpen ? 'إغلاق' : 'فتح'} الشريط الجانبي</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div className="flex items-center justify-center gap-1">
        <BrainCircuit className="h-9 w-9 text-primary" />
        <h1 className="text-xl font-bold font-headline">
          Akl Map <span className="text-base font-normal text-muted-foreground">| عقل ماب</span>
        </h1>
      </div>
      <div className="flex items-center justify-end">
        <div className="flex flex-col sm:flex-row items-center gap-2">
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

            <Separator orientation="vertical" className="h-6 mx-2 hidden sm:block" />
            
            <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                <Button variant="outline" size="sm" onClick={onToggleToolbar} disabled={isMapEmpty}>
                    <Settings className="h-4 w-4" />
                    <span className="hidden sm:inline ml-2">الأدوات</span>
                </Button>
                </TooltipTrigger>
                <TooltipContent>
                <p>إظهار/إخفاء الأدوات</p>
                </TooltipContent>
            </Tooltip>
            </TooltipProvider>
        </div>
      </div>
    </header>
  );
}
