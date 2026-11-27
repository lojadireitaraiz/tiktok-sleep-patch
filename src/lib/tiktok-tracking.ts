import type { TikTokEvent, TikTokProperties } from "@/lib/tiktok-events";

export function tikTokClickId() {
  try { return sessionStorage.getItem("ps-tiktok-ttclid") || ""; } catch { return ""; }
}

export function trackTikTokBrowser(event: TikTokEvent, eventId: string, properties: TikTokProperties) {
  const ttq = (window as unknown as { ttq?: { track?: (event: string, properties: TikTokProperties, options: { event_id: string }) => void } }).ttq;
  ttq?.track?.(event, properties, { event_id: eventId });
}

export function trackPixGenerated(result: { transaction?: string; pix?: string; amount?: number }, properties: TikTokProperties) {
  if (!result.transaction || !result.pix || typeof result.amount !== "number") return;
  trackTikTokBrowser("Purchase", `pix-${result.transaction}`, { ...properties, value: result.amount });
}