import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/session";
import { LeadDetail } from "@/components/leads/lead-detail";
import type { Lead, LeadActivity, Profile } from "@/types/database";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const { data: lead } = await supabase
    .from("leads")
    .select("*, owner:profiles!leads_owner_id_fkey(id, full_name, email)")
    .eq("id", id)
    .single();

  if (!lead) {
    notFound();
  }

  const { data: activities } = await supabase
    .from("lead_activities")
    .select("*, author:profiles!lead_activities_author_id_fkey(id, full_name, email)")
    .eq("lead_id", id)
    .order("created_at", { ascending: false });

  let teamProfiles: Profile[] = [];
  if (profile.role === "admin") {
    const { data } = await supabase.from("profiles").select("*").order("full_name");
    teamProfiles = data ?? [];
  }

  return (
    <LeadDetail
      lead={lead as Lead}
      activities={(activities as LeadActivity[]) ?? []}
      teamProfiles={teamProfiles}
      currentProfile={profile}
    />
  );
}
