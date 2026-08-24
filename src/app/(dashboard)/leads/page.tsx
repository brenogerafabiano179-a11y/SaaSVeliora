import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/session";
import { LeadsView } from "@/components/leads/leads-view";
import type { Lead, Profile } from "@/types/database";

export default async function LeadsPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const { data: leads } = await supabase
    .from("leads")
    .select("*, owner:profiles!leads_owner_id_fkey(id, full_name, email)")
    .order("created_at", { ascending: false });

  let teamProfiles: Profile[] = [];
  if (profile.role === "admin") {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("full_name");
    teamProfiles = data ?? [];
  }

  return (
    <LeadsView
      leads={(leads as Lead[]) ?? []}
      teamProfiles={teamProfiles}
      currentProfile={profile}
    />
  );
}
