import { createSupabaseServer } from "@/lib/supabase/server";
import { querySettings } from "@/services/settings.service";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const settings = await querySettings(user!.id);
  return <SettingsForm initialSettings={settings} />;
}
