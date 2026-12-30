import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
function validUrl(value: string) {
  try { const u = new URL(value); return u.protocol === "https:" || u.hostname === "localhost" || u.hostname === "127.0.0.1"; }
  catch { return false; }
}
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, baseUrl, model, apiKey, systemPrompt } = body ?? {};
    if (!Array.isArray(messages) || !messages.length) return NextResponse.json({ error: "پیام معتبری ارسال نشده است." }, { status: 400 });
    const key = typeof apiKey === "string" && apiKey.trim() ? apiKey.trim() : process.env.AI_API_KEY;
    const base = typeof baseUrl === "string" && baseUrl.trim() ? baseUrl.trim().replace(/\/+$/, "") : (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
    const modelName = typeof model === "string" && model.trim() ? model.trim() : process.env.AI_MODEL;
    if (!key) return NextResponse.json({ error: "کلید API را در تنظیمات وارد کن یا AI_API_KEY را در محیط سرور تنظیم کن." }, { status: 400 });
    if (!validUrl(base)) return NextResponse.json({ error: "آدرس API باید HTTPS باشد (به‌جز localhost برای توسعه)." }, { status: 400 });
    if (!modelName) return NextResponse.json({ error: "شناسه مدل مشخص نشده است." }, { status: 400 });
    const safeMessages = messages.slice(-40).filter((m: any) => (m?.role === "user" || m?.role === "assistant") && typeof m?.content === "string").map((m: any) => ({ role: m.role, content: m.content.slice(0, 20000) }));
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
      body: JSON.stringify({ model: modelName, messages: [{ role: "system", content: typeof systemPrompt === "string" ? systemPrompt.slice(0, 8000) : "You are JARVIS, a helpful AI assistant." }, ...safeMessages], temperature: 0.7 }),
      signal: AbortSignal.timeout(90000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || `ارائه‌دهنده API خطای ${response.status} برگرداند.` }, { status: response.status });
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string") return NextResponse.json({ error: "پاسخ دریافتی از API قالب مورد انتظار را ندارد." }, { status: 502 });
    return NextResponse.json({ content });
  } catch (error) {
    const message = error instanceof Error ? error.message : "خطای داخلی";
    return NextResponse.json({ error: message.includes("fetch") ? "ارتباط با ارائه‌دهنده API برقرار نشد." : "در پردازش درخواست خطایی رخ داد." }, { status: 500 });
  }
}