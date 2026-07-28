-- Run this once in the Supabase SQL Editor (Project → SQL Editor → New query)

-- One table holds both sites' content, distinguished by site_key.
-- Row Level Security stays ON, but no policies are added — that's
-- intentional. All access goes through our Next.js API routes using the
-- service_role key, which bypasses RLS entirely. Nothing reaches this
-- table directly from a browser, so no public policy is needed.
create table if not exists content (
  site_key text primary key,
  html text not null default '',
  updated_at timestamptz default now()
);

-- Storage: create a bucket called "uploads" via the dashboard
-- (Storage → New bucket → name it "uploads" → toggle "Public bucket" ON).
-- Public so uploaded images load directly in the article without needing
-- signed URLs. Uploads themselves still require an admin session, enforced
-- by our own /api/admin/upload route — the bucket being public only means
-- anyone with a direct file URL can view that one image, not browse others
-- or upload anything.
