export const Roles = ['customer', 'courier', 'restaurant', 'staff'] as const;
export type Role = (typeof Roles)[number];
