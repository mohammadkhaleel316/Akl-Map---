import { PanelLeftOpen, PanelRightOpen, Wrench } from "lucide-react";
import Logo from "./logo";
import { useSidebar } from "./ui/sidebar";
import { Button } from "./ui/button";

type AppHeaderProps = {
  onToggleToolbar: () => void;
};

export default function AppHeader({ onToggleToolbar }: AppHeaderProps) {
  const { open, toggleSidebar } = useSidebar();
  
  return (
    <header className="grid grid-cols-3 h-16 items-center border-b px-4 shrink-0">
      <div className="flex items-center justify-start gap-2">
        <Button variant="ghost" size="icon" onClick={toggleSidebar}>
          {open ? <PanelLeftOpen /> : <PanelRightOpen />}
          <span className="sr-only">{open ? 'Close' : 'Open'} sidebar</span>
        </Button>
        <Button variant="ghost" size="icon" onClick={onToggleToolbar}>
            <Wrench />
            <span className="sr-only">Toggle Toolbar</span>
        </Button>
      </div>
      <div className="flex items-center justify-center gap-3">
        <Logo className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-bold font-headline">
          Akl Map <span className="text-base font-normal text-muted-foreground">| عقل ماب</span>
        </h1>
      </div>
      <div className="flex items-center justify-end">
        {/* Placeholder for potential right-side content */}
      </div>
    </header>
  );
}
