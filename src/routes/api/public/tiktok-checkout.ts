import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { buildTikTokPayload, sendTikTokEvent, tikTokRequestUser } from "@/lib/tiktok-events";
// @ts-expect-error plain browser module without type declarations
import { buildOrder, normalizeCoupon } from "../../../../public/cart/cart-core.js";

const Body = z.object({
  eventId: z.string().uuid(),
  items: z.array(z.object({ id: z.enum(["kit-1", "kit-2", "kit-3", "bump-1"]), qty: z.number().int().min(1).max(20) })).max(10),
  coupon: z.string().max(40).nullish(),
  cep: z.string().max(10),
  ttclid: z.string().max(200),
});

export const Route = createFileRoute("/api/public/tiktok-checkout")({
  server: { handlers: { POST: async ({ request }) => {
    const origin = new URL(request.url).origin;
    // This public guest-checkout endpoint only accepts same-site browser calls,
    // fixes the event type, and recomputes values; it cannot submit Purchases.
    if (request.headers.get("origin") !== origin) return new Response(null, { status: 403 });
    const parsed = Body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return new Response(null, { status: 400 });
    const { items, coupon, cep, ttclid, eventId } = parsed.data;
    const order = buildOrder(items, { coupon: normalizeCoupon(coupon), cep }, origin);
    const properties = {
      currency: "BRL" as const, value: order.totals.total / 100,
      contents: (order.products as { code: string; name: string; unit_price: number; quantity: number }[]).map((p) => ({ content_id: p.code, content_name: p.name, price: p.unit_price / 100, quantity: p.quantity })),
    };
    const delivered = await sendTikTokEvent(process.env["TIKTOK_ACCESS_TOKEN"], buildTikTokPayload("InitiateCheckout", eventId, properties, `${origin}/checkout`, tikTokRequestUser(request, ttclid)));
    return Response.json({ delivered }, { headers: { "cache-control": "no-store" } });
  } } },
});