-- Rollback for discovery-schema.sql. Removes only discovery objects; org_businesses and keywords keep any owner-approved values (those are customer decisions).
DROP FUNCTION IF EXISTS public.p7_review_finding(uuid,text,text,boolean,text);
DROP FUNCTION IF EXISTS public.p7_finish_discovery(uuid,text,text,jsonb,jsonb,integer,integer,jsonb);
DROP FUNCTION IF EXISTS public.p7_start_discovery(uuid,uuid,text);
DROP FUNCTION IF EXISTS public.p7_require_operator(uuid,uuid);
DROP TABLE IF EXISTS public.org_business_finding_reviews;
DROP TABLE IF EXISTS public.org_business_brain_findings;
DROP TABLE IF EXISTS public.org_business_discovery_runs;
DROP FUNCTION IF EXISTS public.p7_reviews_append_only();
DROP FUNCTION IF EXISTS public.p7_findings_no_delete();
