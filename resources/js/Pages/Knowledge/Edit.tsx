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
    document: {
        id: number;
        title: string;
        document_type: string;
        category: string | null;
        content: string | null;
        tags: string | null;
        access: string;
        version: number;
        status: string;
        file_path: string | null;
        cover_image: string | null;
        cover_image_url: string | null;
        external_url: string | null;
    };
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

export default function KnowledgeEdit({ document }: Props) {
    const form = useForm({
        title: document.title,
        document_type: document.document_type,
        category: document.category ?? '',
        content: document.content ?? '',
        tags: document.tags ?? '',
        access: document.access,
        external_url: document.external_url ?? '',
        file: null as File | null,
        cover_image: null as File | null,
        remove_cover_image: false,
        publish: false,
    });

    const [newCoverPreview, setNewCoverPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!form.data.cover_image) {
            setNewCoverPreview(null);
            return;
        }
        const url = URL.createObjectURL(form.data.cover_image);
        setNewCoverPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [form.data.cover_image]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        // Gunakan POST + _method: 'put' agar multipart/form-data (upload file & gambar) diproses PHP dengan benar
        form.transform((data) => ({
            ...data,
            _method: 'put',
        }));
        form.post(route('knowledge.update', document.id), {
            forceFormData: true,
        });
    };

    const isVideoType = form.data.document_type === 'video_tutorial';
    const isInformasiUpdate = INFORMASI_UPDATE_TYPES.includes(form.data.document_type);
    const hasYouTubeUrl = isYouTubeUrl(form.data.external_url);

    const activePreviewUrl =
        newCoverPreview ?? (!form.data.remove_cover_image ? document.cover_image_url : null);

    return (
        <AuthenticatedLayout>
            <Head title="Edit Dokumen" />

            <div className="space-y-6 p-6">
                <PageHeader
                    title="Edit Dokumen & Informasi Update"
                    description={`Memperbarui dokumen "${document.title}".`}
                    breadcrumbs={[
                        { label: 'Pusat Informasi', href: route('knowledge.index') },
                        { label: 'Basis Pengetahuan', href: route('knowledge.index') },
                        { label: 'Edit Dokumen' },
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
                                        onChange={(e) =>
                                            form.setData('document_type', e.target.value)
                                        }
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
                                        placeholder={
                                            isInformasiUpdate
                                                ? 'mis. Konektivitas / Jalan / SDA'
                                                : 'mis. Keuangan / SAKIP'
                                        }
                                        value={form.data.category}
                                        onChange={(e) =>
                                            form.setData('category', e.target.value)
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

                            {/* Upload / Ganti Gambar Cover / Infografis */}
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
                                <Label className="flex items-center gap-1.5">
                                    <ImageIcon className="h-4 w-4 text-primary" />
                                    <span>
                                        {form.data.document_type === 'infographic'
                                            ? 'Gambar Infografis (JPG/PNG/WEBP, maks. 5 MB)'
                                            : 'Gambar Cover / Thumbnail (opsional, JPG/PNG/WEBP, maks. 5 MB)'}
                                    </span>
                                </Label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                                    onChange={(e) => {
                                        const picked = e.target.files?.[0] ?? null;
                                        form.setData((prev) => ({
                                            ...prev,
                                            cover_image: picked,
                                            remove_cover_image: picked ? false : prev.remove_cover_image,
                                        }));
                                    }}
                                    className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 dark:text-gray-400 dark:file:bg-primary/20 dark:file:text-primary"
                                />
                                {activePreviewUrl && (
                                    <div className="mt-3 flex flex-col items-start gap-2">
                                        <img
                                            src={activePreviewUrl}
                                            alt="Pratinjau gambar cover"
                                            className="max-h-56 rounded-xl border border-slate-200 object-contain shadow-xs dark:border-slate-700"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                form.setData((prev) => ({
                                                    ...prev,
                                                    cover_image: null,
                                                    remove_cover_image: true,
                                                }));
                                            }}
                                            className="h-8 gap-1.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Hapus Gambar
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
                                    placeholder="mis. SAKIP, jembatan, infrastruktur, 2026"
                                    value={form.data.tags}
                                    onChange={(e) => form.setData('tags', e.target.value)}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label>
                                    {isVideoType
                                        ? 'Ganti Dokumen Pendukung (opsional)'
                                        : 'Ganti Lampiran Dokumen Unduhan (opsional)'}
                                </Label>
                                <input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.xls,.xlsx,.pptx,.jpg,.jpeg,.png"
                                    onChange={(e) =>
                                        form.setData('file', e.target.files?.[0] ?? null)
                                    }
                                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 dark:text-gray-400 dark:file:bg-primary/20 dark:file:text-primary"
                                />
                                {document.file_path && (
                                    <p className="mt-1 text-xs text-blue-600">
                                        File saat ini tersimpan:{' '}
                                        <a
                                            href={route('knowledge.download', document.id)}
                                            className="underline"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Unduh berkas lama
                                        </a>
                                    </p>
                                )}
                                {isVideoType && (
                                    <p className="mt-1 text-xs text-slate-400">
                                        Hanya untuk berkas modul/slide pendukung (PDF/PPT/DOC). Hindari upload file video mentah.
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
                                    Simpan Perubahan
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
