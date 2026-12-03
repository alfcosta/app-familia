import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const subscription = await request.json();
  const endpoint = subscription?.endpoint;

  if (!endpoint) {
    return NextResponse.json(
      { error: "Subscription inválida" },
      { status: 400 }
    );
  }

  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      user_id: user.id,
      endpoint,
      subscription_json: subscription,
    },
    { onConflict: "user_id,endpoint" }
  );

  if (error) {
    return NextResponse.json(
      { error: "Erro ao salvar inscrição" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
