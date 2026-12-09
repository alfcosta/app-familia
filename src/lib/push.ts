import * as webpush from "web-push";
import { createAdminClient } from "@/lib/supabase/server";

interface PushPayload {
  title: string;
  body: string;
  url?: string;
}

export async function notifyAdmins(payload: PushPayload) {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:familia@exemplo.com";

  if (!publicKey || !privateKey) {
    return;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);

  const supabase = createAdminClient();
  const { data: admins } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "admin");

  const adminIds = (admins ?? []).map((a) => a.id);
  if (adminIds.length === 0) return;

  const { data: subscriptions } = await supabase
    .from("push_subscriptions")
    .select("id, subscription_json")
    .in("user_id", adminIds);

  if (!subscriptions || subscriptions.length === 0) return;

  await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          sub.subscription_json as webpush.PushSubscription,
          JSON.stringify(payload)
        );
      } catch (err: unknown) {
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? (err as { statusCode: number }).statusCode
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          await supabase.from("push_subscriptions").delete().eq("id", sub.id);
        }
      }
    })
  );
}
