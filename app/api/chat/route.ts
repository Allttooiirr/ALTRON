import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.slice(0, 6000) : "";
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    if (!message.trim()) return NextResponse.json({ error: "Message is required." }, { status: 400 });

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        demo: true,
        reply: "ALTRON CORE is running in local demo mode. Add OPENAI_API_KEY to .env.local to enable full AI conversation. I can still respond to built-in workspace commands such as opening the lab or loading a water molecule."
      });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        { role: "system", content: "You are ALTRON, a precise and capable personal AI operating system. You coordinate research, 3D workspaces, and connected tools. Be transparent about capabilities: never claim to have executed an action unless a tool actually did it. For consequential external actions, request explicit confirmation. Distinguish established science from hypotheses. Keep responses concise and useful." },
        ...history.filter((item: any) => ["user", "assistant"].includes(item?.role) && typeof item?.content === "string").map((item: any) => ({ role: item.role, content: item.content })),
        { role: "user", content: message }
      ]
    });
    return NextResponse.json({ reply: completion.choices[0]?.message?.content || "I could not generate a response." });
  } catch (error) {
    console.error("ALTRON chat error:", error);
    return NextResponse.json({ error: "ALTRON CORE could not complete the request." }, { status: 500 });
  }
}
