<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /** @var list<string> */
    protected $fillable = [
        'name',
        'email',
        'email_verified_at',
        'password',
        'employee_number',
        'job_title',
        'is_active',
        'must_change_password',
        'mfa_enabled',
        'last_login_at',
        'last_login_ip',
        'locale',
        'password_changed_at',
        'is_service_account',
        // FR-IAM-007: Google2FA MFA
        'google2fa_secret',
        'google2fa_enabled',
        'google2fa_confirmed_at',
    ];

    /** @var list<string> */
    protected $hidden = [
        'password',
        'remember_token',
        'google2fa_secret', // jangan pernah expose secret ke frontend
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'must_change_password' => 'boolean',
            'mfa_enabled' => 'boolean',
            'google2fa_enabled' => 'boolean',
            'google2fa_confirmed_at' => 'datetime',
            'is_service_account' => 'boolean',
            'last_login_at' => 'datetime',
            'password_changed_at' => 'datetime',
        ];
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class);
    }

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class);
    }

    public function organizations(): BelongsToMany
    {
        return $this->belongsToMany(Organization::class, 'organization_user')
            ->withPivot('is_default')
            ->withTimestamps();
    }

    public function defaultOrganization(): ?Organization
    {
        return $this->organizations()
            ->wherePivot('is_default', true)
            ->first() ?? $this->organizations()->first();
    }

    public function getOrganizationAttribute(): ?Organization
    {
        return $this->defaultOrganization();
    }

    public function getOrganizationIdAttribute(): ?int
    {
        return $this->defaultOrganization()?->id;
    }

    public function isSuperAdmin(): bool
    {
        return $this->roles()->where('name', 'Super Admin')->exists();
    }

    public function isOpdAdmin(): bool
    {
        return $this->roles()->whereIn('name', ['Super Admin', 'Admin OPD'])->exists();
    }

    public function isLeadership(): bool
    {
        return $this->roles()->whereIn('name', [
            'Kepala OPD', 'Kepala Sekretariat', 'Kepala Bidang',
        ])->exists();
    }

    public function isKasubbagProgram(): bool
    {
        return $this->roles()->where('name', 'Kasubbag Program')->exists();
    }

    public function isUnitScoped(): bool
    {
        return $this->roles()->whereIn('name', [
            'Admin Sekretariat',
            'Kepala Sekretariat',
            'Kasubbag Keuangan',
            'Kasubbag Umum dan Kepegawaian',
            'Admin Bidang',
            'Kepala Bidang',
        ])->exists();
    }

    public function unitOrganization(): ?Organization
    {
        return $this->organizations()
            ->whereIn('type', ['sekretariat', 'bidang'])
            ->first() ?? $this->defaultOrganization();
    }

    /**
     * @return list<int>
     */
    public function scopeOrganizationIds(): array
    {
        if ($this->isOpdAdmin() || $this->hasRole('Kepala OPD') || $this->isKasubbagProgram()) {
            return Organization::query()->pluck('id')->map(fn ($id) => (int) $id)->all();
        }

        $org = $this->unitOrganization();
        if (! $org) {
            return [];
        }

        return Organization::query()
            ->where('id', $org->id)
            ->orWhere('parent_id', $org->id)
            ->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->all();
    }

    public function isOpdLevel(): bool
    {
        return $this->roles()->whereIn('name', [
            'Admin OPD',
            'Kepala OPD',
            'Kasubbag Program',
            'Kasubbag Keuangan',
            'Kasubbag Umum dan Kepegawaian',
            'Admin Sekretariat',
            'Kepala Sekretariat',
            'Admin Bidang',
            'Kepala Bidang',
        ])->exists();
    }

    public function hasPermission(string $permission): bool
    {
        return $this->permissions()->where('name', $permission)->exists()
            || $this->roles()->whereHas('permissions', fn ($q) => $q->where('name', $permission))->exists();
    }

    /**
     * Alias for hasPermission() — compatible with spatie/laravel-permission API.
     */
    public function hasPermissionTo(string $permission): bool
    {
        return $this->hasPermission($permission);
    }

    public function hasRole(string $role): bool
    {
        return $this->roles()->where('name', $role)->exists();
    }
}
