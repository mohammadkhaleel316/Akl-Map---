
import { BrainCircuit, PanelLeftOpen, PanelRightOpen, Wrench } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Button } from "./ui/button";
import { useSidebar } from "./ui/sidebar";

type AppHeaderProps = {
  onToggleToolbar: () => void;
  isToolbarOpen: boolean;
  onExportImage: () => void;
  onExportPdf: () => void;
  isMapEmpty: boolean;
};

export default function AppHeader({ onToggleToolbar }: AppHeaderProps) {

  const { open: isSidebarOpen, toggleSidebar } = useSidebar();
  
  return (
    <header className="grid grid-cols-3 h-16 items-center border-b px-4 shrink-0">
      <div className="flex items-center justify-start gap-2">
        <TooltipProvider>
           <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onToggleToolbar}>
                <Wrench className="h-5 w-5" />
                <span className="sr-only">إظهار شريط الأدوات</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>شريط الأدوات</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div className="flex items-center justify-center gap-2">
        <BrainCircuit className="h-9 w-9 text-primary" />
        <h1 className="text-xl font-bold font-headline">
          Akl Map <span className="text-base font-normal text-muted-foreground">| عقل ماب</span>
        </h1>
      </div>
      <div className="flex items-center justify-end gap-2">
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
    </header>
  );
}
