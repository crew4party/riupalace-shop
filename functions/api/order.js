export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const data = await request.json();

    if (data.company) {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (!data.name || !data.email || !data.orderText) {
      return new Response(JSON.stringify({ error: "Pflichtfelder fehlen." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: env.ORDER_FROM || "Bestellung <onboarding@resend.dev>",
        to: [env.ORDER_TO],
        reply_to: data.email,
        subject: data.subject || "Neue Bestellung – riu Palace Fanshirt",
        text: data.orderText
      })
    });

    if (!resendRes.ok) {
      return new Response(JSON.stringify({ error: "Versand fehlgeschlagen." }), {
        status: 502,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch {
    return new Response(JSON.stringify({ error: "Ungültige Anfrage." }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
}
