import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDeleteDialogProps {
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmDeleteDialog({
    open,
    title,
    description,
    confirmLabel = 'Ya, Hapus',
    loading = false,
    onConfirm,
    onCancel,
}: ConfirmDeleteDialogProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/50 p-4" onClick={onCancel}>
            <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fdeaea] text-[#c0392b]">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-foreground">{title}</h3>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
                        </div>
                    </div>
                    <button type="button" onClick={onCancel} className="rounded p-1 hover:bg-muted">
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="mt-5 flex justify-end gap-2">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onCancel}
                        className="rounded-lg border px-4 py-2 text-xs font-medium hover:bg-muted"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onConfirm}
                        className="rounded-lg bg-[#c0392b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a93226] disabled:opacity-60"
                    >
                        {loading ? 'Menghapus...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
