import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateTime } from '@/lib/utils';
import { PageProps } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';

import { FormEventHandler } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Textarea } from '@/Components/ui/textarea';
import { SelectNative } from '@/Components/ui/select-native';
import TablePagination from '@/Components/TablePagination';
import { ChevronRight, Bell, CheckCheck, Megaphone } from 'lucide-react';
import PageHeader from '@/Components/Dashboard/PageHeader';

function getDestinationUrl(notif: NotificationItem): string | null {
    if (!notif.resource_type) return null;
    switch (notif.resource_type) {
        case 'planning_document':
            return route('planning.documents.index');
        case 'agreement':
            return route('planning.agreements.index');
        case 'iku':
            return route('planning.iku.index');
        case 'action_plan':
            return route('planning.action-plans.index');
        default:
            return null;
    }
}


interface NotificationItem {
    id: number;
    event: string;
    channel: string;
    title: string;
    message: string | null;
    resource_type?: string | null;
    resource_id?: number | null;
    read_at: string | null;
    created_at: string | null;
}


interface BidangOption {
    id: number;
    code: string;
    name: string;
    type: string;
}

interface Props extends PageProps {
    notifications: {

        data: NotificationItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        from?: number;
        to?: number;
        total?: number;
    };
    users: Array<{ id: number; name: string; email: string }>;
    bidangs?: BidangOption[];
    can_send?: boolean;
    can_broadcast?: boolean;
    unread_count: number;
    filters?: { per_page?: number | string };
}

const eventLabels: Record<string, string> = {
 assignment: 'Penugasan',
 submission: 'Pengiriman',
 revision: 'Revisi',
 approval: 'Persetujuan',
 rejection: 'Penolakan',
 deadline: 'Tenggat',
 announcement: 'Pengumuman',
};

export default function NotificationsIndex({
    auth,
    notifications,
    users,
    bidangs = [],
    can_send,
    can_broadcast = false,
    unread_count,
    filters,
}: Props) {
 const { flash } = usePage().props as { flash: { success?: string | null } };
 const permissions = auth.user?.permissions ?? [];
 const canSend = can_send ?? (permissions.includes('notification:send') || permissions.includes('notification:broadcast'));

 const form = useForm<{
     target_mode: 'user' | 'all_bidang' | 'bidang';
     user_id: string;
     organization_ids: number[];
     event: string;
     title: string;
     message: string;
 }>({
     target_mode: can_broadcast ? 'all_bidang' : 'user',
     user_id: '',
     organization_ids: [],
     event: 'deadline',
     title: '',
     message: '',
 });

 const toggleBidang = (id: number) => {
     const exists = form.data.organization_ids.includes(id);
     form.setData(
         'organization_ids',
         exists
             ? form.data.organization_ids.filter((v) => v !== id)
             : [...form.data.organization_ids, id]
     );
 };

 const submit: FormEventHandler = (e) => {
     e.preventDefault();
     form.post(route('notifications.send'), {
         preserveScroll: true,
         onSuccess: () => form.reset('title', 'message', 'user_id', 'organization_ids'),
     });
 };

 return (
 <AuthenticatedLayout
 header="Notifikasi"
 >
 <Head title="Pusat Notifikasi" />
 <div className="mx-auto max-w-5xl space-y-6">
 <PageHeader
 breadcrumbs={[
 { label: 'Notifikasi' },
 ]}
 title="Pusat Notifikasi & Pengumuman"
 description={`Daftar pemberitahuan resmi sistem, pengumuman, dan riwayat tenggat kerja.${unread_count > 0 ? ` Terdapat ${unread_count} notifikasi belum dibaca.` : ''}`}
 badge={unread_count > 0 ? `${unread_count} Belum Dibaca` : undefined}
 actions={
 unread_count > 0 ? (
 <Button
 variant="outline"
 size="sm"
 onClick={() => router.post(route('notifications.read-all'))}
 className="h-8 text-xs gap-1.5"
 >
 <CheckCheck className="h-4 w-4 text-primary" />
 <span>Tandai Semua Dibaca</span>
 </Button>
 ) : undefined
 }
 />

 {flash?.success && (
 <div className="rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300">
 {flash.success}
 </div>
 )}

                {canSend && (
                    <Card className="p-4 sm:p-6">
                        <form autoComplete="off" noValidate onSubmit={submit} className="space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                                    <Megaphone className="h-4 w-4 text-primary" />
                                    <span>Kirim Notifikasi Terarah / Broadcast EWS</span>
                                </h3>
                                {can_broadcast && (
                                    <div className="inline-flex rounded-lg border bg-muted/40 p-0.5 text-xs">
                                        <button
                                            type="button"
                                            onClick={() => form.setData('target_mode', 'all_bidang')}
                                            className={`px-2.5 py-1 rounded-md font-medium transition ${
                                                form.data.target_mode === 'all_bidang'
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Broadcast Semua Kepala Bidang
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => form.setData('target_mode', 'bidang')}
                                            className={`px-2.5 py-1 rounded-md font-medium transition ${
                                                form.data.target_mode === 'bidang'
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Bidang Tertentu
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => form.setData('target_mode', 'user')}
                                            className={`px-2.5 py-1 rounded-md font-medium transition ${
                                                form.data.target_mode === 'user'
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Pengguna Spesifik
                                        </button>
                                    </div>
                                )}
                            </div>

                            {form.data.target_mode === 'all_bidang' && (
                                <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 dark:bg-indigo-950/30 dark:border-indigo-800 px-3 py-2 text-xs text-indigo-800 dark:text-indigo-200">
                                    Pesan akan dikirim serentak (broadcast) ke seluruh akun <strong>Kepala Bidang</strong> aktif di Dinas PUPR Kabupaten Mimika.
                                </div>
                            )}

                            {form.data.target_mode === 'bidang' && (
                                <div className="space-y-2">
                                    <p className="text-xs font-medium text-muted-foreground">Pilih Bidang / Unit Tujuan:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {bidangs.map((b) => {
                                            const checked = form.data.organization_ids.includes(b.id);
                                            return (
                                                <button
                                                    key={b.id}
                                                    type="button"
                                                    onClick={() => toggleBidang(b.id)}
                                                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                                                        checked
                                                            ? 'bg-primary/10 border-primary text-primary'
                                                            : 'bg-background border-border text-muted-foreground hover:text-foreground'
                                                    }`}
                                                >
                                                    {checked ? '✓ ' : ''}{b.name}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {form.errors.organization_ids && (
                                        <p className="text-xs text-destructive">{form.errors.organization_ids}</p>
                                    )}
                                </div>
                            )}

                            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                                {form.data.target_mode === 'user' && (
                                    <SelectNative
                                        value={form.data.user_id}
                                        onChange={(e) =>
                                            form.setData('user_id', e.target.value)
                                        }
                                    >
                                        <option value="">Pilih Penerima...</option>
                                        {users.map((user) => (
                                            <option key={user.id} value={user.id}>
                                                {user.name}
                                            </option>
                                        ))}
                                    </SelectNative>
                                )}
                                <SelectNative
                                    value={form.data.event}
                                    onChange={(e) =>
                                        form.setData('event', e.target.value)
                                    }
                                >
                                    {Object.entries(eventLabels).map(([key, value]) => (
                                        <option key={key} value={key}>
                                            {value}
                                        </option>
                                    ))}
                                </SelectNative>
                                <Input
                                    type="text"
                                    value={form.data.title}
                                    onChange={(e) =>
                                        form.setData('title', e.target.value)
                                    }
                                    placeholder="Judul notifikasi / peringatan..."
                                    className={form.data.target_mode === 'user' ? 'sm:col-span-2 lg:col-span-1' : 'sm:col-span-2'}
                                />
                            </div>
                            <Textarea
                                value={form.data.message}
                                onChange={(e) =>
                                    form.setData('message', e.target.value)
                                }
                                rows={2}
                                placeholder="Isi pesan pengingat capaian, instruksi, atau notifikasi EWS..."
                            />
                            <Button type="submit" disabled={form.processing} className="w-full sm:w-auto">
                                {form.processing ? 'Mengirim...' : 'Kirim Notifikasi'}
                            </Button>
                        </form>
                    </Card>
                )}

                {unread_count > 0 && (
                    <Button
                        variant="link"
                        className="px-0"
                        onClick={() =>
                            router.post(route('notifications.read-all'))
                        }
                    >
                        Tandai semua sudah dibaca
                    </Button>
                )}

                <Card className="overflow-hidden">
                    <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                        {notifications.data.map((notification) => (
                            <li
                                key={notification.id}
                                className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-4 sm:p-6"
                            >
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {!notification.read_at && (
                                            <span className="h-2 w-2 shrink-0 rounded-full bg-primary animate-pulse" />
                                        )}
                                        <Badge variant="secondary" className="px-1.5">
                                            {eventLabels[notification.event] ?? notification.event}
                                        </Badge>
                                    </div>
                                    <div className={`mt-1 text-sm font-medium text-gray-900 dark:text-gray-100 ${notification.read_at ? '' : ''}`}>
                                        {notification.title}
                                    </div>
                                    {notification.message && (
                                        <div className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
                                            {notification.message}
                                        </div>
                                    )}
                                    <div className="mt-1 text-xs text-gray-400">
                                        {notification.created_at
                                            ? formatDateTime(notification.created_at)
                                            : ''}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                                    {getDestinationUrl(notification) && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                const url = getDestinationUrl(notification)!;
                                                if (!notification.read_at) {
                                                    router.post(route('notifications.read', notification.id), { redirect: url });
                                                } else {
                                                    router.visit(url);
                                                }
                                            }}
                                            className="h-8 text-xs gap-1"
                                        >
                                            <span>Buka Data</span>
                                            <ChevronRight className="h-3.5 w-3.5" />
                                        </Button>
                                    )}
                                    {!notification.read_at && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                router.post(
                                                    route('notifications.read', notification.id),
                                                )
                                            }
                                            className="h-8 text-xs text-blue-600 hover:text-blue-900"
                                        >
                                            Tandai dibaca
                                        </Button>
                                    )}
                                </div>
                            </li>

                        ))}
                        {notifications.data.length === 0 && (
                            <li className="p-6 text-center text-sm text-gray-500 italic">
                                Belum ada notifikasi.
                            </li>
                        )}
                    </ul>
                    <TablePagination
                        pagination={notifications}
                        itemLabel="notifikasi"
                        filters={filters}
                        baseUrl={route('notifications.index')}
                    />
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}