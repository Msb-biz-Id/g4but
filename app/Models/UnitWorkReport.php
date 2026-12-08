<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class UnitWorkReport extends Model
{
    protected $fillable = [
        'organization_id',
        'user_id',
        'year',
        'period',
        'title',
        'summary',
        'notes',
        'document_path',
        'document_name',
        'status',
        'reviewed_by',
        'reviewed_at',
        'review_notes',
    ];

    protected $appends = ['document_url'];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'reviewed_at' => 'datetime',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(UnitWorkReportAttachment::class, 'report_id');
    }

    public function getDocumentUrlAttribute(): ?string
    {
        if (! $this->document_path) {
            return null;
        }

        return route('unit-work-reports.document', $this->id);
    }
}
