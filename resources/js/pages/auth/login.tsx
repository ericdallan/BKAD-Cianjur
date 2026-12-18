import InputError from '@/components/input-error';
import { Checkbox } from '@/components/ui/checkbox';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Landmark, LoaderCircle, Lock, Mail, ShieldCheck } from 'lucide-react';
import { type FormEventHandler } from 'react';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="grid min-h-screen grid-cols-1 bg-[#f5f7f5] lg:grid-cols-2">
            <Head title="Login Admin BKAD" />

            {/* Left Brand Panel */}
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0f4a28] via-[#1a6b3c] to-[#1e7d44] p-12 text-white lg:flex">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#c8930a] text-white shadow-md">
                        <Landmark className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="text-lg font-bold tracking-tight">SIBKAT Cianjur</div>
                        <div className="text-xs text-white/80">BKAD Kabupaten Cianjur</div>
                    </div>
                </div>

                <div className="max-w-md space-y-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#f5cc66]" />
                        Portal Administrasi Internal
                    </span>
                    <h1 className="text-3xl leading-snug font-bold">Sistem Informasi Barang &amp; Kekayaan Aset Daerah</h1>
                    <p className="text-sm leading-relaxed text-white/85">
                        Kelola data wilayah kecamatan dan desa/kelurahan, inventarisasi aset daerah beserta titik koordinat, jadwal pemeliharaan,
                        serta tindak lanjut aspirasi masyarakat secara terpadu.
                    </p>
                </div>

                <div className="text-xs text-white/70">
                    &copy; {new Date().getFullYear()} Badan Keuangan dan Aset Daerah (BKAD) Kabupaten Cianjur
                </div>
            </aside>

            {/* Right Login Form Panel */}
            <main className="flex flex-col items-center justify-center p-6 sm:p-10">
                <div className="w-full max-w-md">
                    <div className="mb-6 flex items-center justify-between">
                        <Link
                            href={route('home')}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1a6b3c] hover:underline"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Portal Publik
                        </Link>
                        <div className="flex items-center gap-2 lg:hidden">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1a6b3c] text-white">
                                <Landmark className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-bold text-[#1a6b3c]">SIBKAT Cianjur</span>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#d8e4da] bg-white p-7 shadow-sm sm:p-8">
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-[#1a1a1a]">Masuk Panel Admin</h2>
                            <p className="mt-1 text-xs text-[#666]">Masukkan email dan password akun petugas BKAD Anda.</p>
                        </div>

                        {status && (
                            <div className="mb-4 rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-3.5 py-2.5 text-xs font-medium text-[#1a6b3c]">
                                {status}
                            </div>
                        )}

                        <form className="space-y-4" onSubmit={submit}>
                            <div>
                                <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-[#333]">
                                    Alamat Email
                                </label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#888]" />
                                    <input
                                        id="email"
                                        type="email"
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="admin@bkad-cianjur.go.id"
                                        className="w-full rounded-lg border border-[#d8e4da] bg-[#f8fbf9] py-2 pr-3 pl-9 text-sm text-[#1a1a1a] focus:border-[#1a6b3c] focus:bg-white focus:outline-none"
                                    />
                                </div>
                                <InputError message={errors.email} className="mt-1" />
                            </div>

                            <div>
                                <div className="mb-1.5 flex items-center justify-between">
                                    <label htmlFor="password" className="block text-xs font-semibold text-[#333]">
                                        Password
                                    </label>
                                    {canResetPassword && (
                                        <Link
                                            href={route('password.request')}
                                            className="text-xs font-medium text-[#1a6b3c] hover:underline"
                                            tabIndex={5}
                                        >
                                            Lupa password?
                                        </Link>
                                    )}
                                </div>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#888]" />
                                    <input
                                        id="password"
                                        type="password"
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Masukkan password"
                                        className="w-full rounded-lg border border-[#d8e4da] bg-[#f8fbf9] py-2 pr-3 pl-9 text-sm text-[#1a1a1a] focus:border-[#1a6b3c] focus:bg-white focus:outline-none"
                                    />
                                </div>
                                <InputError message={errors.password} className="mt-1" />
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                                <Checkbox
                                    id="remember"
                                    checked={data.remember}
                                    onCheckedChange={(checked) => setData('remember', Boolean(checked))}
                                    tabIndex={3}
                                />
                                <label htmlFor="remember" className="cursor-pointer text-xs text-[#555]">
                                    Ingat sesi saya
                                </label>
                            </div>

                            <button
                                type="submit"
                                tabIndex={4}
                                disabled={processing}
                                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1a6b3c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2d9e5f] disabled:opacity-60"
                            >
                                {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                                Masuk ke Dashboard
                            </button>
                        </form>

                        <div className="mt-6 border-t border-[#e5eee7] pt-4 text-center text-[11px] text-[#777]">
                            Akses khusus petugas BKAD. Hubungi administrator untuk pembuatan atau pemulihan akun.
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
