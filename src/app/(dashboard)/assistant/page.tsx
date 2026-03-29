import { createSupabaseServer } from "@/lib/supabase/server";
import { queryDeals } from "@/services/deals.service";
import { AssistantChat } from "./assistant-chat";

export default async function AssistantPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const userDeals = await queryDeals(user!.id);

  const totalDeals = userDeals.length;
  const hotDeals   = userDeals.filter((d) => d.status === "hot").length;
  const totalValue = userDeals.reduce((s, d) => s + d.askingPrice, 0);
  const cities     = [...new Set(userDeals.map((d) => d.city))].slice(0, 3);
  const withScore  = userDeals.filter((d) => d.aiScore !== null);
  const avgScore   = withScore.length > 0
    ? Math.round(withScore.reduce((s, d) => s + (d.aiScore ?? 0), 0) / withScore.length)
    : null;

  return (
    <AssistantChat stats={{ totalDeals, hotDeals, totalValue, cities, avgScore }} />
  );
}
