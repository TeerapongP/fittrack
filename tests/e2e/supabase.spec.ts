
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const localSupabase = "http://127.0.0.1:54321";
const options = { auth: { autoRefreshToken: false, persistSession: false } };

function localCredentials() {
  const url = process.env.FITTRACK_E2E_SUPABASE_URL ?? localSupabase;
  const anon = process.env.FITTRACK_E2E_SUPABASE_ANON_KEY;
  const admin = process.env.FITTRACK_E2E_SUPABASE_SERVICE_ROLE_KEY;
  if (url !== localSupabase || !anon || !admin || anon === admin) {
    throw new Error("Use the disposable Supabase stack at http://127.0.0.1:54321 and set distinct FITTRACK_E2E_SUPABASE_ANON_KEY and FITTRACK_E2E_SUPABASE_SERVICE_ROLE_KEY.");
  }
  return { url, anon, admin };
}

test("local Supabase RLS isolates owner records and rejects unauthorized writes", async () => {
  const { url, anon, admin } = localCredentials();
  const administrator = createClient(url, admin, options);
  const anonymous = createClient(url, anon, options);
  const createdIds: string[] = [];

  async function account() {
    const email = `fittrack-e2e-${randomUUID()}@example.com`;
    const password = `Qa!${randomUUID()}`;
    const created = await administrator.auth.admin.createUser({ email, password, email_confirm: true });
    if (created.error || !created.data.user) throw new Error("Could not create a disposable Supabase test user.");
    const userId = created.data.user.id;
    createdIds.push(userId);
    const client = createClient(url, anon, options);
    const login = await client.auth.signInWithPassword({ email, password });
    if (login.error || !login.data.session) throw new Error("Could not sign in to local Supabase as the test user.");
    return { userId, client };
  }

  try {
    const owner = await account();
    const other = await account();
    const measurement = { user_id: owner.userId, measured_at: "2026-12-05T05:00:00Z", weight_kg: 83.2 };
    const inserted = await owner.client.from("weight_logs").insert(measurement).select("id").single();
    expect(inserted.error?.code ?? null).toBeNull();
    const id = inserted.data?.id;
    if (typeof id !== "string") throw new Error("Local Supabase did not return a record ID.");

    const deniedRead = await other.client.from("weight_logs").select("id").eq("id", id);
    expect(deniedRead.error?.code ?? null).toBeNull();
    expect(deniedRead.data).toEqual([]);

    const deniedUpdate = await other.client.from("weight_logs").update({ weight_kg: 70 }).eq("id", id).select("id");
    expect(deniedUpdate.error?.code ?? null).toBeNull();
    expect(deniedUpdate.data).toEqual([]);

    const deniedDelete = await other.client.from("weight_logs").delete().eq("id", id).select("id");
    expect(deniedDelete.error?.code ?? null).toBeNull();
    expect(deniedDelete.data).toEqual([]);

    const deniedInsert = await other.client.from("weight_logs").insert(measurement);
    expect(deniedInsert.error?.code).toBe("42501");
    const anonymousRead = await anonymous.from("weight_logs").select("id").eq("id", id);
    expect(anonymousRead.data ?? []).toEqual([]);
    const anonymousInsert = await anonymous.from("weight_logs").insert(measurement);
    expect(anonymousInsert.error?.code).toBe("42501");

    const stillThere = await owner.client.from("weight_logs").select("weight_kg").eq("id", id).single();
    expect(stillThere.error?.code ?? null).toBeNull();
    expect(Number(stillThere.data?.weight_kg)).toBe(83.2);
  } finally {
    const cleanup = await Promise.all(createdIds.map((id) => administrator.auth.admin.deleteUser(id)));
    expect(cleanup.map((result) => result.error?.code ?? null)).toEqual(createdIds.map(() => null));
  }
});
