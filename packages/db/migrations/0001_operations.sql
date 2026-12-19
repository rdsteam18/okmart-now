-- Run once as the migration owner in this merchant's database.
-- Membership is granted separately to restricted login roles.
BEGIN;
DO $$ BEGIN
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='okmart_ops') THEN CREATE ROLE okmart_ops NOLOGIN; END IF;
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='okmart_public') THEN CREATE ROLE okmart_public NOLOGIN; END IF;
END $$;
CREATE TABLE IF NOT EXISTS public.merchant_operations (
 id integer PRIMARY KEY CHECK(id=1),
 revision integer NOT NULL DEFAULT 0 CHECK(revision>=0),
 flags jsonb NOT NULL DEFAULT '{}' CHECK(jsonb_typeof(flags)='object'),
 dispatch jsonb NOT NULL DEFAULT '{"partners":[],"trips":[]}',
 pos jsonb NOT NULL DEFAULT '{"items":[],"connected":false,"source":"","updated":0}',
 event text NOT NULL DEFAULT 'setup',
 actor text NOT NULL DEFAULT 'migration',
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.merchant_audit (
 revision integer PRIMARY KEY, actor text NOT NULL, event text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE OR REPLACE FUNCTION public.record_operation() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 IF NEW.revision<>OLD.revision+1 THEN RAISE EXCEPTION 'Invalid revision'; END IF;
 INSERT INTO public.merchant_audit(revision,actor,event) VALUES(NEW.revision,NEW.actor,NEW.event);
 NEW.updated_at=now();
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS operations_audit ON public.merchant_operations;
CREATE TRIGGER operations_audit BEFORE UPDATE ON public.merchant_operations FOR EACH ROW EXECUTE FUNCTION public.record_operation();
INSERT INTO public.merchant_operations(id) VALUES(1) ON CONFLICT DO NOTHING;
REVOKE ALL ON public.merchant_operations,public.merchant_audit FROM PUBLIC;
ALTER TABLE public.merchant_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.merchant_audit ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS operation_access ON public.merchant_operations;
CREATE POLICY operation_access ON public.merchant_operations TO okmart_ops USING (id=1) WITH CHECK(id=1);
DROP POLICY IF EXISTS public_flags ON public.merchant_operations;
CREATE POLICY public_flags ON public.merchant_operations FOR SELECT TO okmart_public USING(id=1);
GRANT SELECT(id,flags) ON public.merchant_operations TO okmart_public;
GRANT SELECT,UPDATE(revision,flags,dispatch,pos,event,actor) ON public.merchant_operations TO okmart_ops;
-- Only rows approved for publication. Never grant the shop access to delivery or cost records.
CREATE OR REPLACE VIEW public.okmart_feed WITH (security_barrier=true) AS
 SELECT item->>'name' as name, (item->>'pricePaise')::int as price,
 (item->>'stock')::int>0 as available, ord
 FROM public.merchant_operations, LATERAL jsonb_array_elements(pos->'items') WITH ORDINALITY AS x(item,ord)
 WHERE id=1 AND pos @> '{"connected":true,"publish":true}' AND flags @> '{"pos":true}'
 AND coalesce((flags->>'catalog')::boolean,true) AND coalesce((flags->>'inventory')::boolean,true);
REVOKE ALL ON public.okmart_feed FROM PUBLIC;
GRANT SELECT ON public.okmart_feed TO okmart_public,okmart_ops;
COMMIT;
