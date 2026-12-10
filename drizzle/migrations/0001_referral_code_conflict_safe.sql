CREATE OR REPLACE FUNCTION public.create_referral_code_for_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  base_code TEXT;
  final_code TEXT;
  counter INTEGER := 0;
BEGIN
  base_code := UPPER(REGEXP_REPLACE(COALESCE(NEW.full_name, 'USER'), '[^A-Za-z0-9]', '', 'g'));

  IF LENGTH(base_code) < 3 THEN
    base_code := UPPER(REGEXP_REPLACE(SPLIT_PART(COALESCE(NEW.email, 'USER'), '@', 1), '[^A-Za-z0-9]', '', 'g'));
  END IF;

  base_code := LEFT(base_code, 10);
  final_code := base_code;

  WHILE EXISTS (SELECT 1 FROM public.referral_codes WHERE code = final_code) LOOP
    counter := counter + 1;
    final_code := base_code || counter::TEXT;
  END LOOP;

  INSERT INTO public.referral_codes (user_id, code)
  VALUES (NEW.user_id, final_code)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$function$;