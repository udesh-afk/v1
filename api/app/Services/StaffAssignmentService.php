<?php

namespace App\Services;

use App\Models\User;
use App\Models\Hostel;
use App\Events\StaffAssignmentChanged;
use App\Events\UserRoleChanged;
use App\Notifications\StaffReassignedNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Staff Assignment Service
 * 
 * Handles cross-tenant staff assignment operations including:
 * - Assigning staff to hostels (including cross-tenant)
 * - Reassigning staff (auto-revokes previous assignment)
 * - Revoking assignments
 * - Querying assignment history
 */
class StaffAssignmentService
{
    /**
     * Assign or reassign staff to a hostel (supports cross-tenant)
     * 
     * Business Rules:
     * - One active assignment per staff (enforced by DB constraint)
     * - Previous assignment automatically revoked
     * - Can reassign across tenants (updates user.tenant_id)
     * - Can change role during reassignment
     * 
     * @param User $staff The staff user to assign
     * @param array $data ['tenant_id', 'hostel_id', 'role', 'notes']
     * @return void
     * @throws \Exception If validation fails
     */
    public function assignStaff(User $staff, array $data): void
    {
        // Validate user is MAP staff
        if (!$staff->isMapStaff()) {
            throw new \Exception('Only MAP staff can be assigned to hostels. Rector and College Management are college representatives and do not require hostel assignment.');
        }

        // Validate role is MAP staff role
        $newRole = $data['role'];
        if (!\App\Support\Roles::isMapStaffRole($newRole)) {
            throw new \Exception("Role '{$newRole}' is not a MAP staff role. Only MAP staff require hostel assignment.");
        }

        DB::transaction(function () use ($staff, $data) {
            $newTenantId = $data['tenant_id'];
            $newHostelId = $data['hostel_id'];
            $newRole = $data['role'];
            $notes = $data['notes'] ?? null;
            $assignedBy = auth()->id() ?? 1; // Default to system user if not authenticated (seeding context)

            // Validate hostel belongs to tenant
            $hostel = Hostel::where('id', $newHostelId)
                ->where('tenant_id', $newTenantId)
                ->firstOrFail();

            // Get current assignment
            $currentAssignment = DB::table('staff_assignments')
                ->where('user_id', $staff->id)
                ->whereNull('revoked_at')
                ->first();

            // Revoke current assignment if exists
            if ($currentAssignment) {
                $isCrossTenant = $currentAssignment->tenant_id != $newTenantId;
                $revocationReason = $isCrossTenant 
                    ? "Cross-tenant reassignment to {$hostel->name}"
                    : "Reassigned to {$hostel->name}";

                DB::table('staff_assignments')
                    ->where('id', $currentAssignment->id)
                    ->update([
                        'revoked_at' => now(),
                        'revocation_reason' => $revocationReason,
                        'revoked_by' => $assignedBy,
                        'updated_at' => now(),
                    ]);

                Log::info("Revoked staff assignment", [
                    'staff_id' => $staff->id,
                    'old_assignment_id' => $currentAssignment->id,
                    'reason' => $revocationReason,
                ]);
            }

            // Update user's tenant_id if cross-tenant reassignment
            if ($staff->tenant_id !== $newTenantId) {
                $staff->update(['tenant_id' => $newTenantId]);
                
                Log::info("Staff moved to new tenant", [
                    'staff_id' => $staff->id,
                    'old_tenant_id' => $staff->tenant_id,
                    'new_tenant_id' => $newTenantId,
                ]);
            }

            // Update role if changed
            $currentRole = $staff->roles->first()?->name;
            if ($currentRole !== $newRole) {
                // Use Spatie's syncRoles to replace all roles
                $staff->syncRoles([$newRole]);
                event(new UserRoleChanged($staff->id, $assignedBy, now()));
                
                Log::info("Staff role changed", [
                    'staff_id' => $staff->id,
                    'old_role' => $currentRole,
                    'new_role' => $newRole,
                ]);
            }

            // Create new assignment
            DB::table('staff_assignments')->insert([
                'user_id' => $staff->id,
                'tenant_id' => $newTenantId,
                'hostel_id' => $newHostelId,
                'assigned_at' => now(),
                'assigned_by' => $assignedBy,
                'assignment_notes' => $notes,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Fire event for audit logging
            event(new StaffAssignmentChanged($staff->id, $assignedBy, now()));

            // Get old hostel name if this was a reassignment
            $oldHostelName = null;
            if ($currentAssignment) {
                $oldHostel = Hostel::find($currentAssignment->hostel_id);
                $oldHostelName = $oldHostel?->name;
            }

            // Send notification to staff
            $isCrossTenant = $currentAssignment && ($currentAssignment->tenant_id != $newTenantId);
            $staff->notify(new StaffReassignedNotification($hostel, $newRole, $isCrossTenant, $oldHostelName));

            Log::info("Staff assigned successfully", [
                'staff_id' => $staff->id,
                'tenant_id' => $newTenantId,
                'hostel_id' => $newHostelId,
                'role' => $newRole,
                'is_cross_tenant' => $isCrossTenant,
            ]);
        });
    }

    /**
     * Revoke staff assignment (removes staff from hostel)
     * 
     * @param User $staff The staff user
     * @param string $reason Reason for revocation
     * @return void
     */
    public function revokeAssignment(User $staff, string $reason): void
    {
        DB::transaction(function () use ($staff, $reason) {
            $updated = DB::table('staff_assignments')
                ->where('user_id', $staff->id)
                ->whereNull('revoked_at')
                ->update([
                    'revoked_at' => now(),
                    'revocation_reason' => $reason,
                    'revoked_by' => auth()->id() ?? 1,
                    'updated_at' => now(),
                ]);

            if ($updated > 0) {
                event(new StaffAssignmentChanged($staff->id, auth()->id() ?? 1, now()));
                
                Log::info("Staff assignment revoked", [
                    'staff_id' => $staff->id,
                    'reason' => $reason,
                ]);
            }
        });
    }

    /**
     * Get staff's active assignment
     * 
     * @param User $staff
     * @return object|null Assignment record or null if not assigned
     */
    public function getActiveAssignment(User $staff): ?object
    {
        return DB::table('staff_assignments')
            ->where('user_id', $staff->id)
            ->whereNull('revoked_at')
            ->first();
    }

    /**
     * Get assignment history for staff (all assignments including revoked)
     * 
     * @param User $staff
     * @return \Illuminate\Support\Collection
     */
    public function getAssignmentHistory(User $staff): \Illuminate\Support\Collection
    {
        return DB::table('staff_assignments')
            ->where('user_id', $staff->id)
            ->orderBy('assigned_at', 'desc')
            ->get();
    }

    /**
     * Check if staff has active assignment
     * 
     * @param User $staff
     * @return bool
     */
    public function hasActiveAssignment(User $staff): bool
    {
        return DB::table('staff_assignments')
            ->where('user_id', $staff->id)
            ->whereNull('revoked_at')
            ->exists();
    }

    /**
     * Get all staff assigned to a specific hostel
     * 
     * @param int $hostelId
     * @return \Illuminate\Support\Collection
     */
    public function getStaffByHostel(int $hostelId): \Illuminate\Support\Collection
    {
        return DB::table('staff_assignments')
            ->where('hostel_id', $hostelId)
            ->whereNull('revoked_at')
            ->get();
    }

    /**
     * Change staff role without changing hostel assignment
     * 
     * @param User $staff
     * @param string $newRole
     * @return void
     */
    public function changeRole(User $staff, string $newRole): void
    {
        DB::transaction(function () use ($staff, $newRole) {
            $currentRole = $staff->roles->first()?->name;
            
            if ($currentRole !== $newRole) {
                $staff->syncRoles([$newRole]);
                event(new UserRoleChanged($staff->id, auth()->id() ?? 1, now()));
                
                Log::info("Staff role changed (no reassignment)", [
                    'staff_id' => $staff->id,
                    'old_role' => $currentRole,
                    'new_role' => $newRole,
                ]);
            }
        });
    }
}

