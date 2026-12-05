/* قارن تشخيصك configuration.
 *
 * By default the app runs with ZERO config: prices come from data.js and
 * price reports + leads are stored in the browser's localStorage, so the
 * live demo works fully out of the box.
 *
 * To enable the shared Supabase backend (optional):
 *  1. Run schema.sql in the Supabase SQL editor of project
 *     lexffvkbiixkyqtlrznc (creates price_reports + tashkheesak_leads
 *     with Row Level Security).
 *  2. Paste your project ANON key below (the URL is already filled in).
 *  3. Change adminPin to something only you know.
 *
 * NEVER put a service_role key here — the anon key is safe to ship in a
 * public repo because Row Level Security (schema.sql) only allows the
 * operations the app needs.
 */
window.TASHKHEESAK_CONFIG = {
  supabaseUrl: "https://lexffvkbiixkyqtlrznc.supabase.co",
  supabaseAnonKey: "",
  adminPin: "tashkheesak2026"
};
