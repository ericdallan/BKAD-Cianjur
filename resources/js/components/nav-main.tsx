import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavGroup } from '@/types';
import { Link, usePage } from '@inertiajs/react';

function isRouteActive(currentPath: string, targetUrl: string): boolean {
    if (targetUrl === '/dashboard') {
        return currentPath === '/dashboard';
    }
    return currentPath === targetUrl || currentPath.startsWith(`${targetUrl}/`);
}

export function NavMain({ groups = [] }: { groups: NavGroup[] }) {
    const { url } = usePage();
    const currentPath = url.split('?')[0];

    return (
        <>
            {groups.map((group) => (
                <SidebarGroup key={group.title} className="px-2 py-1">
                    <SidebarGroupLabel className="text-[11px] font-semibold tracking-wider text-sidebar-foreground/60 uppercase">
                        {group.title}
                    </SidebarGroupLabel>
                    <SidebarMenu>
                        {group.items.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton asChild isActive={isRouteActive(currentPath, item.url)} tooltip={{ children: item.title }}>
                                    <Link href={item.url}>
                                        {item.icon && <item.icon />}
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </>
    );
}
