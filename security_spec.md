# Touchline Security Specification & Red Team Audit

## 1. Data Invariants
1. A `slotLock` document cannot exist without its parent `booking` document (`existsAfter`) and must match the exact deterministic key `${pitchId}__${date}__${hour}`.
2. A `booking` document cannot exist without at least its primary `slotLock` document (`existsAfter`) and must belong to `request.auth.uid` with a verified email.
3. All `bookings` documents contain user PII (`userName`, `userEmail`) and are strictly readable (`get`, `list`) only when `resource.data.userId == request.auth.uid`.
4. `slotLocks` contain zero PII and allow public `get`/`list` queries scoped by date so players can inspect open kick-off hours before signing in.
5. Once a `booking` reaches terminal status `'cancelled'`, no subsequent updates are permitted; only the owning user may transition a non-cancelled booking to `'cancelled'` and delete its `slotLocks`.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Booking Create**: Create `/bookings/b1` with `request.auth == null`.
2. **Unverified Email Create**: Create `/bookings/b1` with `email_verified == false`.
3. **Identity Spoofing**: Create `/bookings/b1` where `userId != request.auth.uid`.
4. **Shadow Field Injection**: Create `/bookings/b1` with an extra key `isAdmin: true`.
5. **Orphaned SlotLock**: Create `/slotLocks/skyline-cage-5v5__2026-12-10__19` without creating the referenced `/bookings/{bookingId}` in the same batch.
6. **Spoofed Lock ID**: Create `/slotLocks/wrong-id` whose `pitchId`, `date`, and `hour` do not match the document ID.
7. **Unknown Pitch ID**: Create `/bookings/b1` with `pitchId: "basketball-court-1"`.
8. **PII Cross-User Read**: Call `get` or `list` on `/bookings` belonging to another `userId`.
9. **Client Timestamp Forgery**: Create `/bookings/b1` with `createdAt` different from `request.time`.
10. **Terminal State Resurrection**: Update `/bookings/b1` from `paymentStatus: 'cancelled'` back to `'paid'`.
11. **Price Tampering on Update**: Update `/bookings/b1` modifying `totalAmount` or `amountPaid` alongside `paymentStatus`.
12. **Oversized ID Poisoning**: Write to `/bookings/` with a 200-character document ID or invalid symbols.
