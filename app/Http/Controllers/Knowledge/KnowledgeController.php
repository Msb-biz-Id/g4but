<?php

namespace App\Http\Controllers\Knowledge;

use App\Http\Controllers\Controller;
use App\Models\KnowledgeDocument;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class KnowledgeController extends Controller
{
    public function __construct(private readonly AuditService $audit) {}

    public const INFORMASI_UPDATE_TYPES = [
        'publication',
        'news',
        'infographic',
        'press_release',
    ];

    public const INFORMASI_UPDATE_LABELS = [
        'publication' => 'Publikasi',
        'news' => 'Berita Resmi PUPR',
        'infographic' => 'Infografis',
        'press_release' => 'Berita dan Siaran Pers',
    ];

    public const KATEGORI = [
        'regulasi' => [
            'label' => 'Dokumen Regulasi & SOP',
            'icon' => 'FileText',
            'description' => 'Mencakup Peraturan Daerah, Peraturan Bupati, Pedoman Teknis SAKIP, dan Standar Operasional Prosedur (SOP)',
            'types' => ['regulation', 'guideline', 'sop'],
        ],
        'panduan' => [
            'label' => 'Panduan & Edukasi',
            'icon' => 'GraduationCap',
            'description' => 'Mencakup Video Tutorial Interaktif, Panduan Tata Cara Sistem, dan Tanya Jawab (FAQ) SAKIP',
            'types' => ['video_tutorial', 'tutorial', 'faq'],
        ],
    ];

    public const REGULASI_ALL_TYPES = [
        'regulation',
        'guideline',
        'sop',
        'video_tutorial',
        'tutorial',
        'faq',
    ];

    public const TYPE_LABEL = [
        'regulation' => 'Regulasi',
        'guideline' => 'Pedoman',
        'sop' => 'SOP',
        'video_tutorial' => 'Video Tutorial',
        'tutorial' => 'Tutorial',
        'faq' => 'FAQ',
        'publication' => 'Publikasi',
        'news' => 'Berita Resmi PUPR',
        'infographic' => 'Infografis',
        'press_release' => 'Berita dan Siaran Pers',
        'external_link' => 'Tautan Aplikasi Pendukung',
    ];

    public const ALLOWED_DOCUMENT_TYPES = [
        'regulation',
        'sop',
        'faq',
        'tutorial',
        'news',
        'guideline',
        'video_tutorial',
        'external_link',
        'publication',
        'infographic',
        'press_release',
    ];

    public function index(Request $request): Response
    {
        $this->authorize('view-knowledge');

        $docTypeFilter = $request->string('document_type')->trim()->toString();

        $documents = KnowledgeDocument::query()
            ->with('publisher:id,name')
            ->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->string('search');
                $q->where(function ($sub) use ($search) {
                    $sub->where('title', 'like', "%{$search}%")
                        ->orWhere('content', 'like', "%{$search}%")
                        ->orWhere('tags', 'like', "%{$search}%");
                });
            })
            ->when($docTypeFilter !== '', function ($q) use ($docTypeFilter) {
                if ($docTypeFilter === 'informasi_update') {
                    $q->whereIn('document_type', self::INFORMASI_UPDATE_TYPES);
                } else {
                    $q->where('document_type', $docTypeFilter);
                }
            })
            ->when($request->filled('category'), fn ($q) => $q->where('category', $request->string('category')))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 25))
            ->withQueryString()
            ->through(fn (KnowledgeDocument $doc) => [
                ...$doc->toArray(),
                'cover_image_url' => $doc->cover_image ? route('knowledge.image', $doc->id) : null,
            ]);

        return Inertia::render('Knowledge/Index', [
            'documents' => $documents,
            'filters' => $request->only(['search', 'document_type', 'category', 'status', 'per_page']),
            'categories' => KnowledgeDocument::query()
                ->whereNotNull('category')
                ->where('category', '!=', '')
                ->distinct()
                ->orderBy('category')
                ->pluck('category'),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('manage-knowledge');

        $defaultType = $request->string('document_type')->trim()->toString();
        if (! in_array($defaultType, self::ALLOWED_DOCUMENT_TYPES, true)) {
            $defaultType = 'regulation';
        }

        return Inertia::render('Knowledge/Create', [
            'defaultType' => $defaultType,
        ]);
    }

    /**
     * Halaman publik Pusat Regulasi (guest): hanya regulasi, pedoman, SOP, panduan & edukasi.
     */
    public function publicIndex(Request $request): Response
    {
        $kategori = $request->string('kategori')->trim()->toString() ?: null;
        $documentType = $request->string('document_type')->trim()->toString() ?: null;
        $category = $request->string('category')->trim()->toString() ?: null;
        $search = $request->string('search')->trim()->toString() ?: null;

        // Auto-assign kategori jika document_type dipilih tapi kategori belum di-set
        if ($documentType && ! $kategori) {
            foreach (self::KATEGORI as $catKey => $catData) {
                if (in_array($documentType, $catData['types'], true)) {
                    $kategori = $catKey;
                    break;
                }
            }
        }

        // Validasi kategori
        if ($kategori && ! array_key_exists($kategori, self::KATEGORI) && $kategori !== 'semua') {
            $kategori = null;
        }

        // Jika kategori aktif dan document_type tidak cocok dengan kategori, reset document_type
        if ($kategori && $kategori !== 'semua' && $documentType) {
            if (! in_array($documentType, self::KATEGORI[$kategori]['types'], true)) {
                $documentType = null;
            }
        }

        // Tentukan filter jenis dokumen (hanya dokumen Regulasi & Panduan)
        $filterTypes = self::REGULASI_ALL_TYPES;
        if ($documentType && in_array($documentType, self::REGULASI_ALL_TYPES, true)) {
            $filterTypes = [$documentType];
        } elseif ($kategori && $kategori !== 'semua') {
            $filterTypes = self::KATEGORI[$kategori]['types'];
        }

        $documents = KnowledgeDocument::query()
            ->where('status', 'published')
            ->where('access', 'public')
            ->whereIn('document_type', $filterTypes)
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('title', 'like', "%{$search}%")
                        ->orWhere('content', 'like', "%{$search}%")
                        ->orWhere('tags', 'like', "%{$search}%");
                });
            })
            ->when($category, fn ($q) => $q->where('category', $category))
            ->orderByDesc('published_at')
            ->paginate($request->integer('per_page', 12))
            ->withQueryString();

        $kategoriList = collect(self::KATEGORI)->map(fn ($v, $k) => [
            'key' => $k,
            'label' => $v['label'],
            'icon' => $v['icon'],
            'description' => $v['description'] ?? '',
            'subItems' => collect($v['types'])->map(fn ($t) => [
                'key' => $t,
                'label' => self::TYPE_LABEL[$t] ?? ucfirst($t),
            ])->values()->all(),
        ])->values()->all();

        return Inertia::render('Knowledge/PublicIndex', [
            'documents' => $documents,
            'kategori' => $kategori,
            'activeType' => $documentType,
            'kategoriList' => $kategoriList,
            'filters' => [
                'search' => $search,
                'document_type' => $documentType,
                'category' => $category,
                'per_page' => $request->input('per_page'),
                'kategori' => $kategori,
            ],
            'categories' => KnowledgeDocument::query()
                ->where('status', 'published')
                ->where('access', 'public')
                ->whereIn('document_type', self::REGULASI_ALL_TYPES)
                ->whereNotNull('category')
                ->where('category', '!=', '')
                ->distinct()
                ->orderBy('category')
                ->pluck('category'),
        ]);
    }

    /**
     * Halaman publik Informasi Update: Publikasi, Berita Resmi PUPR, Infografis, Berita dan Siaran Pers.
     */
    public function publicUpdates(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString() ?: null;
        $sort = $request->string('sort')->trim()->toString() ?: 'latest';

        // Parse filter tipe konten (mendukung ?tipe=publication maupun ?types=publication,infographic)
        $rawTypes = $request->input('types', $request->input('tipe'));
        $selectedTypes = collect(is_array($rawTypes) ? $rawTypes : explode(',', (string) $rawTypes))
            ->map(fn ($v) => trim((string) $v))
            ->filter(fn ($v) => in_array($v, self::INFORMASI_UPDATE_TYPES, true))
            ->unique()
            ->values()
            ->all();

        // Parse filter topik (category)
        $rawTopics = $request->input('topics');
        $selectedTopics = collect(is_array($rawTopics) ? $rawTopics : explode(',', (string) $rawTopics))
            ->map(fn ($v) => trim((string) $v))
            ->filter(fn ($v) => $v !== '')
            ->unique()
            ->values()
            ->all();

        $baseQuery = KnowledgeDocument::query()
            ->where('status', 'published')
            ->where('access', 'public')
            ->whereIn('document_type', self::INFORMASI_UPDATE_TYPES);

        $applySearch = function ($q) use ($search) {
            if (! $search) {
                return;
            }
            $q->where(function ($sub) use ($search) {
                $sub->where('title', 'like', "%{$search}%")
                    ->orWhere('content', 'like', "%{$search}%")
                    ->orWhere('tags', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");
            });
        };

        // Hitung jumlah per tipe konten (mengikuti search & topics aktif)
        $rawTypeCounts = (clone $baseQuery)
            ->tap($applySearch)
            ->when(count($selectedTopics) > 0, fn ($q) => $q->whereIn('category', $selectedTopics))
            ->selectRaw('document_type, COUNT(*) as total')
            ->groupBy('document_type')
            ->pluck('total', 'document_type');

        $typeFacets = collect(self::INFORMASI_UPDATE_TYPES)->map(fn (string $type) => [
            'key' => $type,
            'label' => self::INFORMASI_UPDATE_LABELS[$type],
            'count' => (int) ($rawTypeCounts[$type] ?? 0),
        ])->values()->all();

        // Hitung jumlah per topik (mengikuti search & types aktif)
        $topicFacets = (clone $baseQuery)
            ->tap($applySearch)
            ->when(count($selectedTypes) > 0, fn ($q) => $q->whereIn('document_type', $selectedTypes))
            ->whereNotNull('category')
            ->where('category', '!=', '')
            ->selectRaw('category, COUNT(*) as total')
            ->groupBy('category')
            ->orderBy('category')
            ->get()
            ->map(fn ($row) => [
                'key' => $row->category,
                'label' => $row->category,
                'count' => (int) $row->total,
            ])
            ->values()
            ->all();

        // Query daftar konten
        $query = (clone $baseQuery)
            ->with('publisher:id,name')
            ->tap($applySearch)
            ->when(count($selectedTypes) > 0, fn ($q) => $q->whereIn('document_type', $selectedTypes))
            ->when(count($selectedTopics) > 0, fn ($q) => $q->whereIn('category', $selectedTopics));

        match ($sort) {
            'oldest' => $query->orderBy('published_at')->orderBy('id'),
            'title_asc' => $query->orderBy('title'),
            'title_desc' => $query->orderByDesc('title'),
            default => $query->orderByDesc('published_at')->orderByDesc('id'),
        };

        $documents = $query
            ->paginate($request->integer('per_page', 10))
            ->withQueryString()
            ->through(fn (KnowledgeDocument $doc) => [
                'id' => $doc->id,
                'title' => $doc->title,
                'document_type' => $doc->document_type,
                'category' => $doc->category,
                'tags' => $doc->tags,
                'content' => $doc->content,
                'external_url' => $doc->external_url,
                'file_path' => $doc->file_path,
                'cover_image_url' => $doc->cover_image ? route('knowledge.public.image', $doc->id) : null,
                'published_at' => $doc->published_at?->toISOString(),
                'publisher' => $doc->publisher ? ['id' => $doc->publisher->id, 'name' => $doc->publisher->name] : null,
            ]);

        return Inertia::render('Knowledge/PublicUpdates', [
            'documents' => $documents,
            'typeFacets' => $typeFacets,
            'topicFacets' => $topicFacets,
            'filters' => [
                'search' => $search,
                'types' => $selectedTypes,
                'topics' => $selectedTopics,
                'sort' => $sort,
                'per_page' => $request->input('per_page'),
            ],
        ]);
    }

    /**
     * Detail dokumen publik (guest). Dokumen internal tidak pernah tampil publik (FR-KB-008).
     */
    public function publicShow(KnowledgeDocument $document): Response
    {
        abort_unless($document->status === 'published' && $document->access === 'public', 404);

        $document->load('publisher:id,name');

        return Inertia::render('Knowledge/PublicShow', [
            'document' => [
                ...$document->toArray(),
                'cover_image_url' => $document->cover_image ? route('knowledge.public.image', $document->id) : null,
            ],
            'isInformasiUpdate' => in_array($document->document_type, self::INFORMASI_UPDATE_TYPES, true),
        ]);
    }

    public function publicDownload(KnowledgeDocument $document): StreamedResponse
    {
        abort_unless($document->status === 'published' && $document->access === 'public', 404);

        if (! $document->file_path || ! Storage::disk('local')->exists($document->file_path)) {
            abort(404);
        }

        $this->audit->log('download_public', 'knowledge_document', $document->id, null);

        $ext = pathinfo($document->file_path, PATHINFO_EXTENSION);
        $safeName = trim(preg_replace('/[^A-Za-z0-9\-_\s]/', '', $document->title) ?: 'dokumen');
        $downloadName = $ext ? "{$safeName}.{$ext}" : $safeName;

        return Storage::disk('local')->download($document->file_path, $downloadName);
    }

    /**
     * Streaming gambar cover/infografis publik tanpa bergantung pada symlink storage cPanel.
     */
    public function publicImage(KnowledgeDocument $document): StreamedResponse
    {
        abort_unless($document->status === 'published' && $document->access === 'public', 404);

        return $this->streamCoverImage($document);
    }

    /**
     * Streaming gambar cover/infografis untuk halaman admin (mendukung status draft/internal).
     */
    public function image(KnowledgeDocument $document): StreamedResponse
    {
        $this->authorize('view-knowledge');

        return $this->streamCoverImage($document);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorize('manage-knowledge');

        if ($request->filled('external_url')) {
            $request->merge([
                'external_url' => $this->normalizeExternalUrl($request->input('external_url')),
            ]);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'document_type' => ['required', 'string', 'in:'.implode(',', self::ALLOWED_DOCUMENT_TYPES)],
            'category' => ['nullable', 'string', 'max:50'],
            'content' => ['nullable', 'string'],
            'tags' => ['nullable', 'string'],
            'access' => ['required', 'string', 'in:internal,public'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'file' => ['nullable', 'file', 'max:10240', 'mimes:pdf,doc,docx,xls,xlsx,pptx,jpg,jpeg,png'],
            'cover_image' => ['nullable', 'image', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
        ]);

        $filePath = $this->storeFile($request, 'file', 'knowledge');
        $coverImagePath = $this->storeFile($request, 'cover_image', 'knowledge/covers');

        KnowledgeDocument::create([
            ...collect($validated)->except(['file', 'cover_image'])->all(),
            'tags' => $validated['tags'] ?? null,
            'file_path' => $filePath,
            'cover_image' => $coverImagePath,
            'version' => 1,
            'status' => 'draft',
        ]);

        return redirect()
            ->route('knowledge.index')
            ->with('success', 'Dokumen berhasil ditambahkan sebagai draft.');
    }

    public function edit(KnowledgeDocument $document): Response
    {
        $this->authorize('manage-knowledge');

        return Inertia::render('Knowledge/Edit', [
            'document' => [
                'id' => $document->id,
                'title' => $document->title,
                'document_type' => $document->document_type,
                'category' => $document->category,
                'content' => $document->content,
                'tags' => $document->tags,
                'access' => $document->access,
                'version' => $document->version,
                'status' => $document->status,
                'file_path' => $document->file_path,
                'cover_image' => $document->cover_image,
                'cover_image_url' => $document->cover_image ? route('knowledge.image', $document->id) : null,
                'external_url' => $document->external_url,
            ],
        ]);
    }

    public function update(Request $request, KnowledgeDocument $document): RedirectResponse
    {
        $this->authorize('manage-knowledge');

        if ($request->filled('external_url')) {
            $request->merge([
                'external_url' => $this->normalizeExternalUrl($request->input('external_url')),
            ]);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'document_type' => ['required', 'string', 'in:'.implode(',', self::ALLOWED_DOCUMENT_TYPES)],
            'category' => ['nullable', 'string', 'max:50'],
            'content' => ['nullable', 'string'],
            'tags' => ['nullable', 'string'],
            'access' => ['required', 'string', 'in:internal,public'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'file' => ['nullable', 'file', 'max:10240', 'mimes:pdf,doc,docx,xls,xlsx,pptx,jpg,jpeg,png'],
            'cover_image' => ['nullable', 'image', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
            'remove_cover_image' => ['nullable', 'boolean'],
            'publish' => ['boolean'],
        ]);

        $filePath = $this->storeFile($request, 'file', 'knowledge');
        $newCoverImagePath = $this->storeFile($request, 'cover_image', 'knowledge/covers');

        $coverImageToSave = $document->cover_image;
        if ($newCoverImagePath) {
            if ($document->cover_image) {
                Storage::disk('local')->delete($document->cover_image);
            }
            $coverImageToSave = $newCoverImagePath;
        } elseif (! empty($validated['remove_cover_image'])) {
            if ($document->cover_image) {
                Storage::disk('local')->delete($document->cover_image);
            }
            $coverImageToSave = null;
        }

        $document->update([
            ...collect($validated)->except(['file', 'cover_image', 'remove_cover_image', 'publish'])->all(),
            'file_path' => $filePath ?? $document->file_path,
            'cover_image' => $coverImageToSave,
            'version' => $document->version + 1,
        ]);

        if (! empty($validated['publish'])) {
            $this->publishInternal($document);
        }

        $this->audit->log('update', 'knowledge_document', $document->id, null);

        return back()->with('success', 'Dokumen diperbarui.');
    }

    public function publish(KnowledgeDocument $document): RedirectResponse
    {
        $this->authorize('publish-knowledge');

        $this->publishInternal($document);

        $this->audit->log('publish', 'knowledge_document', $document->id, null);

        return back()->with('success', 'Dokumen dipublikasikan.');
    }

    public function unpublish(KnowledgeDocument $document): RedirectResponse
    {
        $this->authorize('publish-knowledge');

        $document->update(['status' => 'draft', 'published_at' => null]);

        $this->audit->log('unpublish', 'knowledge_document', $document->id, null);

        return back()->with('success', 'Dokumen diturunkan.');
    }

    public function destroy(KnowledgeDocument $document): RedirectResponse
    {
        $this->authorize('manage-knowledge');

        if ($document->file_path) {
            Storage::disk('local')->delete($document->file_path);
        }

        if ($document->cover_image) {
            Storage::disk('local')->delete($document->cover_image);
        }

        $document->delete();

        $this->audit->log('delete', 'knowledge_document', $document->id, null);

        return back()->with('success', 'Dokumen dihapus.');
    }

    public function download(KnowledgeDocument $document): StreamedResponse
    {
        $this->authorize('view-knowledge');

        if ($document->status !== 'published' && $document->access === 'internal') {
            abort(403);
        }

        if (! $document->file_path || ! Storage::disk('local')->exists($document->file_path)) {
            abort(404);
        }

        $this->audit->log('download', 'knowledge_document', $document->id, null);

        return Storage::disk('local')->download($document->file_path, $document->title);
    }

    private function streamCoverImage(KnowledgeDocument $document): StreamedResponse
    {
        if (! $document->cover_image || ! Storage::disk('local')->exists($document->cover_image)) {
            abort(404);
        }

        $mime = Storage::disk('local')->mimeType($document->cover_image) ?: 'image/jpeg';

        return Storage::disk('local')->response($document->cover_image, basename($document->cover_image), [
            'Content-Type' => $mime,
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }

    private function publishInternal(KnowledgeDocument $document): void
    {
        $document->update([
            'status' => 'published',
            'published_by' => request()->user()->id,
            'published_at' => now(),
        ]);
    }

    private function storeFile(Request $request, string $field, string $directory): ?string
    {
        if (! $request->hasFile($field)) {
            return null;
        }

        $file = $request->file($field);
        $extension = $file->getClientOriginalExtension();
        $key = sprintf(
            '%s/%s_%s.%s',
            $directory,
            now()->format('YmdHis'),
            substr(md5(uniqid((string) mt_rand(), true)), 0, 12),
            $extension,
        );

        Storage::disk('local')->put($key, $file->get());

        return $key;
    }

    private function normalizeExternalUrl(?string $url): ?string
    {
        if (! $url) {
            return null;
        }

        $trimmed = trim($url);

        // If user pasted an iframe tag, extract the src attribute
        if (preg_match('/src=["\']([^"\']+)["\']/i', $trimmed, $m)) {
            $trimmed = $m[1];
        }

        // If user pasted without protocol (e.g. youtube.com/...), only prepend https:// if it contains a domain dot
        if (! preg_match('#^https?://#i', $trimmed) && str_contains($trimmed, '.')) {
            $trimmed = 'https://'.$trimmed;
        }

        return $trimmed;
    }
}
