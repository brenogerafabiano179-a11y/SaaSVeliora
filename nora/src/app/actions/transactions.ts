"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logTransaction } from "@/lib/nora/actions";
import type { TransactionType } from "@/types/database";

export async function createTransactionAction(_prevState: unknown, formData: FormData) {
  const type = String(formData.get("type") ?? "expense") as TransactionType;
  const amount = Number(formData.get("amount"));
  const category = String(formData.get("category") ?? "outros").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!amount || amount <= 0) {
    return { error: "Informe um valor válido." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada." };

  try {
    await logTransaction(supabase, user.id, {
      type,
      amount,
      category: category || "outros",
      description: description || null,
      source: "manual",
    });
  } catch {
    return { error: "Não consegui registrar." };
  }

  revalidatePath("/financeiro");
  revalidatePath("/hoje");
  return { error: null };
}
