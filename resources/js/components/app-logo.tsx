import { Landmark } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-[#c8930a] text-white shadow-xs">
                <Landmark className="size-4" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold text-sidebar-foreground">SIBKAT Cianjur</span>
                <span className="truncate text-[11px] text-sidebar-foreground/75">Admin BKAD</span>
            </div>
        </>
    );
}
