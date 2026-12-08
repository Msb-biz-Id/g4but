import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PageHeader from '@/Components/Dashboard/PageHeader';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Textarea } from '@/Components/ui/textarea';
import { PageProps } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import {
    Building2,
    Camera,
    CheckCircle2,
    ClipboardList,
    Eye,
    FileText,
    ImagePlus,
    Pencil,
    Plus,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

interface AttachmentItem {
    id: number;
    file_path: string;
    file_name: string;
    file_type: string | null;
    file_size: number;
    caption: string | null;
    url: string;
}

interface UnitReportItem {
    id: number;
    organization_id: number;
    year: number;
    period: string;
    title: string;
    summary: string | null;
    notes: string | null;
    document_name: string | null;
    document_url: string | null;
    status: 'draft' | 'submitted' | 'reviewed';
    review_notes: string | null;
    reviewed_at: string | null;
    created_at: string;
    organization?: { id: number; code: string; name: string; type: string };
    user?: { id: number; name: string; email: string };
    reviewer?: { id: number; name: string } | null;
    attachments: AttachmentItem[];
}

interface OrganizationOption {
    id: number;
    code: string;
    name: string;
    type: string;
}

interface Props extends PageProps {
    reports: {
        data: UnitReportItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
    summary: {
        total_reports: number;
        total_photos: number;
        units_reported: number;
        total_units: number;
        reviewed_count: number;
    };
    selected_year: number;
    available_years: number[];
    organizations: OrganizationOption[];
    period_options: string[];
    filters: {
        year?: string | number;
        organization_id?: string | number;
        period?: string;
        status?: string;
    };
    can_manage: boolean;
    can_review: boolean;
    default_organization_id: number | null;
}

interface PendingPhoto {
    file: File;
    previewUrl: string;
    caption: string;
}

export default function UnitWorkReports({
    reports,
    summary,
    selected_year,
    available_years,
    organizations,
    period_options,
    filters,
    can_manage,
    can_review,
    default_organization_id,
}: Props) {
    const { flash } = usePage<PageProps>().props;

    // Filter state
    const [year, setYear] = useState<string>(String(selected_year));
    const [orgFilter, setOrgFilter] = useState<string>(String(filters.organization_id ?? ''));
    const [periodFilter, setPeriodFilter] = useState<string>(filters.period ?? '');
    const [search, setSearch] = useState('');

    // Form Modal state
    const [formOpen, setFormOpen] = useState(false);
    const [editingReport, setEditingReport] = useState<UnitReportItem | null>(null);
    const [formOrgId, setFormOrgId] = useState<string>(
        String(default_organization_id || organizations[0]?.id || '')
    );
    const [formYear, setFormYear] = useState<string>(String(selected_year));
    const [formPeriod, setFormPeriod] = useState<string>('Triwulan I');
    const [formTitle, setFormTitle] = useState('');
    const [formSummary, setFormSummary] = useState('');
    const [formNotes, setFormNotes] = useState('');
    const [formStatus, setFormStatus] = useState<'draft' | 'submitted'>('submitted');
    const [formDocument, setFormDocument] = useState<File | null>(null);
    const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
    const [submitting, setSubmitting] = useState(false);

    // Detail & Review Modal state
    const [detailReport, setDetailReport] = useState<UnitReportItem | null>(null);
    const [reviewNotes, setReviewNotes] = useState('');
    const [reviewing, setReviewing] = useState(false);

    const applyFilter = (nextYear = year, nextOrg = orgFilter, nextPeriod = periodFilter) => {
        router.get(
            route('unit-work-reports.index'),
            {
                year: nextYear || undefined,
                organization_id: nextOrg || undefined,
                period: nextPeriod || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openCreateModal = () => {
        setEditingReport(null);
        setFormOrgId(String(default_organization_id || organizations[0]?.id || ''));
        setFormYear(String(selected_year));
        setFormPeriod('Triwulan I');
        setFormTitle('');
        setFormSummary('');
        setFormNotes('');
        setFormStatus('submitted');
        setFormDocument(null);
        setPendingPhotos([]);
        setFormOpen(true);
    };

    const openEditModal = (item: UnitReportItem) => {
        setEditingReport(item);
        setFormOrgId(String(item.organization_id));
        setFormYear(String(item.year));
        setFormPeriod(item.period);
        setFormTitle(item.title);
        setFormSummary(item.summary ?? '');
        setFormNotes(item.notes ?? '');
        setFormStatus(item.status === 'draft' ? 'draft' : 'submitted');
        setFormDocument(null);
        setPendingPhotos([]);
        setFormOpen(true);
    };

    const handlePhotoSelect = (files: FileList | null) => {
        if (!files || files.length === 0) return;
        const added: PendingPhoto[] = [];
        Array.from(files).forEach((file) => {
            if (!file.type.startsWith('image/')) return;
            added.push({
                file,
                previewUrl: URL.createObjectURL(file),
                caption: '',
            });
        });
        setPendingPhotos((prev) => [...prev, ...added].slice(0, 12));
    };

    const removePendingPhoto = (idx: number) => {
        setPendingPhotos((prev) => {
            const target = prev[idx];
            if (target) URL.revokeObjectURL(target.previewUrl);
            return prev.filter((_, i) => i !== idx);
        });
    };

    const updatePendingCaption = (idx: number, caption: string) => {
        setPendingPhotos((prev) => prev.map((p, i) => (i === idx ? { ...p, caption } : p)));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const fd = new FormData();
        fd.append('organization_id', formOrgId);
        fd.append('year', formYear);
        fd.append('period', formPeriod);
        fd.append('title', formTitle);
        fd.append('summary', formSummary);
        fd.append('notes', formNotes);
        fd.append('status', formStatus);

        if (formDocument) {
            fd.append('document', formDocument);
        }

        pendingPhotos.forEach((p, idx) => {
            fd.append(`photos[${idx}]`, p.file);
            fd.append(`photo_captions[${idx}]`, p.caption);
        });

        setSubmitting(true);
        const url = editingReport
            ? route('unit-work-reports.update', editingReport.id)
            : route('unit-work-reports.store');

        router.post(url, fd, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setFormOpen(false);
                setPendingPhotos([]);
            },
            onFinish: () => setSubmitting(false),
        });
    };

    const handleDeleteReport = (item: UnitReportItem) => {
        if (!window.confirm(`Hapus Laporan Kinerja "${item.title}" beserta seluruh foto dokumentasinya?`)) return;
        router.delete(route('unit-work-reports.destroy', item.id), { preserveScroll: true });
    };

    const handleDeleteExistingPhoto = (attachmentId: number) => {
        if (!window.confirm('Hapus foto dokumentasi ini?')) return;
        router.delete(route('unit-work-reports.attachments.destroy', attachmentId), {
            preserveScroll: true,
            onSuccess: () => {
                if (editingReport) {
                    setEditingReport({
                        ...editingReport,
                        attachments: editingReport.attachments.filter((a) => a.id !== attachmentId),
                    });
                }
                if (detailReport) {
                    setDetailReport({
                        ...detailReport,
                        attachments: detailReport.attachments.filter((a) => a.id !== attachmentId),
                    });
                }
            },
        });
    };

    const handleReviewSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!detailReport) return;
        setReviewing(true);
        router.post(
            route('unit-work-reports.review', detailReport.id),
            { review_notes: reviewNotes },
            {
                preserveScroll: true,
                onSuccess: () => setDetailReport(null),
                onFinish: () => setReviewing(false),
            }
        );
    };

    const filteredRows = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return reports.data;
        return reports.data.filter(
            (r) =>
                r.title.toLowerCase().includes(q) ||
                (r.organization?.name || '').toLowerCase().includes(q) ||
                (r.notes || '').toLowerCase().includes(q) ||
                r.period.toLowerCase().includes(q)
        );
    }, [reports.data, search]);

    const statusBadge = (status: UnitReportItem['status']) => {
        if (status === 'reviewed') {
            return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">Direviu</Badge>;
        }
        if (status === 'submitted') {
            return <Badge className="bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100">Terkirim</Badge>;
        }
        return <Badge variant="secondary">Draft</Badge>;
    };

    return (
        <AuthenticatedLayout header="Laporan Kinerja Unit Kerja">
            <Head title="Laporan Kinerja Unit Kerja" />

            <div className="space-y-6">
                <PageHeader
                    breadcrumbs={[
                        { label: 'Pelaporan Kinerja' },
                        { label: 'Laporan Kinerja Unit Kerja' },
                    ]}
                    title="Laporan Kinerja Unit Kerja"
                    description="Penyusunan laporan capaian kinerja Sekretariat dan 4 Bidang Teknis Dinas PUPR Kabupaten Mimika beserta dokumentasi foto kegiatan dan keterangan pendukung."
                    badge={`Tahun ${selected_year}`}
                />

                {flash?.success && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200">
                        {flash.success}
                    </div>
                )}

                {/* Summary KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase">Total Laporan</p>
                                <p className="text-2xl font-bold mt-1">{summary.total_reports}</p>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                                <ClipboardList className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase">Dokumentasi Foto</p>
                                <p className="text-2xl font-bold mt-1">{summary.total_photos}</p>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                                <Camera className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase">Unit Sudah Melapor</p>
                                <p className="text-2xl font-bold mt-1">
                                    {summary.units_reported}{' '}
                                    <span className="text-xs font-normal text-muted-foreground">/ {summary.total_units}</span>
                                </p>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
                                <Building2 className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase">Telah Direviu</p>
                                <p className="text-2xl font-bold mt-1">{summary.reviewed_count}</p>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                                <CheckCircle2 className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Card */}
                <Card>
                    <CardHeader className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4">
                        <div>
                            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                                <FileText className="h-5 w-5 text-primary" />
                                <span>Daftar Laporan Kinerja Unit Kerja</span>
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-sm mt-0.5">
                                Format mengadopsi LKIP Perangkat Daerah dengan dukungan multi-upload foto dokumentasi dan keterangan kendala/capaian.
                            </CardDescription>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={year}
                                onChange={(e) => {
                                    setYear(e.target.value);
                                    applyFilter(e.target.value, orgFilter, periodFilter);
                                }}
                                className="h-9 rounded-md border border-input bg-background px-2.5 text-xs"
                            >
                                {available_years.map((y) => (
                                    <option key={y} value={y}>TA {y}</option>
                                ))}
                            </select>

                            {organizations.length > 1 && (
                                <select
                                    value={orgFilter}
                                    onChange={(e) => {
                                        setOrgFilter(e.target.value);
                                        applyFilter(year, e.target.value, periodFilter);
                                    }}
                                    className="h-9 rounded-md border border-input bg-background px-2.5 text-xs max-w-[200px]"
                                >
                                    <option value="">Semua Unit Kerja</option>
                                    {organizations.map((org) => (
                                        <option key={org.id} value={org.id}>{org.name}</option>
                                    ))}
                                </select>
                            )}

                            <select
                                value={periodFilter}
                                onChange={(e) => {
                                    setPeriodFilter(e.target.value);
                                    applyFilter(year, orgFilter, e.target.value);
                                }}
                                className="h-9 rounded-md border border-input bg-background px-2.5 text-xs"
                            >
                                <option value="">Semua Periode</option>
                                {period_options.map((p) => (
                                    <option key={p} value={p}>{p}</option>
                                ))}
                            </select>

                            <Input
                                placeholder="Cari judul / keterangan..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="h-9 w-48 text-xs"
                            />

                            {can_manage && (
                                <Button size="sm" onClick={openCreateModal} className="h-9 gap-1.5 text-xs">
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>Tambah Laporan</span>
                                </Button>
                            )}
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/40">
                                        <TableHead className="w-12 text-center">No</TableHead>
                                        <TableHead>Unit Kerja / Bidang</TableHead>
                                        <TableHead>Judul Laporan &amp; Keterangan</TableHead>
                                        <TableHead className="text-center">Periode</TableHead>
                                        <TableHead className="text-center">Foto Dokumentasi</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                        <TableHead className="text-right pr-4">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredRows.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                                                <div className="flex flex-col items-center gap-2">
                                                    <ClipboardList className="h-8 w-8 text-muted-foreground/40" />
                                                    <p className="text-sm font-medium">Belum ada Laporan Kinerja Unit Kerja untuk tahun {selected_year}.</p>
                                                    {can_manage && (
                                                        <Button size="sm" variant="outline" onClick={openCreateModal} className="mt-1 gap-1.5 text-xs">
                                                            <Plus className="h-3.5 w-3.5" />
                                                            <span>Buat Laporan Pertama</span>
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredRows.map((item, idx) => (
                                            <TableRow key={item.id} className="hover:bg-muted/30">
                                                <TableCell className="text-center text-xs text-muted-foreground">{idx + 1}</TableCell>
                                                <TableCell className="font-medium text-xs sm:text-sm">
                                                    <div>{item.organization?.name || '-'}</div>
                                                    <div className="text-[11px] text-muted-foreground">
                                                        Oleh: {item.user?.name || '-'}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="max-w-md">
                                                    <div className="font-semibold text-sm text-foreground">{item.title}</div>
                                                    {item.notes && (
                                                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{item.notes}</p>
                                                    )}
                                                    {item.document_url && (
                                                        <a
                                                            href={item.document_url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline mt-1"
                                                        >
                                                            <FileText className="h-3 w-3" />
                                                            <span>{item.document_name || 'Dokumen Lampiran'}</span>
                                                        </a>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="outline" className="text-xs">{item.period} {item.year}</Badge>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        {item.attachments.slice(0, 3).map((att) => (
                                                            <img
                                                                key={att.id}
                                                                src={att.url}
                                                                alt={att.caption || att.file_name}
                                                                className="h-9 w-9 rounded object-cover border cursor-pointer"
                                                                onClick={() => {
                                                                    setDetailReport(item);
                                                                    setReviewNotes(item.review_notes || '');
                                                                }}
                                                            />
                                                        ))}
                                                        {item.attachments.length > 3 && (
                                                            <span className="text-[11px] font-semibold text-muted-foreground ml-1">
                                                                +{item.attachments.length - 3}
                                                            </span>
                                                        )}
                                                        {item.attachments.length === 0 && (
                                                            <span className="text-xs text-muted-foreground italic">0 foto</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center">{statusBadge(item.status)}</TableCell>
                                                <TableCell className="text-right pr-4">
                                                    <div className="inline-flex items-center gap-1">
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="h-8 w-8 p-0"
                                                            title="Lihat Detail & Galeri Foto"
                                                            onClick={() => {
                                                                setDetailReport(item);
                                                                setReviewNotes(item.review_notes || '');
                                                            }}
                                                        >
                                                            <Eye className="h-4 w-4 text-primary" />
                                                        </Button>
                                                        {can_manage && (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    className="h-8 w-8 p-0"
                                                                    title="Edit Laporan"
                                                                    onClick={() => openEditModal(item)}
                                                                >
                                                                    <Pencil className="h-4 w-4 text-muted-foreground hover:text-primary" />
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    className="h-8 w-8 p-0"
                                                                    title="Hapus Laporan"
                                                                    onClick={() => handleDeleteReport(item)}
                                                                >
                                                                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                                                </Button>
                                                            </>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Modal Tambah / Edit Laporan Kinerja Unit Kerja */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingReport ? 'Edit Laporan Kinerja Unit Kerja' : 'Tambah Laporan Kinerja Unit Kerja'}
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Lengkapi informasi capaian unit kerja, unggah beberapa foto dokumentasi kegiatan (JPG/PNG), dan tambahkan keterangan pendukung.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2 space-y-1">
                                <Label className="text-xs font-semibold">Unit Kerja / Bidang *</Label>
                                <select
                                    value={formOrgId}
                                    onChange={(e) => setFormOrgId(e.target.value)}
                                    disabled={!!editingReport}
                                    required
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {organizations.map((org) => (
                                        <option key={org.id} value={org.id}>
                                            {org.code} - {org.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Tahun Anggaran *</Label>
                                <Input
                                    type="number"
                                    value={formYear}
                                    onChange={(e) => setFormYear(e.target.value)}
                                    min={2000}
                                    max={2099}
                                    required
                                    className="h-9 text-sm"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2 space-y-1">
                                <Label className="text-xs font-semibold">Judul Laporan Kinerja *</Label>
                                <Input
                                    placeholder="cth: Laporan Kinerja Bidang Bina Marga Triwulan I 2026"
                                    value={formTitle}
                                    onChange={(e) => setFormTitle(e.target.value)}
                                    required
                                    className="h-9 text-sm"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Periode *</Label>
                                <select
                                    value={formPeriod}
                                    onChange={(e) => setFormPeriod(e.target.value)}
                                    required
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {period_options.map((p) => (
                                        <option key={p} value={p}>{p}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-xs font-semibold">Ringkasan Capaian Kinerja</Label>
                            <Textarea
                                rows={2}
                                placeholder="Ringkas capaian target fisik, anggaran, dan output utama unit kerja..."
                                value={formSummary}
                                onChange={(e) => setFormSummary(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1">
                            <Label className="text-xs font-semibold">Informasi Keterangan / Analisis Kendala &amp; Tindak Lanjut</Label>
                            <Textarea
                                rows={3}
                                placeholder="Tuliskan keterangan lapangan, kendala pelaksanaan, serta langkah tindak lanjut..."
                                value={formNotes}
                                onChange={(e) => setFormNotes(e.target.value)}
                            />
                        </div>

                        {/* Optional PDF/DOCX Lampiran */}
                        <div className="space-y-1">
                            <Label className="text-xs font-semibold">Lampiran Dokumen LKIP Unit (Opsional, PDF/DOCX, Maks 25 MB)</Label>
                            <Input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={(e) => setFormDocument(e.target.files?.[0] || null)}
                                className="text-xs"
                            />
                        </div>

                        {/* Multi-upload Foto Dokumentasi */}
                        <div className="space-y-2 rounded-lg border border-dashed p-3 bg-muted/20">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-semibold flex items-center gap-1.5">
                                    <ImagePlus className="h-4 w-4 text-primary" />
                                    <span>Unggah Foto Dokumentasi Kegiatan (Multi-Upload JPG/PNG, Maks 5 MB/foto)</span>
                                </Label>
                                <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
                                    <Upload className="h-3.5 w-3.5" />
                                    <span>Pilih Foto</span>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => handlePhotoSelect(e.target.files)}
                                    />
                                </label>
                            </div>

                            {editingReport && editingReport.attachments.length > 0 && (
                                <div className="space-y-1.5 pt-2">
                                    <p className="text-[11px] font-semibold text-muted-foreground">Foto Tersimpan:</p>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                        {editingReport.attachments.map((att) => (
                                            <div key={att.id} className="relative rounded-lg border bg-background p-1.5">
                                                <img src={att.url} alt={att.caption || att.file_name} className="h-24 w-full object-cover rounded" />
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteExistingPhoto(att.id)}
                                                    className="absolute top-2 right-2 rounded-full bg-destructive text-white p-1 shadow"
                                                    title="Hapus Foto"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                                <p className="text-[11px] text-muted-foreground truncate mt-1">
                                                    {att.caption || att.file_name}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {pendingPhotos.length > 0 && (
                                <div className="space-y-1.5 pt-2">
                                    <p className="text-[11px] font-semibold text-muted-foreground">
                                        Foto Baru Siap Diunggah ({pendingPhotos.length}):
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                        {pendingPhotos.map((p, idx) => (
                                            <div key={idx} className="relative rounded-lg border bg-background p-2 space-y-1.5">
                                                <img src={p.previewUrl} alt="Preview" className="h-28 w-full object-cover rounded" />
                                                <button
                                                    type="button"
                                                    onClick={() => removePendingPhoto(idx)}
                                                    className="absolute top-3 right-3 rounded-full bg-black/70 text-white p-1"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                                <Input
                                                    placeholder="Keterangan foto (opsional)..."
                                                    value={p.caption}
                                                    onChange={(e) => updatePendingCaption(idx, e.target.value)}
                                                    className="h-7 text-xs"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                            <div className="flex items-center gap-2">
                                <Label className="text-xs font-semibold">Status:</Label>
                                <select
                                    value={formStatus}
                                    onChange={(e) => setFormStatus(e.target.value as 'draft' | 'submitted')}
                                    className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                                >
                                    <option value="submitted">Kirim Laporan</option>
                                    <option value="draft">Simpan sebagai Draft</option>
                                </select>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" disabled={submitting}>
                                    {submitting ? 'Menyimpan...' : 'Simpan Laporan'}
                                </Button>
                            </DialogFooter>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Detail, Galeri Foto & Reviu */}
            <Dialog open={!!detailReport} onOpenChange={(open) => !open && setDetailReport(null)}>
                <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
                    {detailReport && (
                        <>
                            <DialogHeader>
                                <div className="flex items-center gap-2">
                                    {statusBadge(detailReport.status)}
                                    <Badge variant="outline" className="text-xs">
                                        {detailReport.period} {detailReport.year}
                                    </Badge>
                                </div>
                                <DialogTitle className="text-lg mt-1">{detailReport.title}</DialogTitle>
                                <DialogDescription className="text-xs">
                                    Unit Kerja: <strong>{detailReport.organization?.name}</strong> • Diinput oleh {detailReport.user?.name}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 text-sm">
                                {detailReport.summary && (
                                    <div className="rounded-lg bg-muted/40 p-3">
                                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Ringkasan Capaian</p>
                                        <p className="whitespace-pre-line text-foreground">{detailReport.summary}</p>
                                    </div>
                                )}

                                {detailReport.notes && (
                                    <div className="rounded-lg border p-3">
                                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Keterangan &amp; Analisis Kendala</p>
                                        <p className="whitespace-pre-line text-foreground">{detailReport.notes}</p>
                                    </div>
                                )}

                                {detailReport.document_url && (
                                    <div>
                                        <a
                                            href={detailReport.document_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium text-primary hover:bg-accent"
                                        >
                                            <FileText className="h-4 w-4" />
                                            <span>Unduh Lampiran: {detailReport.document_name || 'Dokumen'}</span>
                                        </a>
                                    </div>
                                )}

                                {/* Galeri Foto Dokumentasi */}
                                <div>
                                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                                        Galeri Foto Dokumentasi ({detailReport.attachments.length})
                                    </p>
                                    {detailReport.attachments.length === 0 ? (
                                        <p className="text-xs text-muted-foreground italic">Tidak ada foto dokumentasi terlampir.</p>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {detailReport.attachments.map((att) => (
                                                <div key={att.id} className="rounded-lg border overflow-hidden bg-card">
                                                    <a href={att.url} target="_blank" rel="noreferrer">
                                                        <img
                                                            src={att.url}
                                                            alt={att.caption || att.file_name}
                                                            className="h-48 w-full object-cover hover:opacity-90 transition"
                                                        />
                                                    </a>
                                                    <div className="p-2 text-xs text-muted-foreground">
                                                        {att.caption || att.file_name}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Catatan Reviu Kasubbag Program */}
                                {detailReport.review_notes && (
                                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 dark:bg-emerald-950/20">
                                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase mb-1">
                                            Catatan Reviu ({detailReport.reviewer?.name || 'Kasubbag Program'})
                                        </p>
                                        <p className="whitespace-pre-line text-xs text-foreground">{detailReport.review_notes}</p>
                                    </div>
                                )}

                                {can_review && (
                                    <form onSubmit={handleReviewSubmit} className="space-y-2 border-t pt-4">
                                        <Label className="text-xs font-semibold">Reviu &amp; Catatan Verifikator (Kasubbag Program)</Label>
                                        <Textarea
                                            rows={2}
                                            placeholder="Tambahkan catatan reviu atau rekomendasi tindak lanjut..."
                                            value={reviewNotes}
                                            onChange={(e) => setReviewNotes(e.target.value)}
                                        />
                                        <div className="flex justify-end">
                                            <Button type="submit" size="sm" disabled={reviewing} className="gap-1.5">
                                                <CheckCircle2 className="h-4 w-4" />
                                                <span>{reviewing ? 'Menyimpan...' : 'Tandai Telah Direviu'}</span>
                                            </Button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </AuthenticatedLayout>
    );
}
