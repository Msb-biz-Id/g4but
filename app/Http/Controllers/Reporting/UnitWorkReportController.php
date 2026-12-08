<?php

namespace App\Http\Controllers\Reporting;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\PlanningPeriod;
use App\Models\UnitWorkReport;
use App\Models\UnitWorkReportAttachment;
use App\Services\AuditService;
use App\Services\AuthorizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class UnitWorkReportController extends Controller
{
    private const PERIOD_OPTIONS = [
        'Triwulan I',
        'Triwulan II',
        'Triwulan III',
        'Triwulan IV',
        'Semester I',
        'Semester II',
        'Tahunan',
    ];

    public function __construct(
        private readonly AuthorizationService $authorization,
        private readonly AuditService $audit,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('view-unit-reports');

        $user = $request->user();
        $accessibleOrgIds = $this->authorization->accessibleOrganizationIds($user);

        $defaultYear = (int) (PlanningPeriod::where('status', 'active')->value('year')
            ?? PlanningPeriod::orderByDesc('year')->value('year')
            ?? (int) date('Y'));
        $selectedYear = $request->integer('year', $defaultYear);

        $planningYears = PlanningPeriod::getAvailableYears();
        $reportYears = UnitWorkReport::query()->distinct()->pluck('year')->toArray();
        $availableYears = array_values(array_unique(array_filter(array_merge([$defaultYear, $selectedYear], $planningYears, $reportYears))));
        rsort($availableYears);

        $organizations = Organization::query()
            ->where('is_active', true)
            ->whereIn('id', $accessibleOrgIds)
            ->orderByRaw("CASE type WHEN 'opd' THEN 1 WHEN 'sekretariat' THEN 2 WHEN 'bidang' THEN 3 ELSE 4 END")
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'type']);

        $query = UnitWorkReport::query()
            ->with([
                'organization:id,code,name,type',
                'user:id,name,email',
                'reviewer:id,name',
                'attachments' => fn ($q) => $q->orderBy('id'),
            ])
            ->whereIn('organization_id', $accessibleOrgIds)
            ->where('year', $selectedYear)
            ->when($request->filled('organization_id'), fn ($q) => $q->where('organization_id', $request->integer('organization_id')))
            ->when($request->filled('period'), fn ($q) => $q->where('period', $request->string('period')))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->orderByDesc('id');

        $reports = $query->paginate($request->integer('per_page', 15))->withQueryString();

        $allYearReports = UnitWorkReport::query()
            ->whereIn('organization_id', $accessibleOrgIds)
            ->where('year', $selectedYear)
            ->withCount('attachments')
            ->get();

        $summary = [
            'total_reports' => $allYearReports->count(),
            'total_photos' => (int) $allYearReports->sum('attachments_count'),
            'units_reported' => $allYearReports->pluck('organization_id')->unique()->count(),
            'total_units' => $organizations->whereIn('type', ['sekretariat', 'bidang'])->count() ?: $organizations->count(),
            'reviewed_count' => $allYearReports->where('status', 'reviewed')->count(),
        ];

        return Inertia::render('Reports/UnitWorkReports', [
            'reports' => $reports,
            'summary' => $summary,
            'selected_year' => $selectedYear,
            'available_years' => $availableYears,
            'organizations' => $organizations,
            'period_options' => self::PERIOD_OPTIONS,
            'filters' => $request->only(['year', 'organization_id', 'period', 'status']),
            'can_manage' => $user->can('manage-unit-reports'),
            'can_review' => $user->can('review-unit-reports'),
            'default_organization_id' => $user->organization_id,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorize('manage-unit-reports');

        $validated = $request->validate([
            'organization_id' => ['required', 'integer', 'exists:organizations,id'],
            'year' => ['required', 'integer', 'min:2000', 'max:2099'],
            'period' => ['required', 'string', 'max:50'],
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'status' => ['nullable', 'string', 'in:draft,submitted'],
            'document' => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:25600'],
            'photos' => ['nullable', 'array', 'max:12'],
            'photos.*' => ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'photo_captions' => ['nullable', 'array'],
            'photo_captions.*' => ['nullable', 'string', 'max:255'],
        ], [
            'title.required' => 'Judul laporan wajib diisi.',
            'organization_id.required' => 'Unit kerja wajib dipilih.',
            'photos.*.image' => 'Lampiran dokumentasi harus berupa file gambar (JPG/PNG/WebP).',
            'photos.*.max' => 'Ukuran setiap foto maksimal 5 MB.',
            'document.mimes' => 'Format dokumen lampiran harus PDF atau Word (DOC/DOCX).',
        ]);

        if (! $this->authorization->canAccessOrganization($request->user(), (int) $validated['organization_id'])) {
            abort(403, 'Anda hanya dapat menginput Laporan Kinerja untuk unit kerja Anda sendiri.');
        }

        $report = DB::transaction(function () use ($request, $validated) {
            $docPath = null;
            $docName = null;
            if ($request->hasFile('document')) {
                $docFile = $request->file('document');
                $docName = $docFile->getClientOriginalName();
                $docPath = $docFile->store("unit-work-reports/{$validated['year']}/docs", 'public');
            }

            $report = UnitWorkReport::create([
                'organization_id' => (int) $validated['organization_id'],
                'user_id' => $request->user()->id,
                'year' => (int) $validated['year'],
                'period' => $validated['period'],
                'title' => $validated['title'],
                'summary' => $validated['summary'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'document_path' => $docPath,
                'document_name' => $docName,
                'status' => $validated['status'] ?? 'submitted',
            ]);

            $this->storePhotoAttachments($request, $report);

            return $report;
        });

        $this->audit->log('create', 'unit_work_report', $report->id, $report->organization_id);

        return back()->with('success', 'Laporan Kinerja Unit Kerja beserta dokumentasi foto berhasil disimpan.');
    }

    public function update(Request $request, UnitWorkReport $unitWorkReport): RedirectResponse
    {
        $this->authorize('manage-unit-reports');

        if (! $this->authorization->canAccessOrganization($request->user(), (int) $unitWorkReport->organization_id)) {
            abort(403, 'Anda tidak berwenang mengubah laporan unit kerja lain.');
        }

        $validated = $request->validate([
            'year' => ['required', 'integer', 'min:2000', 'max:2099'],
            'period' => ['required', 'string', 'max:50'],
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'status' => ['nullable', 'string', 'in:draft,submitted'],
            'document' => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:25600'],
            'photos' => ['nullable', 'array', 'max:12'],
            'photos.*' => ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'photo_captions' => ['nullable', 'array'],
            'photo_captions.*' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($request, $validated, $unitWorkReport) {
            $updateData = [
                'year' => (int) $validated['year'],
                'period' => $validated['period'],
                'title' => $validated['title'],
                'summary' => $validated['summary'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'status' => $validated['status'] ?? $unitWorkReport->status,
            ];

            if ($request->hasFile('document')) {
                if ($unitWorkReport->document_path) {
                    Storage::disk('public')->delete($unitWorkReport->document_path);
                }
                $docFile = $request->file('document');
                $updateData['document_name'] = $docFile->getClientOriginalName();
                $updateData['document_path'] = $docFile->store("unit-work-reports/{$validated['year']}/docs", 'public');
            }

            $unitWorkReport->update($updateData);
            $this->storePhotoAttachments($request, $unitWorkReport);
        });

        $this->audit->log('update', 'unit_work_report', $unitWorkReport->id, $unitWorkReport->organization_id);

        return back()->with('success', 'Laporan Kinerja Unit Kerja berhasil diperbarui.');
    }

    public function review(Request $request, UnitWorkReport $unitWorkReport): RedirectResponse
    {
        $this->authorize('review-unit-reports');

        $validated = $request->validate([
            'review_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $unitWorkReport->update([
            'status' => 'reviewed',
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
            'review_notes' => $validated['review_notes'] ?? null,
        ]);

        $this->audit->log('review', 'unit_work_report', $unitWorkReport->id, $unitWorkReport->organization_id);

        return back()->with('success', 'Laporan Kinerja Unit Kerja telah direviu.');
    }

    public function destroy(UnitWorkReport $unitWorkReport): RedirectResponse
    {
        $this->authorize('manage-unit-reports');

        if (! $this->authorization->canAccessOrganization(request()->user(), (int) $unitWorkReport->organization_id)) {
            abort(403, 'Anda tidak berwenang menghapus laporan unit kerja lain.');
        }

        foreach ($unitWorkReport->attachments as $att) {
            Storage::disk('public')->delete($att->file_path);
        }
        if ($unitWorkReport->document_path) {
            Storage::disk('public')->delete($unitWorkReport->document_path);
        }

        $id = $unitWorkReport->id;
        $orgId = $unitWorkReport->organization_id;
        $unitWorkReport->delete();

        $this->audit->log('delete', 'unit_work_report', $id, $orgId);

        return back()->with('success', 'Laporan Kinerja Unit Kerja berhasil dihapus.');
    }

    public function viewAttachment(UnitWorkReportAttachment $attachment)
    {
        $this->authorize('view-unit-reports');

        $report = $attachment->report;
        if ($report && ! $this->authorization->canAccessOrganization(request()->user(), (int) $report->organization_id)) {
            abort(403, 'Di luar lingkup organisasi Anda.');
        }

        if (! Storage::disk('public')->exists($attachment->file_path)) {
            abort(404, 'Foto dokumentasi tidak ditemukan.');
        }

        return response()->file(Storage::disk('public')->path($attachment->file_path), [
            'Content-Type' => $attachment->file_type ?: 'image/jpeg',
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }

    public function downloadDocument(UnitWorkReport $unitWorkReport)
    {
        $this->authorize('view-unit-reports');

        if (! $this->authorization->canAccessOrganization(request()->user(), (int) $unitWorkReport->organization_id)) {
            abort(403, 'Di luar lingkup organisasi Anda.');
        }

        if (! $unitWorkReport->document_path || ! Storage::disk('public')->exists($unitWorkReport->document_path)) {
            abort(404, 'Dokumen lampiran tidak ditemukan.');
        }

        return response()->file(Storage::disk('public')->path($unitWorkReport->document_path), [
            'Content-Disposition' => 'inline; filename="'.($unitWorkReport->document_name ?: basename($unitWorkReport->document_path)).'"',
        ]);
    }

    public function destroyAttachment(UnitWorkReportAttachment $attachment): RedirectResponse
    {
        $this->authorize('manage-unit-reports');

        $report = $attachment->report;
        if ($report && ! $this->authorization->canAccessOrganization(request()->user(), (int) $report->organization_id)) {
            abort(403, 'Di luar lingkup organisasi Anda.');
        }

        Storage::disk('public')->delete($attachment->file_path);
        $attachment->delete();

        return back()->with('success', 'Foto dokumentasi berhasil dihapus.');
    }

    private function storePhotoAttachments(Request $request, UnitWorkReport $report): void
    {
        if (! $request->hasFile('photos')) {
            return;
        }

        $captions = $request->input('photo_captions', []);
        foreach ($request->file('photos') as $idx => $photo) {
            if (! $photo || ! $photo->isValid()) {
                continue;
            }
            $path = $photo->store("unit-work-reports/{$report->year}/photos", 'public');
            UnitWorkReportAttachment::create([
                'report_id' => $report->id,
                'file_path' => $path,
                'file_type' => $photo->getClientMimeType(),
                'file_name' => $photo->getClientOriginalName(),
                'file_size' => (int) $photo->getSize(),
                'caption' => isset($captions[$idx]) && trim((string) $captions[$idx]) !== ''
                    ? trim((string) $captions[$idx])
                    : null,
            ]);
        }
    }
}
