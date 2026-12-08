<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class UnitWorkReportAttachment extends Model
{
    protected $fillable = [
        'report_id',
        'file_path',
        'file_type',
        'file_name',
        'file_size',
        'caption',
    ];

    protected $appends = ['url'];

    public function report(): BelongsTo
    {
        return $this->belongsTo(UnitWorkReport::class, 'report_id');
    }

    public function getUrlAttribute(): string
    {
        return route('unit-work-reports.attachments.view', $this->id);
    }
}
