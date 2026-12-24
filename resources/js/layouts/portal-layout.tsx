import AppFooter from '@/components/sibkat/app-footer';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { BarChart3, CheckCircle2, FileText, Landmark, LayoutDashboard, LogIn, Map as MapIcon, Megaphone, Menu, X } from 'lucide-react';
import { type PropsWithChildren, useEffect, useState } from 'react';

interface PortalLayoutProps extends PropsWithChildren {
    title: string;
    activeNav: 'peta' | 'statistik' | 'laporan' | 'aspirasi';
}

export default function PortalLayout({ title, activeNav, children }: PortalLayoutProps) {
    const { auth, flash } = usePage<SharedData>().props;
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (flash?.success) {
            setToastMessage(flash.success);
            const timer = setTimeout(() => setToastMessage(null), 4500);
            return () => clearTimeout(timer);
        }
    }, [flash?.success]);

    const navBtnClass = (key: PortalLayoutProps['activeNav'], accent = false) => {
        const isActive = activeNav === key;
        if (isActive) {
            return 'inline-flex items-center gap-1.5 rounded-md bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#1a6b3c] shadow-xs transition';
        }
        if (accent) {
            return 'inline-flex items-center gap-1.5 rounded-md bg-[#c8930a] px-3.5 py-1.5 text-[13px] font-medium text-white transition hover:bg-[#b58408]';
        }
        return 'inline-flex items-center gap-1.5 rounded-md bg-white/12 px-3.5 py-1.5 text-[13px] font-medium text-white transition hover:bg-white/22';
    };

    const mobileBtnClass = (key: PortalLayoutProps['activeNav']) =>
        activeNav === key
            ? 'flex items-center gap-2.5 rounded-lg bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1a6b3c]'
            : 'flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-white/90 hover:bg-white/15';

    return (
        <div className="flex min-h-screen flex-col bg-[#f5f7f5] text-[#1a1a1a]">
            <Head title={title} />

            <nav className="fixed top-0 right-0 left-0 z-[1000] bg-[#1a6b3c] shadow-sm">
                <div className="flex h-14 items-center justify-between px-4 sm:px-8">
                    <Link href={route('home')} className="flex items-center gap-2.5 text-white">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c8930a] text-white shadow-xs">
                            <Landmark className="h-4 w-4" />
                        </div>
                        <div>
                            <div className="text-sm leading-tight font-semibold">SIBKAT Cianjur</div>
                            <div className="hidden text-[11px] opacity-80 sm:block">Sistem Informasi Barang &amp; Kekayaan Aset Daerah</div>
                        </div>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden items-center gap-1.5 md:flex">
                        <Link href={route('home')} className={navBtnClass('peta')}>
                            <MapIcon className="h-3.5 w-3.5" />
                            <span>Peta</span>
                        </Link>
                        <Link href={route('portal.statistik')} className={navBtnClass('statistik')}>
                            <BarChart3 className="h-3.5 w-3.5" />
                            <span>Statistik</span>
                        </Link>
                        <Link href={route('portal.laporan')} className={navBtnClass('laporan')}>
                            <FileText className="h-3.5 w-3.5" />
                            <span>Laporan</span>
                        </Link>
                        <Link href={route('portal.aspirasi.index')} className={navBtnClass('aspirasi', true)}>
                            <Megaphone className="h-3.5 w-3.5" />
                            <span>Aspirasi</span>
                        </Link>

                        <div className="mx-1 h-5 w-px bg-white/20" />

                        {auth?.user ? (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                            >
                                <LayoutDashboard className="h-3.5 w-3.5" />
                                <span>Admin</span>
                            </Link>
                        ) : (
                            <Link
                                href={route('login')}
                                className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                            >
                                <LogIn className="h-3.5 w-3.5" />
                                <span>Login Admin</span>
                            </Link>
                        )}
                    </div>

                    {/* Mobile Hamburger */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-label="Toggle Menu"
                        className="inline-flex items-center justify-center rounded-lg bg-white/12 p-2 text-white hover:bg-white/22 md:hidden"
                    >
                        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>

                {/* Mobile Slide-Down Drawer */}
                {mobileMenuOpen && (
                    <div className="space-y-1 border-t border-white/15 bg-[#14532d] px-4 py-3 md:hidden">
                        <Link href={route('home')} onClick={() => setMobileMenuOpen(false)} className={mobileBtnClass('peta')}>
                            <MapIcon className="h-4 w-4" /> Peta Aset Daerah
                        </Link>
                        <Link href={route('portal.statistik')} onClick={() => setMobileMenuOpen(false)} className={mobileBtnClass('statistik')}>
                            <BarChart3 className="h-4 w-4" /> Statistik
                        </Link>
                        <Link href={route('portal.laporan')} onClick={() => setMobileMenuOpen(false)} className={mobileBtnClass('laporan')}>
                            <FileText className="h-4 w-4" /> Laporan Aset
                        </Link>
                        <Link href={route('portal.aspirasi.index')} onClick={() => setMobileMenuOpen(false)} className={mobileBtnClass('aspirasi')}>
                            <Megaphone className="h-4 w-4" /> Aspirasi Masyarakat
                        </Link>
                        <div className="my-2 h-px bg-white/15" />
                        {auth?.user ? (
                            <Link
                                href={route('dashboard')}
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2.5 rounded-lg bg-[#c8930a] px-3.5 py-2.5 text-sm font-semibold text-white"
                            >
                                <LayoutDashboard className="h-4 w-4" /> Panel Admin BKAD
                            </Link>
                        ) : (
                            <Link
                                href={route('login')}
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2.5 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white"
                            >
                                <LogIn className="h-4 w-4" /> Login Admin BKAD
                            </Link>
                        )}
                    </div>
                )}
            </nav>

            <main className="flex-1 pt-14">{children}</main>

            <AppFooter />

            {toastMessage && (
                <div className="fixed right-5 bottom-5 z-[9999] flex items-center gap-2.5 rounded-lg bg-[#1a6b3c] px-4 py-3 text-sm font-medium text-white shadow-lg">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{toastMessage}</span>
                    <button type="button" onClick={() => setToastMessage(null)} className="ml-1 opacity-80 hover:opacity-100">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
