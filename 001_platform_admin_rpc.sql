-- Run this once in the MedRecord Supabase SQL Editor.
-- Allows a signed-in user to verify only their own active platform-admin status.
-- It does not expose the platform_admins table to browser clients.

CREATE OR REPLACE FUNCTION public.medrecord_is_platform_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.platform_admins AS pa
    WHERE pa.user_id = (SELECT auth.uid())
      AND pa.is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.medrecord_is_platform_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.medrecord_is_platform_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.medrecord_is_platform_admin() TO authenticated;
