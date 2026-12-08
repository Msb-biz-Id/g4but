<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RoleController extends Controller
{
    public function __construct(private readonly AuditService $audit) {}

    public function index(): Response
    {
        $this->authorize('view-roles');

        $roles = Role::withCount(['permissions', 'users'])
            ->orderBy('name')
            ->get();

        $permissions = Permission::query()
            ->orderBy('module')
            ->orderBy('resource')
            ->orderBy('action')
            ->get();

        $modules = $permissions->pluck('module')->unique()->values()->all();

        return Inertia::render('Roles/Index', [
            'roles' => $roles,
            'permissions' => $permissions,
            'modules' => $modules,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorize('manage-roles');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('roles', 'name')->whereNull('deleted_at')],
            'description' => ['nullable', 'string', 'max:255'],
        ], [
            'name.required' => 'Nama peran wajib diisi.',
            'name.unique' => 'Nama peran ini sudah terdaftar.',
        ]);

        $role = Role::create([
            'name' => trim($validated['name']),
            'description' => $validated['description'] ?? null,
        ]);

        $this->audit->log('create', 'role', $role->id);

        return redirect()->route('roles.edit', $role->id)
            ->with('success', "Peran '{$role->name}' berhasil ditambahkan. Silakan atur matriks hak aksesnya.");
    }

    public function destroy(Role $role): RedirectResponse
    {
        $this->authorize('manage-roles');

        if ($role->name === 'Super Admin') {
            return back()->with('error', 'Peran Super Admin bersifat permanen dan tidak dapat dihapus.');
        }

        if ($role->users()->exists()) {
            return back()->with('error', "Peran '{$role->name}' masih digunakan oleh akun pengguna aktif.");
        }

        $roleName = $role->name;
        $role->permissions()->detach();
        $role->delete();

        $this->audit->log('delete', 'role', $role->id);

        return back()->with('success', "Peran '{$roleName}' berhasil dihapus.");
    }

    public function storePermission(Request $request): RedirectResponse
    {
        $this->authorize('manage-roles');

        $validated = $request->validate([
            'module' => ['required', 'string', 'max:60', 'regex:/^[a-z0-9_]+$/'],
            'resource' => ['required', 'string', 'max:60', 'regex:/^[a-z0-9_]+$/'],
            'action' => ['required', 'string', 'max:60', 'regex:/^[a-z0-9_]+$/'],
            'description' => ['nullable', 'string', 'max:255'],
        ], [
            'module.regex' => 'Kode modul hanya boleh huruf kecil, angka, dan underscore (_).',
            'resource.regex' => 'Kode resource hanya boleh huruf kecil, angka, dan underscore (_).',
            'action.regex' => 'Kode aksi hanya boleh huruf kecil, angka, dan underscore (_).',
        ]);

        $name = "{$validated['resource']}:{$validated['action']}";
        if (Permission::where('name', $name)->exists()) {
            return back()->withErrors(['resource' => "Izin akses '{$name}' sudah terdaftar."]);
        }

        $permission = Permission::create([
            'name' => $name,
            'module' => $validated['module'],
            'resource' => $validated['resource'],
            'action' => $validated['action'],
            'description' => $validated['description'] ?? null,
        ]);

        // Otomatis berikan ke Super Admin
        $superAdmin = Role::where('name', 'Super Admin')->first();
        if ($superAdmin) {
            $superAdmin->permissions()->syncWithoutDetaching([$permission->id]);
        }

        $this->audit->log('create', 'permission', $permission->id);

        return back()->with('success', "Izin akses '{$name}' pada modul '{$validated['module']}' berhasil ditambahkan.");
    }

    public function destroyPermission(Permission $permission): RedirectResponse
    {
        $this->authorize('manage-roles');

        $name = $permission->name;
        $permission->roles()->detach();
        $permission->users()->detach();
        $permission->delete();

        $this->audit->log('delete', 'permission', $permission->id);

        return back()->with('success', "Izin akses '{$name}' berhasil dihapus.");
    }

    public function edit(Role $role): Response
    {
        $this->authorize('manage-roles');

        $role->load('permissions');

        $permissions = Permission::query()
            ->orderBy('module')
            ->orderBy('resource')
            ->orderBy('action')
            ->get()
            ->groupBy('module');

        return Inertia::render('Roles/Edit', [
            'role' => $role,
            'permissions' => $permissions,
        ]);
    }

    public function update(Request $request, Role $role): RedirectResponse
    {
        $this->authorize('manage-roles');

        if ($role->name === 'Super Admin') {
            return back()->with('error', 'Hak akses untuk peran Super Admin bersifat permanen dan tidak dapat diubah.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('roles', 'name')->ignore($role->id)],
            'description' => ['nullable', 'string', 'max:255'],
            'permission_ids' => ['array'],
            'permission_ids.*' => ['integer', 'exists:permissions,id'],
        ], [
            'name.required' => 'Nama peran wajib diisi.',
            'name.unique' => 'Nama peran ini sudah digunakan oleh peran lain.',
            'name.max' => 'Nama peran maksimal 100 karakter.',
            'description.max' => 'Deskripsi peran maksimal 255 karakter.',
            'permission_ids.array' => 'Format daftar hak akses tidak valid.',
            'permission_ids.*.exists' => 'Salah satu hak akses yang dipilih tidak ditemukan di sistem.',
        ]);

        DB::transaction(function () use ($validated, $role) {
            $role->update([
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
            ]);

            $role->permissions()->sync($validated['permission_ids'] ?? []);

            $this->audit->log('update', 'role', $role->id);
        });

        return back()->with('success', "Hak akses untuk peran '{$role->name}' berhasil diperbarui.");
    }
}
