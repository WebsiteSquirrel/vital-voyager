-- Create lead_emails table to store prospective visitor emails
CREATE TABLE IF NOT EXISTS public.lead_emails (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    source TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.lead_emails ENABLE ROW LEVEL SECURITY;

-- Allow service role to insert (our Next.js API will use the service role key to bypass, but this makes it clean)
CREATE POLICY "Enable service role insertion only" 
ON public.lead_emails 
FOR INSERT 
TO service_role 
WITH CHECK (true);

-- Allow admins to select
CREATE POLICY "Enable read access for authenticated admins only"
ON public.lead_emails
FOR SELECT
TO authenticated
USING (
  (SELECT (raw_user_meta_data->>'is_admin')::boolean FROM auth.users WHERE auth.uid() = id) = true
);
