# Security Specification & Payload-First TDD

## 1. Data Invariants
1. All catalog, CMS (`siteConfig`), `collections`, `inventory`, `discounts`, `lookbook`, `media`, service, and portfolio writes require a verified administrator (`request.auth.token.email_verified == true` and either the bootstrapped owner email or a verified `/admins/{uid}` record).
2. Unauthenticated and non-admin users cannot read `/siteConfig/draft`, `/media`, `/bookings`, `/orders`, or list `/discounts`.
3. Customer orders (`/orders/{orderId}`) contain PII (`customerName`, `phone`, `email`, `address`). Public visitors may create an order only with `status == 'pending'`, `paymentStatus == 'unpaid'`, `stockDeducted == false`, matching total math (`totalNpr == subtotalNpr - discountNpr`), bounded items, and server `request.time` timestamps; only admins may read, list, update, or delete orders.
4. Customer makeup booking enquiries (`/bookings/{bookingId}`) remain public create-only with `status == 'pending'` and admin-only read/update/delete.
5. Promotional codes (`/discounts/{codeId}`) allow exact-ID public `get` for checkout validation while restricting `list` and all writes to admins.
6. Every document ID path parameter is hardened with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
7. Every write rule validates full schema keys via `hasAll` + `hasOnly`, enforces `.size()` bounds on strings/arrays, rejects forged timestamps, and protects `createdAt` immutability.
8. Backend media APIs (`POST /api/upload`, `GET /api/media`, `DELETE /api/media/:filename`) verify Firebase ID tokens via `firebase-admin` `verifyIdToken` + `email_verified` + `ALLOWED_ADMIN_EMAILS`, validate image magic bytes (JPG/PNG/WebP), and guard against path traversal.

## 2. Dirty Dozen Attack Payloads
1. Unauthenticated `products` / `siteConfig` create -> `PERMISSION_DENIED`
2. Non-admin `siteConfig/draft` read or write -> `PERMISSION_DENIED`
3. Unverified email admin (`email_verified: false`) delete -> `PERMISSION_DENIED`
4. Shadow field injection on `products` / `orders` create -> `PERMISSION_DENIED`
5. Invalid document ID (`../hack`) -> `PERMISSION_DENIED`
6. Manipulated order total (`totalNpr != subtotalNpr - discountNpr`) -> `PERMISSION_DENIED`
7. Forged `createdAt` / `updatedAt` timestamp -> `PERMISSION_DENIED`
8. Unauthenticated `orders` or `bookings` list (PII scraping) -> `PERMISSION_DENIED`
9. Public `orders` create with `status: 'confirmed'` or `paymentStatus: 'paid'` -> `PERMISSION_DENIED`
10. Public `discounts` list enumeration -> `PERMISSION_DENIED`
11. Self-escalation writing to `/admins/{uid}` -> `PERMISSION_DENIED`
12. Unauthorized `DELETE /api/media/:filename` or path traversal filename -> `401` / `400`
