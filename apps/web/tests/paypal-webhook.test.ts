import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ lookup: vi.fn(), calls: [] as any[], dbError: null as unknown }));
vi.mock("@/lib/paypal-billing", () => ({ lookupSubscription: h.lookup }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => ({
      update: (v: any) => ({
        eq: async (c: string, x: string) => (h.calls.push({ v, f: `${c}=${x}` }), { error: h.dbError }),
        or: async (f: string) => (h.calls.push({ v, f }), { error: h.dbError }),
      }),
    }),
  }),
}));
import { POST } from "@/app/api/paypal/webhook/route";

const ID = "I-ABCDEF123456";
const SID = "11111111-2222-3333-4444-555555555555";
const next = new Date(Date.now() + 20 * 864e5).toISOString();
const send = async (b: unknown) => (await POST(new Request("http://x/", { method: "POST", body: JSON.stringify(b) }))).status;
const ev = (event_type: string, resource: any) => ({ event_type, resource });

beforeEach(() => { h.lookup.mockReset(); h.calls.length = 0; h.dbError = null; });

describe("PayPal webhook", () => {
  it("PayPal に無い契約の偽の知らせでは何も変えない", async () => {
    h.lookup.mockResolvedValue(null);
    expect(await send(ev("BILLING.SUBSCRIPTION.ACTIVATED", { id: ID, custom_id: SID }))).toBe(200);
    expect(h.calls).toEqual([]);
  });
  it("おかしな番号は PayPal に聞かずに捨てる", async () => {
    for (const id of ["x", "I-A,status.eq.active", "../../x", undefined, 5]) await send(ev("BILLING.SUBSCRIPTION.ACTIVATED", { id }));
    expect(h.lookup).not.toHaveBeenCalled();
    expect(h.calls).toEqual([]);
  });
  it("会員は、届いた中身でなく PayPal の答えで決める", async () => {
    h.lookup.mockResolvedValue({ id: ID, status: "ACTIVE", custom_id: `${SID}:standard`, billing_info: { next_billing_time: next } });
    await send(ev("BILLING.SUBSCRIPTION.ACTIVATED", { id: ID, custom_id: "99999999-2222-3333-4444-555555555555" }));
    expect(h.calls).toHaveLength(1);
    expect(h.calls[0].f).toBe(`session_id.eq.${SID},paypal_subscription_id.eq.${ID}`);
    expect(h.calls[0].v).toMatchObject({ status: "active", current_period_end: next });
  });
  it("custom_id が UUID でなければ条件に入れない", async () => {
    h.lookup.mockResolvedValue({ id: ID, status: "ACTIVE", custom_id: "a,status.eq.trial" });
    await send(ev("BILLING.SUBSCRIPTION.ACTIVATED", { id: ID }));
    expect(h.calls[0].f).toBe(`paypal_subscription_id=${ID}`);
  });
  it("解約済みの契約では、支払いの知らせで有効に戻さない", async () => {
    h.lookup.mockResolvedValue({ id: ID, status: "CANCELLED" });
    await send(ev("PAYMENT.SALE.COMPLETED", { billing_agreement_id: ID }));
    expect(h.calls).toEqual([]);
  });
  it("同じ支払いの知らせを何度送っても期限は延びない", async () => {
    h.lookup.mockResolvedValue({ id: ID, status: "ACTIVE", billing_info: { next_billing_time: next } });
    for (let i = 0; i < 3; i++) await send(ev("PAYMENT.SALE.COMPLETED", { billing_agreement_id: ID }));
    expect(h.calls.map((c) => c.v.current_period_end)).toEqual([next, next, next]);
  });
  it("有効な契約は、偽の解約の知らせで止まらない・本物の解約は止まる", async () => {
    h.lookup.mockResolvedValue({ id: ID, status: "ACTIVE" });
    await send(ev("BILLING.SUBSCRIPTION.CANCELLED", { id: ID }));
    expect(h.calls).toEqual([]);
    h.lookup.mockResolvedValue({ id: ID, status: "CANCELLED" });
    await send(ev("BILLING.SUBSCRIPTION.CANCELLED", { id: ID }));
    expect(h.calls[0].v).toEqual({ status: "cancelled" });
  });
  it("PayPal に聞けない時と DB の失敗は 500 (PayPal がもう一度送る)", async () => {
    h.lookup.mockRejectedValue(new Error("down"));
    expect(await send(ev("PAYMENT.SALE.COMPLETED", { billing_agreement_id: ID }))).toBe(500);
    h.lookup.mockResolvedValue({ id: ID, status: "ACTIVE" });
    h.dbError = { message: "x" };
    expect(await send(ev("PAYMENT.SALE.COMPLETED", { billing_agreement_id: ID }))).toBe(500);
  });
  it("定期課金でない支払いは無視", async () => {
    expect(await send(ev("PAYMENT.SALE.COMPLETED", { id: "X" }))).toBe(200);
    expect(h.lookup).not.toHaveBeenCalled();
  });
});
