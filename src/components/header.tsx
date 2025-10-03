import Logo from "./logo";
import { SidebarTrigger, useSidebar } from "./ui/sidebar";

export default function AppHeader() {
  const { open } = useSidebar();
  return (
    <header className="grid grid-cols-3 h-16 items-center border-b px-4 shrink-0">
      <div className="flex items-center justify-start">
        {/* Placeholder for potential left-side content */}
      </div>
      <div className="flex items-center justify-center gap-3">
        <Logo className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-bold font-headline">
          Akl Map <span className="text-base font-normal text-muted-foreground">| عقل ماب</span>
        </h1>
      </div>
      <div className="flex items-center justify-end">
        {/* The sidebar trigger will be handled by the button on the sidebar itself */}
      </div>
    </header>
  );
}
