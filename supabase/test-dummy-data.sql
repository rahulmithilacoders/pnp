-- Test file to check SQL syntax
BEGIN;

-- Simple test inserts to validate syntax
INSERT INTO public.email_templates (name, subject, content, template_type, is_active, created_at) VALUES
('Test Template', 'Test Subject', 
$$<div style="font-family: Arial, sans-serif;">
  <p>This is a test email template without problematic quotes.</p>
  <p>We have received your order and it is being processed.</p>
</div>$$, 'custom', true, '2024-01-01T00:00:00Z')
ON CONFLICT (name) DO UPDATE SET
  subject = EXCLUDED.subject,
  content = EXCLUDED.content;

ROLLBACK;