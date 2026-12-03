-- AI Business Discovery schema. STAGING ONLY. Kept outside drizzle/migrations so it is never applied to production by migration discovery.
-- Approval and rejection history is the client-confirmation record: no marker column is added to org_businesses.
CREATE TABLE public.org_business_discovery_runs(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL,
  business_id uuid NOT NULL,
  requested_by uuid NOT NULL,
  website_url text NOT NULL,
  status text NOT NULL DEFAULT 'running' CHECK(status IN('running','completed','failed')),
  error_code text,
  pages jsonb NOT NULL DEFAULT '[]'::jsonb,
  injection_attempts integer NOT NULL DEFAULT 0,
  dropped_findings integer NOT NULL DEFAULT 0,
  usage jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  FOREIGN KEY(business_id,organization_id) REFERENCES public.org_businesses(id,organization_id)
);
CREATE INDEX org_business_discovery_runs_scope ON public.org_business_discovery_runs(organization_id,business_id,started_at DESC);

CREATE TABLE public.org_business_brain_findings(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id uuid NOT NULL REFERENCES public.org_business_discovery_runs(id),
  organization_id uuid NOT NULL,
  business_id uuid NOT NULL,
  field text NOT NULL CHECK(field IN('sector','country','location','operating_model','products_services','target_customers','competitors','marketing_strategy','voice_notes','channels','monitor_keyword','open_question')),
  proposed_value text NOT NULL,
  current_value text,
  source_url text NOT NULL DEFAULT '',
  page_title text NOT NULL DEFAULT '',
  evidence text NOT NULL DEFAULT '',
  crawled_at timestamptz,
  extracted_at timestamptz NOT NULL DEFAULT now(),
  confidence text NOT NULL CHECK(confidence IN('high','medium','low')),
  evidence_status text NOT NULL CHECK(evidence_status IN('website_verified','ai_inferred','unknown')),
  conflict boolean NOT NULL DEFAULT false,
  is_change_to_confirmed boolean NOT NULL DEFAULT false,
  review_status text NOT NULL DEFAULT 'proposed' CHECK(review_status IN('proposed','accepted','edited','rejected','superseded')),
  final_value text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  FOREIGN KEY(business_id,organization_id) REFERENCES public.org_businesses(id,organization_id),
  CHECK((review_status IN('accepted','edited','rejected')) = (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL))
);
CREATE INDEX org_business_brain_findings_scope ON public.org_business_brain_findings(organization_id,business_id,extracted_at DESC);
CREATE INDEX org_business_brain_findings_run ON public.org_business_brain_findings(run_id);

CREATE TABLE public.org_business_finding_reviews(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  finding_id uuid NOT NULL REFERENCES public.org_business_brain_findings(id),
  organization_id uuid NOT NULL,
  business_id uuid NOT NULL,
  action text NOT NULL CHECK(action IN('accepted','edited','rejected')),
  field text NOT NULL,
  previous_value text,
  final_value text,
  actor uuid NOT NULL,
  acted_at timestamptz NOT NULL DEFAULT now(),
  note text
);
CREATE INDEX org_business_finding_reviews_scope ON public.org_business_finding_reviews(organization_id,business_id,acted_at DESC);
CREATE INDEX org_business_finding_reviews_finding ON public.org_business_finding_reviews(finding_id);

GRANT SELECT ON public.org_business_discovery_runs,public.org_business_brain_findings,public.org_business_finding_reviews TO authenticated;
GRANT ALL ON public.org_business_discovery_runs,public.org_business_brain_findings,public.org_business_finding_reviews TO service_role;
ALTER TABLE public.org_business_discovery_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_business_brain_findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_business_finding_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read discovery runs" ON public.org_business_discovery_runs FOR SELECT TO authenticated USING ((select public.p2_role(organization_id)) IS NOT NULL);
CREATE POLICY "Members read findings" ON public.org_business_brain_findings FOR SELECT TO authenticated USING ((select public.p2_role(organization_id)) IS NOT NULL);
CREATE POLICY "Members read review history" ON public.org_business_finding_reviews FOR SELECT TO authenticated USING ((select public.p2_role(organization_id)) IS NOT NULL);

CREATE FUNCTION public.p7_reviews_append_only() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RAISE EXCEPTION 'review history is append-only'; END$$;
CREATE TRIGGER p7_reviews_append_only BEFORE UPDATE OR DELETE ON public.org_business_finding_reviews FOR EACH ROW EXECUTE FUNCTION public.p7_reviews_append_only();
CREATE FUNCTION public.p7_findings_no_delete() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RAISE EXCEPTION 'findings are retained as source history'; END$$;
CREATE TRIGGER p7_findings_no_delete BEFORE DELETE ON public.org_business_brain_findings FOR EACH ROW EXECUTE FUNCTION public.p7_findings_no_delete();

CREATE FUNCTION public.p7_require_operator(p_org uuid,p_business uuid) RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF coalesce(public.p2_role(p_org),'') NOT IN('owner','admin','manager') THEN RAISE EXCEPTION 'not permitted' USING ERRCODE='42501'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.org_businesses WHERE id=p_business AND organization_id=p_org AND archived_at IS NULL) THEN RAISE EXCEPTION 'business not in organisation' USING ERRCODE='42501'; END IF;
END$$;

CREATE FUNCTION public.p7_start_discovery(p_org uuid,p_business uuid,p_url text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v uuid;
BEGIN
  PERFORM public.p7_require_operator(p_org,p_business);
  IF EXISTS(SELECT 1 FROM public.org_business_discovery_runs WHERE business_id=p_business AND status='running' AND started_at>now()-interval '15 minutes') THEN RAISE EXCEPTION 'discovery already running' USING ERRCODE='55P03'; END IF;
  INSERT INTO public.org_business_discovery_runs(organization_id,business_id,requested_by,website_url) VALUES(p_org,p_business,auth.uid(),p_url) RETURNING id INTO v;
  RETURN v;
END$$;

-- Saves a run's findings in one transaction. Earlier open proposals for the same field become 'superseded'; nothing reviewed is changed.
CREATE FUNCTION public.p7_finish_discovery(p_run uuid,p_status text,p_error text,p_pages jsonb,p_findings jsonb,p_injections integer,p_dropped integer,p_usage jsonb) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.org_business_discovery_runs; n integer:=0;
BEGIN
  SELECT * INTO r FROM public.org_business_discovery_runs WHERE id=p_run FOR UPDATE;
  IF r.id IS NULL OR r.status<>'running' THEN RAISE EXCEPTION 'run not open'; END IF;
  PERFORM public.p7_require_operator(r.organization_id,r.business_id);
  IF p_status='completed' THEN
    UPDATE public.org_business_brain_findings SET review_status='superseded'
      WHERE business_id=r.business_id AND organization_id=r.organization_id AND review_status='proposed'
        AND field IN(SELECT f->>'field' FROM jsonb_array_elements(coalesce(p_findings,'[]')) f);
    INSERT INTO public.org_business_brain_findings(run_id,organization_id,business_id,field,proposed_value,current_value,source_url,page_title,evidence,crawled_at,confidence,evidence_status,conflict,is_change_to_confirmed)
    SELECT p_run,r.organization_id,r.business_id,f->>'field',f->>'value',f->>'current_value',coalesce(f->>'source_url',''),coalesce(f->>'page_title',''),coalesce(f->>'evidence',''),nullif(f->>'crawled_at','')::timestamptz,f->>'confidence',f->>'evidence_status',coalesce((f->>'conflict')::boolean,false),coalesce((f->>'is_change_to_confirmed')::boolean,false)
    FROM jsonb_array_elements(coalesce(p_findings,'[]')) f;
    GET DIAGNOSTICS n=ROW_COUNT;
  END IF;
  UPDATE public.org_business_discovery_runs SET status=CASE WHEN p_status='completed' THEN 'completed' ELSE 'failed' END,error_code=p_error,pages=coalesce(p_pages,'[]'),injection_attempts=coalesce(p_injections,0),dropped_findings=coalesce(p_dropped,0),usage=p_usage,finished_at=now() WHERE id=p_run;
  RETURN n;
END$$;

-- Owner/admin/manager decision. Accepting into a non-empty Brain field requires p_replace=true, so confirmed context is never silently replaced.
CREATE FUNCTION public.p7_review_finding(p_finding uuid,p_action text,p_value text,p_replace boolean,p_note text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE f public.org_business_brain_findings; b public.org_businesses; v text; prev text;
BEGIN
  IF p_action NOT IN('accepted','edited','rejected') THEN RAISE EXCEPTION 'invalid action'; END IF;
  SELECT * INTO f FROM public.org_business_brain_findings WHERE id=p_finding FOR UPDATE;
  IF f.id IS NULL THEN RAISE EXCEPTION 'not permitted' USING ERRCODE='42501'; END IF;
  PERFORM public.p7_require_operator(f.organization_id,f.business_id);
  IF f.review_status<>'proposed' THEN RAISE EXCEPTION 'finding already decided' USING ERRCODE='55000'; END IF;
  v:=CASE WHEN p_action='edited' THEN nullif(trim(p_value),'') ELSE f.proposed_value END;
  IF p_action='edited' AND v IS NULL THEN RAISE EXCEPTION 'edited value required'; END IF;
  SELECT * INTO b FROM public.org_businesses WHERE id=f.business_id AND organization_id=f.organization_id FOR UPDATE;
  IF p_action<>'rejected' THEN
    IF f.field='monitor_keyword' THEN
      INSERT INTO public.org_monitor_keywords(organization_id,business_id,user_id,keyword,kind) VALUES(f.organization_id,f.business_id,auth.uid(),left(v,80),'brand') ON CONFLICT DO NOTHING;
    ELSIF f.field='open_question' THEN NULL;
    ELSE
      EXECUTE format('SELECT (%I)::text FROM public.org_businesses WHERE id=$1',f.field) INTO prev USING f.business_id;
      IF coalesce(prev,'') NOT IN('','{}') AND NOT coalesce(p_replace,false) THEN RAISE EXCEPTION 'replacing existing business information requires confirmation' USING ERRCODE='55000'; END IF;
      IF f.field='channels' THEN UPDATE public.org_businesses SET channels=ARRAY(SELECT trim(x) FROM unnest(string_to_array(v,',')) x WHERE trim(x)<>'') WHERE id=f.business_id;
      ELSE EXECUTE format('UPDATE public.org_businesses SET %I=$1 WHERE id=$2',f.field) USING v,f.business_id; END IF;
    END IF;
  END IF;
  UPDATE public.org_business_brain_findings SET review_status=p_action,final_value=CASE WHEN p_action='rejected' THEN NULL ELSE v END,reviewed_by=auth.uid(),reviewed_at=now() WHERE id=f.id;
  INSERT INTO public.org_business_finding_reviews(finding_id,organization_id,business_id,action,field,previous_value,final_value,actor,note)
    VALUES(f.id,f.organization_id,f.business_id,p_action,f.field,prev,CASE WHEN p_action='rejected' THEN NULL ELSE v END,auth.uid(),left(p_note,500));
  RETURN p_action;
END$$;

REVOKE EXECUTE ON FUNCTION public.p7_require_operator(uuid,uuid),public.p7_start_discovery(uuid,uuid,text),public.p7_finish_discovery(uuid,text,text,jsonb,jsonb,integer,integer,jsonb),public.p7_review_finding(uuid,text,text,boolean,text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.p7_start_discovery(uuid,uuid,text),public.p7_finish_discovery(uuid,text,text,jsonb,jsonb,integer,integer,jsonb),public.p7_review_finding(uuid,text,text,boolean,text) TO authenticated,service_role;
