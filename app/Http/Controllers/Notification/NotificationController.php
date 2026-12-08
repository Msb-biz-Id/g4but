<?php

namespace App\Http\Controllers\Notification;

use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use App\Models\Organization;
use App\Models\User;
use App\Services\AuditService;
use App\Services\AuthorizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function __construct(
        private readonly AuditService $audit,
        private readonly AuthorizationService $authorization,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('view-notifications');
        $currentUser = $request->user();

        $notifications = AppNotification::query()
            ->where('user_id', $currentUser->id)
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 25))
            ->withQueryString();

        $canSend = $currentUser->can('send-notifications');
        $canBroadcast = $currentUser->can('broadcast-notifications');

        $users = [];
        $bidangs = [];
        if ($canSend) {
            $isOpdAdmin = $this->authorization->isOpdAdmin($currentUser) || $currentUser->isKasubbagProgram();
            $accessibleOrgIds = $this->authorization->accessibleOrganizationIds($currentUser);

            $usersQuery = User::query()
                ->where('is_active', true);

            if (! $isOpdAdmin) {
                $usersQuery->whereHas('organizations', fn ($q) => $q->whereIn('organizations.id', $accessibleOrgIds));
            }

            $users = $usersQuery->orderBy('name')->get(['id', 'name', 'email']);

            if ($canBroadcast) {
                $bidangs = Organization::query()
                    ->where('is_active', true)
                    ->whereIn('type', ['bidang', 'sekretariat'])
                    ->whereIn('code', ['BIDANG-CK', 'BIDANG-BM', 'BIDANG-SDA', 'BIDANG-TR', 'SEKRETARIAT', 'UPTD-PUPR'])
                    ->orderByRaw("CASE type WHEN 'bidang' THEN 1 WHEN 'sekretariat' THEN 2 ELSE 3 END")
                    ->orderBy('name')
                    ->get(['id', 'code', 'name', 'type']);
            }
        }

        return Inertia::render('Notifications/Index', [
            'notifications' => $notifications,
            'filters' => $request->only(['per_page']),
            'users' => $users,
            'bidangs' => $bidangs,
            'can_send' => $canSend,
            'can_broadcast' => $canBroadcast,
            'unread_count' => AppNotification::query()
                ->where('user_id', $currentUser->id)
                ->whereNull('read_at')
                ->count(),
        ]);
    }

    public function markRead(AppNotification $notification): RedirectResponse
    {
        $this->authorize('view-notifications');

        if ($notification->user_id !== request()->user()->id) {
            abort(403);
        }

        $notification->update(['read_at' => now()]);

        if ($redirect = request('redirect')) {
            return redirect($redirect);
        }

        return back();
    }

    public function markAllRead(Request $request): RedirectResponse
    {
        $this->authorize('view-notifications');

        AppNotification::query()
            ->where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return back();
    }

    public function send(Request $request): RedirectResponse
    {
        $this->authorize('send-notifications');
        $currentUser = $request->user();

        $targetMode = (string) $request->input('target_mode', 'user');

        $validated = $request->validate([
            'target_mode' => ['nullable', 'string', 'in:user,all_bidang,bidang'],
            'user_id' => ['required_if:target_mode,user', 'nullable', 'integer', 'exists:users,id'],
            'organization_ids' => ['required_if:target_mode,bidang', 'nullable', 'array'],
            'organization_ids.*' => ['integer', 'exists:organizations,id'],
            'title' => ['required', 'string', 'max:255'],
            'message' => ['nullable', 'string'],
            'event' => ['required', 'string', 'in:assignment,submission,revision,approval,rejection,deadline,announcement'],
        ], [
            'user_id.required_if' => 'Penerima wajib dipilih.',
            'organization_ids.required_if' => 'Pilih minimal satu Bidang tujuan.',
            'title.required' => 'Judul notifikasi wajib diisi.',
        ]);

        $recipientIds = [];

        if ($targetMode === 'all_bidang' || $targetMode === 'bidang') {
            $this->authorize('broadcast-notifications');

            $recipientQuery = User::query()
                ->where('is_active', true)
                ->whereHas('roles', fn ($q) => $q->whereIn('name', ['Kepala Bidang', 'Kepala Sekretariat']));

            if ($targetMode === 'bidang') {
                $orgIds = array_map('intval', $validated['organization_ids'] ?? []);
                $recipientQuery->whereHas('organizations', fn ($q) => $q->whereIn('organizations.id', $orgIds));
            } else {
                // Broadcast ke seluruh Kepala Bidang (4 Bidang Teknis & UPTD)
                $recipientQuery->whereHas('roles', fn ($q) => $q->where('name', 'Kepala Bidang'));
            }

            $recipientIds = $recipientQuery->pluck('id')->unique()->values()->all();

            if (empty($recipientIds)) {
                return back()->withErrors(['organization_ids' => 'Tidak ditemukan akun Kepala Bidang aktif pada target yang dipilih.']);
            }
        } else {
            if (! $this->authorization->isOpdAdmin($currentUser) && ! $currentUser->isKasubbagProgram()) {
                $accessibleOrgIds = $this->authorization->accessibleOrganizationIds($currentUser);
                $recipient = User::findOrFail($validated['user_id']);
                $isRecipientInScope = $recipient->organizations()->whereIn('organizations.id', $accessibleOrgIds)->exists()
                    || ($recipient->defaultOrganization() && in_array($recipient->defaultOrganization()->id, $accessibleOrgIds, true));

                if (! $isRecipientInScope) {
                    abort(403, 'Anda tidak memiliki hak akses untuk mengirim notifikasi ke pengguna di luar lingkup organisasi Anda.');
                }
            }

            $recipientIds = [(int) $validated['user_id']];
        }

        foreach ($recipientIds as $uid) {
            AppNotification::create([
                'user_id' => $uid,
                'event' => $validated['event'],
                'channel' => 'in_app',
                'title' => $validated['title'],
                'message' => $validated['message'] ?? null,
                'delivery_status' => 'sent',
            ]);
        }

        $this->audit->log('send', 'notification', null, null);

        $count = count($recipientIds);

        return back()->with('success', $count > 1
            ? "Notifikasi berhasil dikirim ke {$count} penerima."
            : 'Notifikasi terkirim.');
    }
}
