import { localRepository } from "./local";
import { supabaseRepository } from "./supabase";
import { tidbRepository } from "./tidb";
import type { ReportsRepository, StorageMode } from "./types";

/** Set NEXT_PUBLIC_DATA_BACKEND=tidb in .env.local to store reports in TiDB Cloud. */
const backend = (process.env.NEXT_PUBLIC_DATA_BACKEND ?? "").trim().toLowerCase();

export const isTiDBConfigured = backend === "tidb";

export const isSupabaseConfigured =
  !isTiDBConfigured &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const storageMode: StorageMode = isTiDBConfigured
  ? "tidb"
  : isSupabaseConfigured
    ? "supabase"
    : "local";

export const reportsRepository: ReportsRepository = isTiDBConfigured
  ? tidbRepository
  : isSupabaseConfigured
    ? supabaseRepository
    : localRepository;

export type { ReportsRepository, StorageMode } from "./types";
