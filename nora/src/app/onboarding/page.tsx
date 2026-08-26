import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, onboarded_at")
    .eq("id", user.id)
    .single();

  if (profile?.onboarded_at) {
    redirect("/hoje");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <OnboardingFlow defaultName={profile?.display_name ?? ""} />
    </div>
  );
}
