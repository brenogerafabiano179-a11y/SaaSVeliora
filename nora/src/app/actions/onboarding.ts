"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function completeOnboarding(_prevState: unknown, formData: FormData) {
  const displayName = String(formData.get("display_name") ?? "").trim();
  const goals = formData.getAll("goals").map(String);
  const tracksFinance = formData.get("tracks_finance") === "yes";
  const timezone = String(formData.get("timezone") ?? "America/Sao_Paulo");

  if (!displayName) {
    return { error: "Me diz como posso te chamar." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      onboarding_goals: goals,
      tracks_finance: tracksFinance,
      timezone,
      onboarded_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return { error: "Não consegui salvar. Tente de novo." };
  }

  redirect("/hoje");
}
