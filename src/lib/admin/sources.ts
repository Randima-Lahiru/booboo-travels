"use client";

import { PAGE_DEFAULTS, mergePage, type PageKey } from "@/lib/pages";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { stableJson } from "./fields";

type Row = Record<string, unknown>;

/** Where an editor section reads and writes. `save` returns what the database now holds. */
export interface Source {
  load(): Promise<Row>;
  save(values: Row, keys: string[]): Promise<Row>;
}

function db() {
  const supabase = getBrowserSupabase();
  if (!supabase) throw new Error("Supabase is not connected.");
  return supabase;
}

function pick(row: Row, keys: string[]): Row {
  return Object.fromEntries(keys.filter((k) => k in row).map((k) => [k, row[k]]));
}

/** A single-row table with id = 1 (site_settings, homepage, admin_settings). */
export function singletonSource(table: string): Source {
  return {
    async load() {
      const { data, error } = await db().from(table).select("*").eq("id", 1).single();
      if (error) throw new Error(`Could not load ${table}: ${error.message}`);
      return data as Row;
    },
    async save(values, keys) {
      const { data, error } = await db().from(table).update(pick(values, keys)).eq("id", 1).select("*");
      if (error) throw new Error(error.message);
      if (!data || data.length !== 1) throw new Error("Nothing was saved. Is this account still on the admin list?");
      return data[0] as Row;
    },
  };
}

/**
 * One page's copy in page_content. Only fields that differ from the defaults
 * are stored, so "reset" brings back the default text.
 */
export function pageSource(key: PageKey): Source {
  const defaults = PAGE_DEFAULTS[key] as Row;
  return {
    async load() {
      const { data, error } = await db().from("page_content").select("content").eq("key", key).maybeSingle();
      if (error) throw new Error(`Could not load page text: ${error.message}. Has the latest database migration been applied (npm run db:push)?`);
      return mergePage(key, data?.content) as Row;
    },
    async save(values) {
      const content = Object.fromEntries(Object.entries(values).filter(([k, v]) => k in defaults && stableJson(v) !== stableJson(defaults[k])));
      const { data, error } = await db().from("page_content").upsert({ key, content }, { onConflict: "key" }).select("content").single();
      if (error) throw new Error(error.message);
      return mergePage(key, data?.content) as Row;
    },
  };
}
