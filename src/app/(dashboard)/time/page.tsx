import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/session";
import { TeamView } from "@/components/team/team-view";
import type { Profile } from "@/types/database";

export default async function TeamPage() {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    redirect("/leads");
  }

  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").order("created_at");

  return <TeamView members={(data as Profile[]) ?? []} currentProfileId={profile.id} />;
}
