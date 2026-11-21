import { z } from "zod";

export const organizationRoles = ["owner", "admin", "manager", "member", "viewer"] as const;
export const tenantInput = z.object({ organizationId: z.string().uuid(), businessId: z.string().uuid().nullable() });
export type TenantInput = z.infer<typeof tenantInput>;
export type OrganizationRole = typeof organizationRoles[number];
export function canOperate(role: string) { return ["owner", "admin", "manager"].includes(role); }
export function canAdminister(role: string) { return ["owner", "admin"].includes(role); }
export function canReview(role: string) { return role !== "viewer"; }

// Client context is an explicit request hint, never an authorisation decision.
let selection: TenantInput | null = null;
let identity = "";
let role: OrganizationRole = "viewer";
export function setTenant(value: TenantInput | null, userId: string, nextRole: OrganizationRole = "viewer") { selection = value; identity = userId; role = nextRole; }
export function currentTenant(): TenantInput { if (!selection) throw new Error("Select an organisation first."); return { ...selection }; }
export function tenantKey() { return [identity, selection?.organizationId ?? "none", selection?.businessId ?? "none"]; }
export function currentRole() { return role; }
export function clearTenant() { setTenant(null, ""); }