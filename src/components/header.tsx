import { FileText, Image as ImageIcon, Wrench, PanelLeftOpen, PanelRightOpen } from "lucide-react";
import Logo from "./logo";
import type { ReactFlowInstance } from "@xyflow/react";
import { exportAsImage, exportAsPdf } from "@/lib/mindmap-export";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Button } from "./ui/button";
import { useSidebar } from "./ui/sidebar";

type AppHeaderProps = {
  reactFlowInstance: ReactFlowInstance | null;
  hasNodes: boolean;
  onToggleToolbar: () => void;
  children?: React.ReactNode;
};

export default function AppHeader({ reactFlowInstance, hasNodes, onToggleToolbar, children }: AppHeaderProps) {
  const onImageExport = () => {
    exportAsImage(reactFlowInstance);
  };

  const onPdfExport = () => {
    exportAsPdf(reactFlowInstance);
  };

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
      <div className="flex items-center justify-center gap-3">
        <Logo className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-bold font-headline">
          Akl Map <span className="text-base font-normal text-muted-foreground">| عقل ماب</span>
        </h1>
      </div>
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
           <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onImageExport} disabled={!hasNodes}>
                <ImageIcon className="h-5 w-5" />
                <span className="sr-only">تصدير كـ PNG</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>تصدير كـ PNG</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onPdfExport} disabled={!hasNodes}>
                <FileText className="h-5 w-5" />
                <span className="sr-only">تصدير كـ PDF</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>تصدير كـ PDF</p>
            </TooltipContent>
          </Tooltip>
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
