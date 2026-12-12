import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { SelectNative } from '@/Components/ui/select-native';
import { RichTextEditor } from '@/Components/RichTextEditor';
import { YouTubePlayer, YouTubeIcon } from '@/Components/YouTubePlayer';
import { isYouTubeUrl } from '@/lib/video';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect, useState } from 'react';
import { ArrowLeft, Image as ImageIcon, Trash2 } from 'lucide-react';
import PageHeader from '@/Components/Dashboard/PageHeader';

interface Props extends PageProps {
    defaultType?: string;
}

const INFORMASI_UPDATE_TYPES = ['publication', 'news', 'infographic', 'press_release'];

const typeOptions = [
    { value: 'publication', label: 'Publikasi (Informasi Update)' },
    { value: 'news', label: 'Berita Resmi PUPR (Informasi Update)' },
    { value: 'infographic', label: 'Infografis (Informasi Update)' },
    { value: 'press_release', label: 'Berita dan Siaran Pers (Informasi Update)' },
    { value: 'regulation', label: 'Regulasi' },
    { value: 'guideline', label: 'Pedoman' },
    { value: 'sop', label: 'SOP' },
    { value: 'faq', label: 'FAQ' },
    { value: 'tutorial', label: 'Tutorial' },
    { value: 'video_tutorial', label: 'Video Tutorial' },
    { value: 'external_link', label: 'Tautan Aplikasi Pendukung (Opsional)' },
];

export default function KnowledgeCreate({ defaultType = 'regulation' }: Props) {
    const initialType = defaultType === 'informasi_update' ? 'news' : defaultType;
    const isInitialPublic = INFORMASI_UPDATE_TYPES.includes(initialType);

    const form = useForm({
        title: '',
        document_type: initialType,
        category: '',
        content: '',
        tags: '',
        access: isInitialPublic ? 'public' : 'internal',
        external_url: '',
        file: null as File | null,
        cover_image: null as File | null,
    });

    const [coverPreview, setCoverPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!form.data.cover_image) {
            setCoverPreview(null);
            return;
        }
        const url = URL.createObjectURL(form.data.cover_image);
        setCoverPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [form.data.cover_image]);

    const handleTypeChange = (nextType: string) => {
        form.setData((prev) => ({
            ...prev,
            document_type: nextType,
            access: INFORMASI_UPDATE_TYPES.includes(nextType) ? 'public' : prev.access,
        }));
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('knowledge.store'), { forceFormData: true });
    };

    const isVideoType = form.data.document_type === 'video_tutorial';
    const isInformasiUpdate = INFORMASI_UPDATE_TYPES.includes(form.data.document_type);
    const hasYouTubeUrl = isYouTubeUrl(form.data.external_url);

    return (
        <AuthenticatedLayout>
            <Head title="Tambah Dokumen" />

            <div className="space-y-6 p-6">
                <PageHeader
                    title="Tambah Dokumen & Informasi Update"
                    description="Tambahkan publikasi, berita resmi PUPR, infografis, siaran pers, regulasi, SOP, pedoman, atau tutorial baru."
                    breadcrumbs={[
                        { label: 'Pusat Informasi', href: route('knowledge.index') },
                        { label: 'Basis Pengetahuan', href: route('knowledge.index') },
                        { label: 'Tambah Dokumen' },
                    ]}
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('knowledge.index')} className="gap-1.5">
                                <ArrowLeft className="h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                    }
                />

                <div className="mx-auto max-w-4xl">
                    <Card className="rounded-xl border border-slate-200/80 shadow-sm dark:border-slate-800">
                        <form
                            autoComplete="off"
                            noValidate
                            onSubmit={submit}
                            className="space-y-6 p-6"
                        >
                            <div>
                                <Label>Judul</Label>
                                <Input
                                    type="text"
                                    placeholder="Judul publikasi, berita, infografis, atau dokumen referensi"
                                    value={form.data.title}
                                    onChange={(e) => form.setData('title', e.target.value)}
                                    className="mt-1"
                                />
                                {form.errors.title && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <Label>Tipe Konten</Label>
                                    <SelectNative
                                        value={form.data.document_type}
                                        onChange={(e) => handleTypeChange(e.target.value)}
                                        className="mt-1"
                                    >
                                        {typeOptions.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </SelectNative>
                                </div>
                                <div>
                                    <Label>Kategori / Topik</Label>
                                    <Input
                                        type="text"
                                        value={form.data.category}
                                        onChange={(e) =>
                                            form.setData('category', e.target.value)
                                        }
                                        placeholder={
                                            isInformasiUpdate
                                                ? 'mis. Konektivitas / Jalan / SDA'
                                                : 'mis. Keuangan / SAKIP'
                                        }
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Akses</Label>
                                    <SelectNative
                                        value={form.data.access}
                                        onChange={(e) =>
                                            form.setData('access', e.target.value)
                                        }
                                        className="mt-1"
                                    >
                                        <option value="internal">Internal</option>
                                        <option value="public">Publik</option>
                                    </SelectNative>
                                </div>
                            </div>

                            {isInformasiUpdate && (
                                <div className="rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
                                    Konten dengan tipe ini akan tampil di halaman publik <strong>Informasi Update</strong> setelah akses diatur ke <strong>Publik</strong> dan statusnya <strong>Diterbitkan</strong>. Kolom <em>Kategori / Topik</em> otomatis menjadi filter Topik di sisi kiri halaman publik.
                                </div>
                            )}

                            {/* Upload Gambar Cover / Infografis */}
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
                                <Label className="flex items-center gap-1.5">
                                    <ImageIcon className="h-4 w-4 text-primary" />
                                    <span>
                                        {form.data.document_type === 'infographic'
                                            ? 'Upload Gambar Infografis (JPG/PNG/WEBP, maks. 5 MB)'
                                            : 'Upload Gambar Cover / Thumbnail (opsional, JPG/PNG/WEBP, maks. 5 MB)'}
                                    </span>
                                </Label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                                    onChange={(e) =>
                                        form.setData('cover_image', e.target.files?.[0] ?? null)
                                    }
                                    className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 dark:text-gray-400 dark:file:bg-primary/20 dark:file:text-primary"
                                />
                                {coverPreview && (
                                    <div className="mt-3 flex flex-col items-start gap-2">
                                        <img
                                            src={coverPreview}
                                            alt="Pratinjau gambar cover"
                                            className="max-h-56 rounded-xl border border-slate-200 object-contain shadow-xs dark:border-slate-700"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => form.setData('cover_image', null)}
                                            className="h-8 gap-1.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Hapus Pilihan Gambar
                                        </Button>
                                    </div>
                                )}
                                {form.errors.cover_image && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.cover_image}
                                    </p>
                                )}
                            </div>

                            {isVideoType && (
                                <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                                    <div className="flex items-start gap-2.5">
                                        <YouTubeIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                                        <div className="space-y-1">
                                            <p className="font-semibold">
                                                Gunakan Link / Embed YouTube untuk Video Tutorial
                                            </p>
                                            <p className="text-xs leading-relaxed opacity-90">
                                                Untuk menghemat ruang server dan memastikan video dapat diputar dengan lancar tanpa batas ukuran, masukkan link YouTube pada kolom tautan di bawah. Sistem akan otomatis memutar video secara langsung (auto-embed).
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <Label className="flex items-center gap-1.5">
                                    {isVideoType ? (
                                        <>
                                            <YouTubeIcon className="h-4 w-4 text-red-600" />
                                            <span>Tautan / URL Video YouTube</span>
                                        </>
                                    ) : (
                                        <span>Tautan Eksternal (opsional)</span>
                                    )}
                                </Label>
                                <Input
                                    type="text"
                                    value={form.data.external_url}
                                    onChange={(e) =>
                                        form.setData('external_url', e.target.value)
                                    }
                                    placeholder={
                                        isVideoType
                                            ? 'https://www.youtube.com/watch?v=... atau https://youtu.be/...'
                                            : 'https://...'
                                    }
                                    className="mt-1"
                                />
                                {form.errors.external_url && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.external_url}
                                    </p>
                                )}

                                {hasYouTubeUrl && (
                                    <div className="mt-3 space-y-1.5">
                                        <span className="text-xs font-medium text-slate-500">
                                            Pratinjau Video (Auto Embed):
                                        </span>
                                        <div className="max-w-xl overflow-hidden rounded-xl border border-slate-200 shadow-xs">
                                            <YouTubePlayer
                                                url={form.data.external_url}
                                                title="Preview Video"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div>
                                <Label>Konten / Deskripsi</Label>
                                <div className="mt-1">
                                    <RichTextEditor
                                        value={form.data.content}
                                        onChange={(html: string) => form.setData('content', html)}
                                        placeholder="Tulis isi berita, ringkasan publikasi, sumber data, atau penjelasan dokumen..."
                                    />
                                </div>
                                {form.errors.content && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.content}
                                    </p>
                                )}
                            </div>

                            <div>
                                <Label>Tag (pisahkan dengan koma)</Label>
                                <Input
                                    type="text"
                                    value={form.data.tags}
                                    onChange={(e) => form.setData('tags', e.target.value)}
                                    placeholder="mis. SAKIP, jembatan, infrastruktur, 2026"
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label>
                                    {isVideoType
                                        ? 'Lampiran Dokumen / Modul Pendukung (opsional)'
                                        : 'Lampiran Dokumen Unduhan (opsional, PDF/DOCX/XLSX/PPTX)'}
                                </Label>
                                <input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.xls,.xlsx,.pptx,.jpg,.jpeg,.png"
                                    onChange={(e) =>
                                        form.setData('file', e.target.files?.[0] ?? null)
                                    }
                                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 dark:text-gray-400 dark:file:bg-primary/20 dark:file:text-primary"
                                />
                                {isVideoType && (
                                    <p className="mt-1 text-xs text-slate-400">
                                        Hanya untuk dokumen modul/slide pendukung (PDF/PPT/DOC). Hindari upload video mentah ke file ini.
                                    </p>
                                )}
                                {form.errors.file && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.file}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-border">
                                <Button variant="ghost" asChild>
                                    <Link href={route('knowledge.index')}>Batal</Link>
                                </Button>
                                <Button type="submit" disabled={form.processing}>
                                    Simpan Dokumen
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
