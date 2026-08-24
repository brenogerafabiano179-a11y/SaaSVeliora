"use client";

import { useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { KanbanBoard } from "@/components/leads/kanban-board";
import { LeadTable } from "@/components/leads/lead-table";
import { NewLeadDialog } from "@/components/leads/new-lead-dialog";
import type { Lead, Profile } from "@/types/database";

export function LeadsView({
  leads,
  teamProfiles,
  currentProfile,
}: {
  leads: Lead[];
  teamProfiles: Profile[];
  currentProfile: Profile;
}) {
  const isAdmin = currentProfile.role === "admin";
  const [search, setSearch] = useState("");
  const [ownerFilter, setOwnerFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    return leads.filter((lead) => {
      const matchesOwner = ownerFilter === "all" || lead.owner_id === ownerFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        lead.clinic_name.toLowerCase().includes(q) ||
        (lead.contact_name ?? "").toLowerCase().includes(q) ||
        (lead.city ?? "").toLowerCase().includes(q);
      return matchesOwner && matchesSearch;
    });
  }, [leads, search, ownerFilter]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Leads</h1>
          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? "Todos os leads do time comercial."
              : "Seus leads em prospecção."}
          </p>
        </div>
        <NewLeadDialog teamProfiles={teamProfiles} isAdmin={isAdmin} />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          placeholder="Buscar por clínica, contato ou cidade…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs"
        />
        {isAdmin && (
          <Select value={ownerFilter} onValueChange={setOwnerFilter}>
            <SelectTrigger className="sm:max-w-48">
              <SelectValue placeholder="Vendedor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os vendedores</SelectItem>
              {teamProfiles.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.full_name ?? p.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <Tabs defaultValue="kanban">
        <TabsList>
          <TabsTrigger value="kanban">Kanban</TabsTrigger>
          <TabsTrigger value="lista">Lista</TabsTrigger>
        </TabsList>
        <TabsContent value="kanban" className="mt-4">
          <KanbanBoard leads={filtered} showOwner={isAdmin} />
        </TabsContent>
        <TabsContent value="lista" className="mt-4">
          <LeadTable leads={filtered} showOwner={isAdmin} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
