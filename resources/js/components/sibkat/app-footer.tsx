import { ExternalLink } from 'lucide-react';

export default function AppFooter() {
    return (
        <footer className="border-t border-[#d8e4da] bg-white px-4 py-3.5 text-xs text-[#55665a] sm:px-8 print:hidden">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2.5 sm:flex-row">
                <div>&copy; {new Date().getFullYear()} SIBKAT Cianjur &middot; BKAD Kabupaten Cianjur</div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <span className="font-medium text-[#1a1a1a]">Dev by Subagja Eric Dallan</span>
                    <a
                        href="https://ericdallan.github.io/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#1a6b3c]/30 bg-[#e8f5ee] px-2.5 py-1 text-[11px] font-semibold text-[#1a6b3c] transition hover:bg-[#1a6b3c] hover:text-white"
                    >
                        <span>Lihat Profil &amp; CV</span>
                        <ExternalLink className="h-3 w-3" />
                    </a>
                </div>
            </div>
        </footer>
    );
}
