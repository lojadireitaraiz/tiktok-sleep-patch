import { afterEach, describe, expect, it, vi } from "vitest";
import { buildTikTokPayload, sendTikTokEvent } from "@/lib/tiktok-events";
import { trackPixGenerated, trackTikTokBrowser } from "@/lib/tiktok-tracking";

const properties = { currency: "BRL" as const, value: 82.45, contents: [{ content_id: "kit-1", content_name: "PatchSleep", price: 97, quantity: 1 }] };
afterEach(() => { vi.unstubAllGlobals(); });

describe("TikTok checkout events", () => {
  it("sends InitiateCheckout with the same browser/server event id", () => {
    const track = vi.fn();
    vi.stubGlobal("window", { ttq: { track } });
    trackTikTokBrowser("InitiateCheckout", "entry-1", properties);
    const payload = buildTikTokPayload("InitiateCheckout", "entry-1", properties, "https://store.example/checkout", {}, 100000);
    expect(track).toHaveBeenCalledWith("InitiateCheckout", properties, { event_id: "entry-1" });
    expect(payload.data[0]?.event).toBe("InitiateCheckout");
    expect(payload.data[0]?.event_id).toBe("entry-1");
    expect(payload.data[0]?.event_time).toBe(100);
  });
  it("sends Purchase as soon as a Pix is generated, using the transaction for deduplication", () => {
    const track = vi.fn();
    vi.stubGlobal("window", { ttq: { track } });
    trackPixGenerated({ transaction: "tx-1", pix: "pix-code", amount: 82.45 }, properties);
    expect(track).toHaveBeenCalledWith("Purchase", properties, { event_id: "pix-tx-1" });
    const payload = buildTikTokPayload("Purchase", "pix-tx-1", properties, "https://store.example/checkout", {});
    expect(payload.data[0]?.event).toBe("Purchase");
    expect(payload.data[0]?.properties.value).toBe(82.45);
  });
  it("does not send Purchase when Pix generation fails", () => {
    const track = vi.fn();
    vi.stubGlobal("window", { ttq: { track } });
    trackPixGenerated({ transaction: "tx-no-pix", amount: 82.45 }, properties);
    expect(track).not.toHaveBeenCalled();
  });
  it("never interrupts checkout when TikTok is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Unavailable")));
    expect(await sendTikTokEvent("test-only", buildTikTokPayload("Purchase", "pix-tx-1", properties, "https://store.example/checkout", {}))).toBe(false);
  });
  it("checks TikTok's response code even on HTTP success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ code: 40002 }), { status: 200 })));
    expect(await sendTikTokEvent("test-only", buildTikTokPayload("Purchase", "pix-tx-1", properties, "https://store.example/checkout", {}))).toBe(false);
  });
});