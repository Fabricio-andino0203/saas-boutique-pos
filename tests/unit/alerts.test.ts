import { describe, expect, it } from "vitest";

import { platformMessages } from "@/config/messages.platform.es";
import { describeAlert } from "@/modules/platform/alert-text";
import { ALERT_CODES, needsAction, type PlatformAlert } from "@/modules/platform/alerts";
import { nearLimit, USAGE_METRICS } from "@/modules/platform/usage";

describe("nearLimit", () => {
  it("is true from 90 % of a cap and never for an unlimited or zero cap", () => {
    expect(nearLimit(9, 10)).toBe(true);
    expect(nearLimit(10, 10)).toBe(true);
    expect(nearLimit(11, 10)).toBe(true);
    expect(nearLimit(8, 10)).toBe(false);
    expect(nearLimit(500, null)).toBe(false);
    expect(nearLimit(0, 0)).toBe(false);
  });
});

describe("usage whitelist", () => {
  it("lists exactly the seven allowed measures, all counts or dates", () => {
    expect([...USAGE_METRICS]).toEqual([
      "activeUsers",
      "products",
      "sales30d",
      "lastSaleAt",
      "lastLoginAt",
      "databaseMb",
      "schemaVersion",
    ]);
  });
});

describe("alerts", () => {
  it("only fails the check for grave alerts and warnings, not for information", () => {
    const alert = (severity: PlatformAlert["severity"]): PlatformAlert => ({
      code: "near_limit",
      severity,
    });
    expect(needsAction([])).toBe(false);
    expect(needsAction([alert("info")])).toBe(false);
    expect(needsAction([alert("info"), alert("warning")])).toBe(true);
    expect(needsAction([alert("critical")])).toBe(true);
  });

  it("has a message for every code, and none of them leaves a placeholder unfilled", () => {
    for (const code of ALERT_CODES) {
      expect(platformMessages.alerts.messages[code], code).toBeTruthy();
      const { text } = describeAlert({
        code,
        severity: "warning",
        slug: "tienda-a",
        name: "Tienda A",
        detail: "users",
      });
      expect(text, code).not.toMatch(/\{(who|detail)\}/);
    }
  });

  it("names the business and links where it can be handled", () => {
    expect(
      describeAlert({
        code: "near_limit",
        severity: "info",
        slug: "tienda-a",
        name: "Tienda A",
        detail: "users",
      }).text,
    ).toBe("Tienda A usa casi todo el tope de usuarios de su plan.");
    expect(describeAlert({ code: "server_behind", severity: "warning", detail: "2" }).href).toBe(
      "/negocios/revision",
    );
  });
});
