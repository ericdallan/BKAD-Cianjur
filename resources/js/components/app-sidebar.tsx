import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavGroup, type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Boxes, Building2, FileBarChart2, Globe, History, LayoutGrid, Mail, MapPin, Megaphone, Users, Wrench } from 'lucide-react';
import AppLogo from './app-logo';

const footerNavItems: NavItem[] = [
    {
        title: 'Portal Publik SIBKAT',
        url: '/',
        icon: Globe,
    },
];

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const role = auth.user?.role ?? 'admin_bkad';
    const isSuperAdmin = role === 'super_admin';
    const isAdminOrAbove = role === 'super_admin' || role === 'admin_bkad';

    const navGroups: NavGroup[] = [
        {
            title: 'Utama',
            items: [{ title: 'Dashboard', url: '/dashboard', icon: LayoutGrid }],
        },
        ...(isAdminOrAbove
            ? [
                  {
                      title: 'Master Wilayah',
                      items: [
                          { title: 'Kelola Kecamatan', url: '/admin/kecamatans', icon: MapPin },
                          { title: 'Kelola Desa/Kel', url: '/admin/desas', icon: Building2 },
                      ],
                  },
              ]
            : []),
        {
            title: 'Pengelolaan Aset',
            items: [
                { title: 'Kelola Aset', url: '/admin/asets', icon: Boxes },
                { title: 'Maintenance Aset', url: '/admin/maintenances', icon: Wrench },
            ],
        },
        {
            title: 'Layanan & Laporan',
            items: [
                { title: 'Kelola Aspirasi', url: '/admin/aspirasis', icon: Megaphone },
                { title: 'Laporan', url: '/admin/reports', icon: FileBarChart2 },
            ],
        },
        ...(isAdminOrAbove
            ? [
                  {
                      title: 'Administrasi',
                      items: [
                          ...(isSuperAdmin
                              ? [
                                    { title: 'Manajemen User', url: '/admin/users', icon: Users },
                                    { title: 'Pengaturan Email', url: '/admin/mail-settings', icon: Mail },
                                ]
                              : []),
                          { title: 'Audit Log', url: '/admin/audit-logs', icon: History },
                      ],
                  },
              ]
            : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard">
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain groups={navGroups} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
