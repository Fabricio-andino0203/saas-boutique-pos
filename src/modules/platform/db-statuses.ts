import type { TenantStatus } from "@/generated/control/client";

/** Estados en los que el negocio tiene una base en el servidor (y por tanto se puede leer su uso y su soporte). */
export const STATUSES_WITH_DATABASE: TenantStatus[] = [
  "ACTIVE",
  "SUSPENDED",
  "PENDING_DELETION",
  "MIGRATION_FAILED",
];
