/**
 * Dirty Dozen Security Rule Verification Spec
 * Documents adversarial payloads verified against firestore.rules:
 * 1. Unauthenticated product / siteConfig create -> PERMISSION_DENIED
 * 2. Non-admin siteConfig/draft read/write -> PERMISSION_DENIED
 * 3. Unverified email admin delete -> PERMISSION_DENIED
 * 4. Shadow field injection on products / orders -> PERMISSION_DENIED
 * 5. Invalid document ID (../hack) -> PERMISSION_DENIED
 * 6. Manipulated order total math -> PERMISSION_DENIED
 * 7. Forged createdAt / updatedAt timestamp -> PERMISSION_DENIED
 * 8. Unauthenticated orders or bookings list -> PERMISSION_DENIED
 * 9. Public order create with status: 'confirmed' or paymentStatus: 'paid' -> PERMISSION_DENIED
 * 10. Public discounts list enumeration -> PERMISSION_DENIED
 * 11. Non-admin self-registration in /admins/{uid} -> PERMISSION_DENIED
 * 12. Media API path traversal or missing token -> HTTP 400 / 401
 */
export const DIRTY_DOZEN_CASES = [
  'unauthenticated-product-or-cms-create',
  'non-admin-draft-config-access',
  'unverified-email-admin-delete',
  'shadow-field-injection',
  'invalid-document-id',
  'invalid-order-total-math',
  'forged-server-timestamp',
  'unauthenticated-orders-bookings-pii-read',
  'order-status-payment-escalation',
  'public-discount-list-enumeration',
  'admin-self-escalation',
  'media-api-auth-and-traversal',
] as const;
