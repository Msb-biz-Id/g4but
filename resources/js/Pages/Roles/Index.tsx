import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { Shield, ShieldCheck, Users, KeyRound, Search, ArrowRight, Lock, CheckCircle2, Plus, Trash2, Layers } from 'lucide-react';
import { FormEvent, useState, useMemo } from 'react';
import TablePagination from '@/Components/TablePagination';
import PageHeader from '@/Components/Dashboard/PageHeader';

interface PermissionItem {
    id: number;
    name: string;
    module: string;
    resource: string;
    action: string;
    description: string | null;
}

interface Props extends PageProps {
    roles: Array<{
        id: number;
        name: string;
        description: string | null;
        permissions_count: number;
        users_count: number;
    }>;
    permissions?: PermissionItem[];
    modules?: string[];
}

export default function RolesIndex({ roles, permissions = [], modules = [] }: Props) {
    const { auth } = usePage().props;
    const canManage =
        (auth.user?.permissions ?? []).includes('role:manage') ||
        (auth.user?.roles ?? []).some((r) => r.name === 'Super Admin' || r.name === 'Admin OPD');

    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(25);
    const [roleModalOpen, setRoleModalOpen] = useState(false);
    const [permModalOpen, setPermModalOpen] = useState(false);
    const [permSearch, setPermSearch] = useState('');

    const roleForm = useForm({
        name: '',
        description: '',
    });

    const permForm = useForm({
        module: modules[0] || 'planning',
        resource: '',
        action: 'view',
        description: '',
    });

    const handleCreateRole = (e: FormEvent) => {
        e.preventDefault();
        roleForm.post(route('roles.store'), {
            onSuccess: () => {
                roleForm.reset();
                setRoleModalOpen(false);
            },
        });
    };

    const handleDeleteRole = (roleId: number, roleName: string) => {
        if (!window.confirm(`Hapus peran "${roleName}"?`)) return;
        router.delete(route('roles.destroy', roleId), { preserveScroll: true });
    };

    const handleCreatePermission = (e: FormEvent) => {
        e.preventDefault();
        permForm.post(route('roles.permissions.store'), {
            preserveScroll: true,
            onSuccess: () => {
                permForm.reset('resource', 'description');
            },
        });
    };

    const handleDeletePermission = (permId: number, permName: string) => {
        if (!window.confirm(`Hapus izin akses "${permName}" dari seluruh peran?`)) return;
        router.delete(route('roles.permissions.destroy', permId), { preserveScroll: true });
    };

    const filteredPermissions = useMemo(() => {
        const q = permSearch.trim().toLowerCase();
        if (!q) return permissions;
        return permissions.filter(
            (p) =>
                p.name.toLowerCase().includes(q) ||
                p.module.toLowerCase().includes(q) ||
                (p.description && p.description.toLowerCase().includes(q))
        );
    }, [permissions, permSearch]);

    // Filter roles based on search query
    const filteredRoles = useMemo(() => {
        if (!search.trim()) return roles;
        const q = search.toLowerCase();
        return roles.filter(
            (r) =>
                r.name.toLowerCase().includes(q) ||
                (r.description && r.description.toLowerCase().includes(q))
        );
    }, [roles, search]);

    const total = filteredRoles.length;
    const lastPage = Math.max(1, Math.ceil(total / perPage));
    const safeCurrentPage = Math.min(currentPage, lastPage);
    const from = total > 0 ? (safeCurrentPage - 1) * perPage + 1 : 0;
    const to = total > 0 ? Math.min(safeCurrentPage * perPage, total) : 0;
    const paginatedRoles = filteredRoles.slice((safeCurrentPage - 1) * perPage, safeCurrentPage * perPage);

    // Summary metrics
    const totalUsersInRoles = useMemo(() => roles.reduce((acc, r) => acc + (r.users_count || 0), 0), [roles]);
    const maxPermissions = useMemo(() => Math.max(...roles.map((r) => r.permissions_count || 0), 0), [roles]);

    const { appConfig } = usePage<PageProps>().props;
    const appName = appConfig?.appName || 'SIPERFORMA PUPR';
    const instansiName = appConfig?.instansiName || 'Dinas PUPR Kabupaten Mimika';

    return (
        <AuthenticatedLayout header="Manajemen Peran & Hak Akses (RBAC)">
            <Head title="Manajemen Peran & Hak Akses (RBAC)" />

            <div className="space-y-6">
                <PageHeader
                    breadcrumbs={[
                        { label: 'Master Data & Pengaturan' },
                        { label: 'Peran & Hak Akses' },
                    ]}
                    title="Manajemen Peran & Hak Akses (RBAC)"
                    description={`Pengaturan matriks kewenangan berbasis peran (Role-Based Access Control) per modul sistem ${appName} ${instansiName}.`}
                    badge="Terlindungi Guardrail"
                />

                {/* Summary Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="shadow-2xs border-border">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Total Peran (Role)
                                </p>
                                <p className="text-2xl font-bold text-foreground mt-1">
                                    {roles.length} <span className="text-xs font-normal text-muted-foreground">Peran</span>
                                </p>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <Shield className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-2xs border-border">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Maksimal Hak Akses
                                </p>
                                <p className="text-2xl font-bold text-foreground mt-1">
                                    {maxPermissions} <span className="text-xs font-normal text-muted-foreground">Izin Akses</span>
                                </p>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                                <KeyRound className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-2xs border-border">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Pengguna Terdistribusi
                                </p>
                                <p className="text-2xl font-bold text-foreground mt-1">
                                    {totalUsersInRoles} <span className="text-xs font-normal text-muted-foreground">Akun</span>
                                </p>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                                <Users className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-2xs border-border">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Integritas Keamanan
                                </p>
                                <div className="flex items-center gap-1.5 mt-1">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                        RBAC Terisolasi
                                    </span>
                                </div>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Table Card */}
                <Card className="shadow-sm">
                    <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
                        <div>
                            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                                <Shield className="h-5 w-5 text-primary" />
                                <span>Daftar Peran & Matriks Hak Akses</span>
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-sm mt-0.5">
                                Klik tombol kelola untuk menentukan izin akses modul bagi setiap peran.
                            </CardDescription>
                        </div>

                        {/* Search Filter & Dynamic RBAC Actions */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="Cari nama peran / deskripsi..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="pl-9 text-xs sm:text-sm"
                                />
                            </div>
                            {canManage && (
                                <div className="flex items-center gap-2 shrink-0">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setPermModalOpen(true)}
                                        className="h-9 gap-1.5 text-xs"
                                    >
                                        <Layers className="h-3.5 w-3.5" />
                                        <span>Kelola Modul &amp; Izin</span>
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => setRoleModalOpen(true)}
                                        className="h-9 gap-1.5 text-xs"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        <span>Tambah Peran</span>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/40">
                                        <TableHead className="w-12 text-center">No</TableHead>
                                        <TableHead className="min-w-[180px]">Nama Peran (Role)</TableHead>
                                        <TableHead className="min-w-[240px]">Deskripsi & Ruang Lingkup Wewenang</TableHead>
                                        <TableHead className="text-center min-w-[140px]">Jumlah Hak Akses</TableHead>
                                        <TableHead className="text-center min-w-[120px]">Pengguna Aktif</TableHead>
                                        <TableHead className="text-right min-w-[160px] pr-4">Tindakan</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedRoles.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                                <div className="flex flex-col items-center justify-center gap-2">
                                                    <Shield className="h-8 w-8 text-muted-foreground/50" />
                                                    <p className="text-sm font-medium">Tidak ada peran yang cocok dengan pencarian.</p>
                                                    {search && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setSearch('')}
                                                            className="text-xs mt-1"
                                                        >
                                                            Reset Pencarian
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        paginatedRoles.map((role, index) => {
                                            const isSuperAdmin = role.name === 'Super Admin';
                                            return (
                                                <TableRow key={role.id} className="hover:bg-muted/30 transition-colors">
                                                    <TableCell className="text-center text-xs text-muted-foreground font-mono">
                                                        {from + index}
                                                    </TableCell>
                                                    <TableCell className="font-semibold text-foreground">
                                                        <div className="flex items-center gap-2">
                                                            <span>{role.name}</span>
                                                            {isSuperAdmin && (
                                                                <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 text-[10px] font-bold">
                                                                    Akses Penuh (Root)
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-xs text-muted-foreground max-w-md leading-relaxed">
                                                        {role.description ? (
                                                            <span>{role.description}</span>
                                                        ) : (
                                                            <span className="text-slate-400 italic">Belum ada keterangan wewenang</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <Badge variant="outline" className="font-mono text-xs px-2.5 py-0.5">
                                                            {role.permissions_count} Izin
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <Badge variant="secondary" className="font-mono text-xs px-2 py-0.5">
                                                            {role.users_count} Akun
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right pr-4">
                                                        {isSuperAdmin ? (
                                                            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                                <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                                                                Permanen
                                                            </span>
                                                        ) : canManage ? (
                                                            <div className="inline-flex items-center justify-end gap-1.5">
                                                                <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 text-xs text-primary hover:text-primary hover:bg-primary/10 border-primary/30">
                                                                    <Link href={route('roles.edit', role.id)}>
                                                                        <span>Atur Hak Akses</span>
                                                                        <ArrowRight className="h-3 w-3" />
                                                                    </Link>
                                                                </Button>
                                                                {role.users_count === 0 && (
                                                                    <Button
                                                                        type="button"
                                                                        size="sm"
                                                                        variant="ghost"
                                                                        onClick={() => handleDeleteRole(role.id, role.name)}
                                                                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                                                        title="Hapus Peran"
                                                                    >
                                                                        <Trash2 className="h-3.5 w-3.5" />
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        <TablePagination
                            clientSide={true}
                            from={from}
                            to={to}
                            totalItems={total}
                            perPage={perPage}
                            currentPage={safeCurrentPage}
                            lastPage={lastPage}
                            itemLabel="peran"
                            onPerPageChange={(val) => {
                                setPerPage(val);
                                setCurrentPage(1);
                            }}
                            onClientPageChange={(p) => setCurrentPage(p)}
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Modal Tambah Peran Baru (RBAC Dinamis) */}
            <Dialog open={roleModalOpen} onOpenChange={setRoleModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Tambah Peran (Role) Baru</DialogTitle>
                        <DialogDescription className="text-xs">
                            Buat peran baru secara dinamis tanpa mengubah kode aplikasi. Setelah dibuat, Anda dapat langsung mencentang hak aksesnya.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateRole} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="new_role_name" className="text-xs font-semibold">
                                Nama Peran <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="new_role_name"
                                placeholder="cth: Verifikator Keuangan, Tim SAKIP"
                                value={roleForm.data.name}
                                onChange={(e) => roleForm.setData('name', e.target.value)}
                                required
                            />
                            {roleForm.errors.name && <p className="text-xs text-destructive">{roleForm.errors.name}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="new_role_desc" className="text-xs font-semibold">
                                Deskripsi Kewenangan
                            </Label>
                            <Textarea
                                id="new_role_desc"
                                rows={3}
                                placeholder="Jelaskan tugas dan batas akses peran ini..."
                                value={roleForm.data.description}
                                onChange={(e) => roleForm.setData('description', e.target.value)}
                            />
                            {roleForm.errors.description && <p className="text-xs text-destructive">{roleForm.errors.description}</p>}
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setRoleModalOpen(false)}>
                                Batal
                            </Button>
                            <Button type="submit" disabled={roleForm.processing}>
                                {roleForm.processing ? 'Menyimpan...' : 'Buat & Atur Hak Akses'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Kelola Modul & Izin Akses Dinamis */}
            <Dialog open={permModalOpen} onOpenChange={setPermModalOpen}>
                <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Layers className="h-5 w-5 text-primary" />
                            <span>Kelola Modul &amp; Izin Akses Dinamis</span>
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Tambahkan atau hapus permission per modul secara dinamis. Izin baru otomatis muncul di matriks hak akses setiap peran.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreatePermission} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-lg border bg-muted/30">
                        <div className="space-y-1">
                            <Label className="text-xs font-semibold">Kode Modul</Label>
                            <Input
                                list="rbac-modules-list"
                                placeholder="cth: planning, reporting"
                                value={permForm.data.module}
                                onChange={(e) => permForm.setData('module', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                                required
                                className="h-8 text-xs font-mono"
                            />
                            <datalist id="rbac-modules-list">
                                {modules.map((m) => (
                                    <option key={m} value={m} />
                                ))}
                            </datalist>
                            {permForm.errors.module && <p className="text-[11px] text-destructive">{permForm.errors.module}</p>}
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs font-semibold">Resource / Fitur</Label>
                            <Input
                                placeholder="cth: dpa, unit_report"
                                value={permForm.data.resource}
                                onChange={(e) => permForm.setData('resource', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                                required
                                className="h-8 text-xs font-mono"
                            />
                            {permForm.errors.resource && <p className="text-[11px] text-destructive">{permForm.errors.resource}</p>}
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs font-semibold">Aksi (Action)</Label>
                            <Input
                                placeholder="cth: view, manage, approve"
                                value={permForm.data.action}
                                onChange={(e) => permForm.setData('action', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                                required
                                className="h-8 text-xs font-mono"
                            />
                            {permForm.errors.action && <p className="text-[11px] text-destructive">{permForm.errors.action}</p>}
                        </div>
                        <div className="sm:col-span-2 space-y-1">
                            <Label className="text-xs font-semibold">Keterangan (Opsional)</Label>
                            <Input
                                placeholder="Deskripsi singkat izin akses ini..."
                                value={permForm.data.description}
                                onChange={(e) => permForm.setData('description', e.target.value)}
                                className="h-8 text-xs"
                            />
                        </div>
                        <div className="flex items-end">
                            <Button type="submit" size="sm" disabled={permForm.processing} className="h-8 w-full text-xs gap-1">
                                <Plus className="h-3.5 w-3.5" />
                                <span>Tambah Izin</span>
                            </Button>
                        </div>
                    </form>

                    <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-xs font-semibold text-muted-foreground">
                            Total Terdaftar: {permissions.length} Izin pada {modules.length} Modul
                        </span>
                        <Input
                            placeholder="Filter izin..."
                            value={permSearch}
                            onChange={(e) => setPermSearch(e.target.value)}
                            className="h-8 w-56 text-xs"
                        />
                    </div>

                    <div className="overflow-y-auto border rounded-lg flex-1 min-h-[220px] max-h-[340px]">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/40">
                                    <TableHead className="text-xs">Modul</TableHead>
                                    <TableHead className="text-xs">Permission Key</TableHead>
                                    <TableHead className="text-xs">Keterangan</TableHead>
                                    <TableHead className="w-12 text-right text-xs">Hapus</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPermissions.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell className="py-1.5">
                                            <Badge variant="outline" className="font-mono text-[10px]">{p.module}</Badge>
                                        </TableCell>
                                        <TableCell className="py-1.5 font-mono text-xs font-medium">{p.name}</TableCell>
                                        <TableCell className="py-1.5 text-xs text-muted-foreground">{p.description || '-'}</TableCell>
                                        <TableCell className="py-1.5 text-right">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleDeletePermission(p.id, p.name)}
                                                className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </DialogContent>
            </Dialog>
        </AuthenticatedLayout>
    );
}