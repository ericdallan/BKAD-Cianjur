<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\Kecamatan;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->toString();

        $users = User::query()
            ->with('kecamatan:id,nama')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(20, ['id', 'name', 'email', 'role', 'kecamatan_id', 'email_verified_at', 'created_at'])
            ->withQueryString();

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'filters' => [
                'search' => $search,
            ],
            'roles' => User::ROLES,
            'kecamatans' => Kecamatan::query()->orderBy('nama')->get(['id', 'nama']),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'kecamatan_id' => $validated['role'] === User::ROLE_OPERATOR_KECAMATAN ? $validated['kecamatan_id'] : null,
            'password' => Hash::make($validated['password']),
            'email_verified_at' => now(),
        ]);

        ActivityLogger::log('user.created', "Menambahkan user {$user->name} ({$user->role})", $user, [
            'email' => $user->email,
            'role' => $user->role,
        ]);

        return back()->with('success', 'User admin baru berhasil ditambahkan.');
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();
        $oldRole = $user->role;

        $payload = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'kecamatan_id' => $validated['role'] === User::ROLE_OPERATOR_KECAMATAN ? $validated['kecamatan_id'] : null,
        ];

        if (! empty($validated['password'])) {
            $payload['password'] = Hash::make($validated['password']);
        }

        $user->update($payload);

        ActivityLogger::log('user.updated', "Memperbarui user {$user->name}", $user, [
            'old_role' => $oldRole,
            'new_role' => $user->role,
        ]);

        return back()->with('success', 'Data user berhasil diperbarui.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->is($request->user())) {
            return back()->with('error', 'Anda tidak dapat menghapus akun yang sedang digunakan.');
        }

        $name = $user->name;
        ActivityLogger::log('user.deleted', "Menghapus user {$name} ({$user->email})", $user);
        $user->delete();

        return back()->with('success', 'Data user berhasil dihapus.');
    }
}
