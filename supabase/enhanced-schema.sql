-- Enhanced Database Schema for Advanced Gift Card Management System
-- Run this after the initial schema.sql

-- Add new columns to existing tables for enhanced functionality

-- Extend users table with additional fields
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'blocked'));
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS total_spent DECIMAL(10,2) DEFAULT 0.00;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS loyalty_points INTEGER DEFAULT 0;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS notes TEXT;

-- Extend products table with advanced features
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'general';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS stock_quantity INTEGER DEFAULT 0;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS discount_percentage DECIMAL(5,2) DEFAULT 0.00;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS tags TEXT[];

-- Extend orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded'));
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_method TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS transaction_id TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS discount_applied DECIMAL(10,2) DEFAULT 0.00;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS notes TEXT;

-- Create categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create discounts/coupons table
CREATE TABLE IF NOT EXISTS public.discounts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('percentage', 'fixed_amount')) NOT NULL,
  value DECIMAL(10,2) NOT NULL,
  minimum_order_amount DECIMAL(10,2) DEFAULT 0.00,
  usage_limit INTEGER,
  used_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  valid_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valid_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create email templates table
CREATE TABLE IF NOT EXISTS public.email_templates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  content TEXT NOT NULL,
  template_type TEXT CHECK (template_type IN ('welcome', 'renewal_reminder', 'expiry_alert', 'promotional', 'custom')) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create SMS templates table
CREATE TABLE IF NOT EXISTS public.sms_templates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  content TEXT NOT NULL CHECK (LENGTH(content) <= 160),
  template_type TEXT CHECK (template_type IN ('welcome', 'renewal_reminder', 'expiry_alert', 'promotional', 'custom')) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create campaigns table
CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('email', 'sms')) NOT NULL,
  template_id UUID,
  subject TEXT,
  content TEXT NOT NULL,
  status TEXT CHECK (status IN ('draft', 'scheduled', 'sending', 'sent', 'paused', 'cancelled')) DEFAULT 'draft',
  target_audience JSONB, -- Store filtering criteria
  scheduled_at TIMESTAMP WITH TIME ZONE,
  sent_at TIMESTAMP WITH TIME ZONE,
  total_recipients INTEGER DEFAULT 0,
  successful_sends INTEGER DEFAULT 0,
  failed_sends INTEGER DEFAULT 0,
  open_rate DECIMAL(5,2) DEFAULT 0.00,
  click_rate DECIMAL(5,2) DEFAULT 0.00,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create campaign recipients table
CREATE TABLE IF NOT EXISTS public.campaign_recipients (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  status TEXT CHECK (status IN ('pending', 'sent', 'delivered', 'opened', 'clicked', 'failed')) DEFAULT 'pending',
  sent_at TIMESTAMP WITH TIME ZONE,
  opened_at TIMESTAMP WITH TIME ZONE,
  clicked_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create referrals table
CREATE TABLE IF NOT EXISTS public.referrals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  referrer_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  referred_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  referral_code TEXT NOT NULL UNIQUE,
  status TEXT CHECK (status IN ('pending', 'completed', 'expired')) DEFAULT 'pending',
  reward_amount DECIMAL(10,2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  type TEXT CHECK (type IN ('info', 'success', 'warning', 'error')) DEFAULT 'info',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create analytics/metrics table
CREATE TABLE IF NOT EXISTS public.analytics (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  metric_name TEXT NOT NULL,
  metric_value DECIMAL(15,2) NOT NULL,
  metric_type TEXT CHECK (metric_type IN ('revenue', 'orders', 'customers', 'conversion')) NOT NULL,
  date_recorded DATE DEFAULT CURRENT_DATE,
  additional_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for new tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sms_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for new tables
-- Categories (public read, authenticated write)
CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Authenticated users can manage categories" ON public.categories FOR ALL TO authenticated USING (true);

-- Discounts (authenticated users only)
CREATE POLICY "Authenticated users can manage discounts" ON public.discounts FOR ALL TO authenticated USING (true);

-- Email templates (authenticated users only)
CREATE POLICY "Authenticated users can manage email templates" ON public.email_templates FOR ALL TO authenticated USING (true);

-- SMS templates (authenticated users only)
CREATE POLICY "Authenticated users can manage sms templates" ON public.sms_templates FOR ALL TO authenticated USING (true);

-- Campaigns (authenticated users only)
CREATE POLICY "Authenticated users can manage campaigns" ON public.campaigns FOR ALL TO authenticated USING (true);

-- Campaign recipients (authenticated users only)
CREATE POLICY "Authenticated users can view campaign recipients" ON public.campaign_recipients FOR ALL TO authenticated USING (true);

-- Referrals (users can view their own referrals)
CREATE POLICY "Users can view their referrals" ON public.referrals FOR SELECT USING (auth.uid() = referrer_id OR auth.uid() = referred_id);
CREATE POLICY "Authenticated users can manage referrals" ON public.referrals FOR INSERT TO authenticated WITH CHECK (true);

-- Notifications (users can view their own notifications)
CREATE POLICY "Users can view their notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- Analytics (authenticated users only)
CREATE POLICY "Authenticated users can manage analytics" ON public.analytics FOR ALL TO authenticated USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_status ON public.users(status);
CREATE INDEX IF NOT EXISTS idx_users_total_spent ON public.users(total_spent);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_type ON public.campaigns(type);
CREATE INDEX IF NOT EXISTS idx_campaign_recipients_status ON public.campaign_recipients(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_analytics_date_recorded ON public.analytics(date_recorded);
CREATE INDEX IF NOT EXISTS idx_analytics_metric_type ON public.analytics(metric_type);

-- Insert default categories
INSERT INTO public.categories (name, description, icon) VALUES
('Gift Cards', 'Digital gift cards for various platforms', '🎁'),
('Subscriptions', 'Monthly and yearly subscription plans', '📺'),
('Gaming', 'Gaming platforms and credits', '🎮'),
('Entertainment', 'Streaming and entertainment services', '🍿'),
('Music', 'Music streaming services', '🎵')
ON CONFLICT (name) DO NOTHING;

-- Insert default email templates
INSERT INTO public.email_templates (name, subject, content, template_type) VALUES
('Welcome Email', 'Welcome to Gift Card System!', 
'<h2>Welcome {{customer_name}}!</h2><p>Thank you for joining our gift card system. Your account has been successfully created.</p>', 
'welcome'),
('Renewal Reminder', 'Your subscription expires soon', 
'<h2>Hi {{customer_name}}</h2><p>Your {{product_name}} subscription expires on {{expiry_date}}. Renew now to continue enjoying the service.</p>', 
'renewal_reminder'),
('Expiry Alert', 'Your gift card has expired', 
'<h2>Hi {{customer_name}}</h2><p>Your {{product_name}} has expired on {{expiry_date}}. Contact us if you need assistance.</p>', 
'expiry_alert')
ON CONFLICT DO NOTHING;

-- Insert default SMS templates
INSERT INTO public.sms_templates (name, content, template_type) VALUES
('Welcome SMS', 'Welcome {{customer_name}}! Your gift card account is ready. Thanks for joining us!', 'welcome'),
('Renewal SMS', 'Hi {{customer_name}}, your {{product_name}} expires on {{expiry_date}}. Renew now!', 'renewal_reminder'),
('Expiry SMS', 'Hi {{customer_name}}, your {{product_name}} expired on {{expiry_date}}. Contact support for help.', 'expiry_alert')
ON CONFLICT DO NOTHING;

-- Create functions for analytics
CREATE OR REPLACE FUNCTION update_customer_total_spent()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.payment_status = 'completed' AND OLD.payment_status != 'completed' THEN
    UPDATE public.users 
    SET total_spent = total_spent + (
      SELECT price - COALESCE(NEW.discount_applied, 0) 
      FROM public.products 
      WHERE id = NEW.product_id
    )
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update customer total spent
CREATE TRIGGER trigger_update_customer_total_spent
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION update_customer_total_spent();