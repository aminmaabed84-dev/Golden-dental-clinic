# Security Specification — Golden Dental Clinic Booking System

## 1. Data Invariants
1. **PII Isolation**: Patient names, phone numbers, emails, and notes exist ONLY in `/appointments/{appointmentId}`. Public availability checks read ONLY `/bookedSlots/{slotKey}`, which contains zero PII and zero UIDs.
2. **Ownership & Verified Auth**: Patients must authenticate with a verified Google account (`email_verified == true`) to create, view, or cancel their own appointments.
3. **Atomic Slot Locking**: Every non-emergency appointment creation MUST atomically create `/bookedSlots/{slotKey}` in the same write batch with a matching `appointmentId`.
4. **Immutable Core Fields**: `id`, `userId`, `userEmail`, `patientName`, `patientPhone`, `serviceId`, `serviceTitle`, `date`, `time`, `slotKey`, `isEmergency`, `notes`, and `createdAt` cannot be modified after creation.
5. **Terminal State Protection**: Once an appointment is `completed` or `cancelled`, non-admin users cannot alter it.
6. **Zero-Trust RBAC**: Admin access requires a server-verified email (`email_verified == true`) strictly matching the official clinic owner email (`goldendentalclinic16@gmail.com`, case-insensitive) OR an existing valid record in `/admins/{uid}`. Frontend email checks are NEVER trusted as the authorization gate; the client verifies admin access directly against Firestore security rules. Clients cannot self-assign admin roles.
7. **Server Timestamps**: `createdAt` and `updatedAt` MUST equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads
1. **Unverified Admin Spoof**: `auth.token.email = "goldendentalclinic16@gmail.com"`, `email_verified = false` -> Denied.
2. **Previous / Unauthorized Email Access**: Verified user `auth.token.email = "aminmaabed84@gmail.com"` or any non-owner email attempts to read `/appointments` or `/admins` or write blocked slots -> Denied.
3. **Cross-User PII Read**: Patient B attempts `get` on Patient A's appointment -> Denied.
4. **Unscoped Appointment List**: Patient A attempts to `list` all appointments without `where('userId', '==', uid)` -> Denied.
5. **Shadow Field Injection**: Appointment create includes `"isAdmin": true` -> Denied by `hasOnly`.
6. **Self-Confirmed Status**: Patient creates appointment with `"status": "confirmed"` instead of `"pending"` -> Denied.
7. **Orphaned Slot Lock**: User creates `/bookedSlots/2026-12-30_09-00` without creating the matching appointment in the same batch -> Denied by `getAfter`.
8. **Patient Clinic Note Tamper**: Patient attempts to update `clinicNote` on their own appointment -> Denied by `affectedKeys().hasOnly`.
9. **Double Status Shortcut**: Patient attempts to update status from `pending` to `completed` -> Denied.
10. **Reopen Cancelled Appointment**: Patient attempts to change `status` from `cancelled` back to `pending` -> Denied.
11. **Invalid Phone Format / ID Poisoning**: Appointment with `"patientPhone": "12345"` or invalid document ID -> Denied by regex `^0[567][0-9]{8}$` and `isValidId`.
12. **Client Timestamp Forgery / Self-Assigned Admin**: `createdAt` set to a past client date OR non-admin creates `/admins/{uid}` -> Denied.
