"use server";

import { platformMessages } from "@/config/messages.platform.es";
import { controlDb } from "@/lib/tenancy/control-db";
import { runAsAdmin } from "@/modules/platform/action-support";
import { recordPlatformAudit } from "@/modules/platform/audit";
import type { PlatformFormState } from "@/modules/platform/schemas";
import { collectUsage } from "@/modules/platform/usage";

/**
 * Acción del panel para volver a leer el uso de un negocio. Pide de nuevo la contraseña de quien la hace y queda en la
 * auditoría.
 */

const copy = platformMessages;

export async function refreshUsageAction(
  _previous: PlatformFormState,
  formData: FormData,
): Promise<PlatformFormState> {
  return runAsAdmin(formData, async (context) => {
    const slug = String(formData.get("slug") ?? "");
    const report = await collectUsage({ only: [slug] });
    const failure = report.failed[0];
    if (failure) {
      return { error: failure.error };
    }
    await recordPlatformAudit(controlDb, {
      action: "USAGE_REFRESHED",
      actor: context.actor,
      details: { slug },
      ip: context.ip,
    });
    return { success: copy.usage.refreshed };
  });
}
