import Logo from "./logo";
import { SidebarTrigger, useSidebar } from "./ui/sidebar";

export default function AppHeader() {
  const { open } = useSidebar();
  return (
    <header className="flex h-16 items-center justify-between border-b px-4 shrink-0">
      <div className="flex items-center gap-3">
        <Logo className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-bold font-headline">
          Akl Map <span className="text-base font-normal text-muted-foreground">| عقل ماب</span>
        </h1>
      </div>
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      {open && (
        <div className="hidden md:block">
            <SidebarTrigger />
        </div>
      )}
    </header>
  );
}
