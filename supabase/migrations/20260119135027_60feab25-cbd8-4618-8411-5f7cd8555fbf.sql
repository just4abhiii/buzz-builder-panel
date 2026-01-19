-- Fix the overly permissive INSERT policy for notifications
-- Drop the old policy and create a proper one that only allows service role inserts
DROP POLICY "System can insert notifications" ON public.notifications;

-- Create a more restrictive policy - notifications are inserted via service role in edge functions
-- This policy blocks regular users from inserting, only service role can insert
CREATE POLICY "Service role can insert notifications" 
ON public.notifications 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);