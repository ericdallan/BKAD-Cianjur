import { ExternalLink, FileText, X } from 'lucide-react';

interface EvidencePreviewModalProps {
    url: string | null;
    title?: string;
    onClose: () => void;
}

export default function EvidencePreviewModal({ url, title = 'Bukti Lampiran', onClose }: EvidencePreviewModalProps) {
    if (!url) return null;

    const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(url);

    return (
        <div
            className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-card shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <div className="flex items-center gap-2 truncate text-sm font-semibold text-foreground">
                        <FileText className="h-4 w-4 shrink-0 text-[#1a6b3c]" />
                        <span className="truncate">{title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                        >
                            <ExternalLink className="h-3.5 w-3.5" /> Buka Tab Baru
                        </a>
                        <button type="button" onClick={onClose} className="rounded-md p-1.5 hover:bg-muted">
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 items-center justify-center overflow-auto bg-black/5 p-4">
                    {isImage ? (
                        <img src={url} alt={title} className="max-h-[76vh] w-auto rounded-lg object-contain shadow-sm" />
                    ) : (
                        <iframe src={url} title={title} className="h-[76vh] w-full rounded-lg border bg-white" />
                    )}
                </div>
            </div>
        </div>
    );
}
