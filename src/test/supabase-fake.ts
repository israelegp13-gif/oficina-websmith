import { vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type FakeResult = {
  data?: unknown;
  error?: { message: string; code?: string } | null;
  count?: number | null;
};

export function fakeQuery(result: FakeResult) {
  const query = {
    select: vi.fn(() => query),
    insert: vi.fn(() => query),
    update: vi.fn(() => query),
    delete: vi.fn(() => query),
    eq: vi.fn(() => query),
    order: vi.fn(() => query),
    maybeSingle: vi.fn(async () => result),
    single: vi.fn(async () => result),
    then: (
      onFulfilled: (value: FakeResult) => unknown,
      onRejected?: (reason: unknown) => unknown,
    ) => Promise.resolve(result).then(onFulfilled, onRejected),
  };
  return query;
}

export type FakeQuery = ReturnType<typeof fakeQuery>;

export function fakeDatabase(queries: Record<string, FakeQuery | FakeQuery[]>) {
  const positions: Record<string, number> = {};
  return {
    from: vi.fn((table: string) => {
      const configured = queries[table];
      if (!configured) throw new Error(`Consulta não configurada para ${table}.`);
      if (!Array.isArray(configured)) return configured;
      const position = positions[table] ?? 0;
      const query = configured[position];
      if (!query) throw new Error(`Consulta adicional não configurada para ${table}.`);
      positions[table] = position + 1;
      return query;
    }),
  };
}

export function asSupabase(client: ReturnType<typeof fakeDatabase>): SupabaseClient<Database> {
  return client as unknown as SupabaseClient<Database>;
}
