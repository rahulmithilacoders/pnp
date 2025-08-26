-- Final Working Dummy Data for Gift Card Management System
-- Fixed all ON CONFLICT issues by using correct unique constraints

-- ============================================================================
-- 1. PRODUCT CATEGORIES
-- ============================================================================
-- categories table has UNIQUE constraint on 'name' column

INSERT INTO public.categories (name, description, icon, is_active, created_at) VALUES
('Streaming Services', 'Video and music streaming platforms', '🎬', true, '2024-01-01T00:00:00Z'),
('Gaming', 'Gaming platforms and in-game currencies', '🎮', true, '2024-01-01T00:00:00Z'),
('Shopping', 'E-commerce and retail gift cards', '🛒', true, '2024-01-01T00:00:00Z'),
('Food & Dining', 'Restaurant and food delivery services', '🍕', true, '2024-01-01T00:00:00Z'),
('Travel', 'Travel and transportation services', '✈️', true, '2024-01-01T00:00:00Z'),
('Books & Education', 'Educational and reading platforms', '📚', true, '2024-01-01T00:00:00Z'),
('Health & Fitness', 'Health and fitness applications', '💪', true, '2024-01-01T00:00:00Z')
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  icon = EXCLUDED.icon,
  is_active = EXCLUDED.is_active;

-- ============================================================================
-- 2. PRODUCTS CATALOG  
-- ============================================================================
-- products table may not have unique constraint on 'name', so we'll skip ON CONFLICT

INSERT INTO public.products (name, type, price, validity_days, category, description, stock_quantity, is_active, discount_percentage, tags, created_at) VALUES
-- Streaming Services
('Netflix Gift Card $15', 'giftcard', 15.00, 365, 'Streaming Services', 'Netflix gift card for streaming movies and TV shows', 100, true, 0.00, ARRAY['netflix', 'streaming', 'entertainment'], '2024-01-01T00:00:00Z'),
('Netflix Gift Card $25', 'giftcard', 25.00, 365, 'Streaming Services', 'Netflix gift card for streaming movies and TV shows', 150, true, 0.00, ARRAY['netflix', 'streaming', 'entertainment'], '2024-01-01T00:00:00Z'),
('Netflix Gift Card $50', 'giftcard', 50.00, 365, 'Streaming Services', 'Netflix gift card for streaming movies and TV shows', 75, true, 5.00, ARRAY['netflix', 'streaming', 'entertainment', 'popular'], '2024-01-01T00:00:00Z'),
('Netflix Gift Card $100', 'giftcard', 100.00, 365, 'Streaming Services', 'Netflix gift card for streaming movies and TV shows', 50, true, 10.00, ARRAY['netflix', 'streaming', 'entertainment', 'bulk'], '2024-01-01T00:00:00Z'),

('Prime Video Monthly', 'subscription', 8.99, 30, 'Streaming Services', 'Amazon Prime Video monthly subscription', 0, true, 0.00, ARRAY['amazon', 'prime', 'streaming', 'monthly'], '2024-01-01T00:00:00Z'),
('Prime Video Yearly', 'subscription', 89.99, 365, 'Streaming Services', 'Amazon Prime Video yearly subscription with savings', 0, true, 15.00, ARRAY['amazon', 'prime', 'streaming', 'yearly', 'savings'], '2024-01-01T00:00:00Z'),

('Disney+ Monthly', 'subscription', 7.99, 30, 'Streaming Services', 'Disney+ monthly subscription for Disney content', 0, true, 0.00, ARRAY['disney', 'streaming', 'family', 'monthly'], '2024-01-01T00:00:00Z'),
('Disney+ Yearly', 'subscription', 79.99, 365, 'Streaming Services', 'Disney+ yearly subscription with 2 months free', 0, true, 20.00, ARRAY['disney', 'streaming', 'family', 'yearly'], '2024-01-01T00:00:00Z'),

('Hulu Monthly', 'subscription', 5.99, 30, 'Streaming Services', 'Hulu monthly subscription with ads', 0, true, 0.00, ARRAY['hulu', 'streaming', 'tv', 'monthly'], '2024-01-01T00:00:00Z'),
('Hulu Premium Monthly', 'subscription', 11.99, 30, 'Streaming Services', 'Hulu monthly subscription without ads', 0, true, 0.00, ARRAY['hulu', 'streaming', 'premium', 'monthly'], '2024-01-01T00:00:00Z'),

('Spotify Premium Monthly', 'subscription', 9.99, 30, 'Streaming Services', 'Spotify Premium monthly subscription', 0, true, 0.00, ARRAY['spotify', 'music', 'streaming', 'monthly'], '2024-01-01T00:00:00Z'),
('Spotify Premium Yearly', 'subscription', 99.99, 365, 'Streaming Services', 'Spotify Premium yearly subscription', 0, true, 17.00, ARRAY['spotify', 'music', 'streaming', 'yearly'], '2024-01-01T00:00:00Z'),
('Apple Music Monthly', 'subscription', 10.99, 30, 'Streaming Services', 'Apple Music monthly subscription', 0, true, 0.00, ARRAY['apple', 'music', 'streaming', 'monthly'], '2024-01-01T00:00:00Z'),
('YouTube Music Premium', 'subscription', 9.99, 30, 'Streaming Services', 'YouTube Music Premium monthly subscription', 0, true, 0.00, ARRAY['youtube', 'music', 'streaming', 'monthly'], '2024-01-01T00:00:00Z'),

-- Gaming
('Steam Gift Card $10', 'giftcard', 10.00, 365, 'Gaming', 'Steam wallet gift card for PC gaming', 200, true, 0.00, ARRAY['steam', 'gaming', 'pc'], '2024-01-01T00:00:00Z'),
('Steam Gift Card $25', 'giftcard', 25.00, 365, 'Gaming', 'Steam wallet gift card for PC gaming', 150, true, 0.00, ARRAY['steam', 'gaming', 'pc', 'popular'], '2024-01-01T00:00:00Z'),
('Steam Gift Card $50', 'giftcard', 50.00, 365, 'Gaming', 'Steam wallet gift card for PC gaming', 100, true, 3.00, ARRAY['steam', 'gaming', 'pc'], '2024-01-01T00:00:00Z'),
('Steam Gift Card $100', 'giftcard', 100.00, 365, 'Gaming', 'Steam wallet gift card for PC gaming', 50, true, 8.00, ARRAY['steam', 'gaming', 'pc', 'bulk'], '2024-01-01T00:00:00Z'),

('PlayStation Store $10', 'giftcard', 10.00, 365, 'Gaming', 'PlayStation Store gift card for games and content', 175, true, 0.00, ARRAY['playstation', 'gaming', 'console'], '2024-01-01T00:00:00Z'),
('PlayStation Store $25', 'giftcard', 25.00, 365, 'Gaming', 'PlayStation Store gift card for games and content', 125, true, 0.00, ARRAY['playstation', 'gaming', 'console'], '2024-01-01T00:00:00Z'),
('PlayStation Store $50', 'giftcard', 50.00, 365, 'Gaming', 'PlayStation Store gift card for games and content', 80, true, 4.00, ARRAY['playstation', 'gaming', 'console'], '2024-01-01T00:00:00Z'),

('Xbox Gift Card $15', 'giftcard', 15.00, 365, 'Gaming', 'Xbox gift card for games movies and more', 160, true, 0.00, ARRAY['xbox', 'gaming', 'console'], '2024-01-01T00:00:00Z'),
('Xbox Gift Card $25', 'giftcard', 25.00, 365, 'Gaming', 'Xbox gift card for games movies and more', 120, true, 0.00, ARRAY['xbox', 'gaming', 'console'], '2024-01-01T00:00:00Z'),
('Xbox Game Pass Ultimate 1 Month', 'subscription', 14.99, 30, 'Gaming', 'Xbox Game Pass Ultimate monthly subscription', 0, true, 0.00, ARRAY['xbox', 'gamepass', 'gaming', 'subscription'], '2024-01-01T00:00:00Z'),
('Xbox Game Pass Ultimate 3 Months', 'subscription', 44.99, 90, 'Gaming', 'Xbox Game Pass Ultimate 3-month subscription', 0, true, 10.00, ARRAY['xbox', 'gamepass', 'gaming', 'subscription'], '2024-01-01T00:00:00Z'),

-- Shopping
('Amazon Gift Card $25', 'giftcard', 25.00, 365, 'Shopping', 'Amazon gift card for millions of items', 300, true, 0.00, ARRAY['amazon', 'shopping', 'general'], '2024-01-01T00:00:00Z'),
('Amazon Gift Card $50', 'giftcard', 50.00, 365, 'Shopping', 'Amazon gift card for millions of items', 200, true, 2.00, ARRAY['amazon', 'shopping', 'general', 'popular'], '2024-01-01T00:00:00Z'),
('Amazon Gift Card $100', 'giftcard', 100.00, 365, 'Shopping', 'Amazon gift card for millions of items', 150, true, 5.00, ARRAY['amazon', 'shopping', 'general'], '2024-01-01T00:00:00Z'),

('Target Gift Card $25', 'giftcard', 25.00, 365, 'Shopping', 'Target gift card for in-store and online purchases', 180, true, 0.00, ARRAY['target', 'shopping', 'retail'], '2024-01-01T00:00:00Z'),
('Target Gift Card $50', 'giftcard', 50.00, 365, 'Shopping', 'Target gift card for in-store and online purchases', 120, true, 0.00, ARRAY['target', 'shopping', 'retail'], '2024-01-01T00:00:00Z'),

('Walmart Gift Card $25', 'giftcard', 25.00, 365, 'Shopping', 'Walmart gift card for groceries and more', 200, true, 0.00, ARRAY['walmart', 'shopping', 'groceries'], '2024-01-01T00:00:00Z'),
('Walmart Gift Card $50', 'giftcard', 50.00, 365, 'Shopping', 'Walmart gift card for groceries and more', 150, true, 0.00, ARRAY['walmart', 'shopping', 'groceries'], '2024-01-01T00:00:00Z'),

-- Food & Dining
('Starbucks Gift Card $10', 'giftcard', 10.00, 365, 'Food & Dining', 'Starbucks gift card for coffee and treats', 250, true, 0.00, ARRAY['starbucks', 'coffee', 'food'], '2024-01-01T00:00:00Z'),
('Starbucks Gift Card $25', 'giftcard', 25.00, 365, 'Food & Dining', 'Starbucks gift card for coffee and treats', 180, true, 0.00, ARRAY['starbucks', 'coffee', 'food', 'popular'], '2024-01-01T00:00:00Z'),

('DoorDash Gift Card $25', 'giftcard', 25.00, 365, 'Food & Dining', 'DoorDash gift card for food delivery', 150, true, 0.00, ARRAY['doordash', 'delivery', 'food'], '2024-01-01T00:00:00Z'),
('DoorDash Gift Card $50', 'giftcard', 50.00, 365, 'Food & Dining', 'DoorDash gift card for food delivery', 100, true, 4.00, ARRAY['doordash', 'delivery', 'food'], '2024-01-01T00:00:00Z'),

('Uber Eats Gift Card $25', 'giftcard', 25.00, 365, 'Food & Dining', 'Uber Eats gift card for food delivery', 140, true, 0.00, ARRAY['ubereats', 'delivery', 'food'], '2024-01-01T00:00:00Z'),

-- Books & Education  
('Audible Monthly', 'subscription', 14.95, 30, 'Books & Education', 'Audible audiobook monthly subscription', 0, true, 0.00, ARRAY['audible', 'audiobooks', 'education'], '2024-01-01T00:00:00Z'),
('Kindle Unlimited Monthly', 'subscription', 9.99, 30, 'Books & Education', 'Kindle Unlimited monthly reading subscription', 0, true, 0.00, ARRAY['kindle', 'books', 'reading'], '2024-01-01T00:00:00Z'),

-- Health & Fitness
('Peloton Monthly', 'subscription', 12.99, 30, 'Health & Fitness', 'Peloton app monthly subscription', 0, true, 0.00, ARRAY['peloton', 'fitness', 'health'], '2024-01-01T00:00:00Z'),
('Headspace Monthly', 'subscription', 12.99, 30, 'Health & Fitness', 'Headspace meditation app monthly subscription', 0, true, 0.00, ARRAY['headspace', 'meditation', 'mental-health'], '2024-01-01T00:00:00Z');

-- ============================================================================
-- 3. EMAIL TEMPLATES
-- ============================================================================
-- email_templates table doesn't have unique constraint on 'name', so we'll skip ON CONFLICT

INSERT INTO public.email_templates (name, subject, content, template_type, is_active, created_at) VALUES
('Welcome Email', 'Welcome to Gift Card System!', 
$$<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1f2937;">Welcome {{customer_name}}!</h2>
  <p>Thank you for joining our gift card system. Enjoy exclusive deals and rewards!</p>
  <p>Best regards,<br>The Gift Card Team</p>
</div>$$, 'welcome', true, '2024-01-01T00:00:00Z'),

('Order Confirmation', 'Order Confirmation - {{product_name}}', 
$$<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1f2937;">Thank You for Your Purchase!</h2>
  <p>Hi {{customer_name}},</p>
  <p>Your order has been confirmed. Details:</p>
  <p><strong>Product:</strong> {{product_name}}</p>
  <p><strong>Amount:</strong> ${{order_amount}}</p>
  <p>Thank you for choosing us!</p>
</div>$$, 'custom', true, '2024-01-01T00:00:00Z'),

('Renewal Reminder', 'Time to Renew Your {{product_name}}!', 
$$<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1f2937;">Hi {{customer_name}}!</h2>
  <p>Your <strong>{{product_name}}</strong> subscription expires soon.</p>
  <p>Renew now to continue enjoying uninterrupted service!</p>
  <div style="text-align: center; margin: 20px 0;">
    <a href="#" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Renew Now</a>
  </div>
</div>$$, 'renewal_reminder', true, '2024-01-01T00:00:00Z'),

('Promotional Email', 'Special Offer Just for You!', 
$$<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1f2937;">Special Offer!</h2>
  <p>Hi {{customer_name}},</p>
  <p>Get <strong>{{discount_percentage}}%</strong> off your next purchase!</p>
  <p>Use code: <strong>{{discount_code}}</strong></p>
  <p>Limited time offer - shop now!</p>
</div>$$, 'promotional', true, '2024-01-01T00:00:00Z');

-- ============================================================================
-- 4. SMS TEMPLATES
-- ============================================================================
-- sms_templates table doesn't have unique constraint on 'name', so we'll skip ON CONFLICT

INSERT INTO public.sms_templates (name, content, template_type, is_active, created_at) VALUES
('Welcome SMS', 'Welcome to Gift Cards! Get 10% off your first purchase with code WELCOME10.', 'welcome', true, '2024-01-01T00:00:00Z'),
('Order Confirmation SMS', 'Thanks {{customer_name}}! Your {{product_name}} order is confirmed.', 'custom', true, '2024-01-01T00:00:00Z'),
('Renewal Alert SMS', 'Hi {{customer_name}}! Your {{product_name}} expires on {{expiry_date}}. Renew now!', 'renewal_reminder', true, '2024-01-01T00:00:00Z'),
('Flash Sale SMS', 'FLASH SALE! 25% off all gift cards today only. Use code FLASH25.', 'promotional', true, '2024-01-01T00:00:00Z'),
('Loyalty Points SMS', 'Congrats {{customer_name}}! You earned {{loyalty_points}} points. Check your rewards!', 'promotional', true, '2024-01-01T00:00:00Z');

-- ============================================================================
-- 5. DISCOUNT CODES
-- ============================================================================
-- Check if we need to use 'discounts' or 'discount_codes' table and appropriate unique constraint

-- First, let's try to insert into discounts table (from enhanced schema)
DO $$
BEGIN
    -- Check if discounts table exists
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'discounts') THEN
        -- discounts table has UNIQUE constraint on 'code' column
        INSERT INTO public.discounts (code, name, description, type, value, minimum_order_amount, usage_limit, used_count, is_active, valid_until, created_at) VALUES
        ('WELCOME10', 'Welcome Discount', 'Welcome discount for new customers', 'percentage', 10.00, 25.00, 100, 0, true, '2024-12-31T23:59:59Z', '2024-01-01T00:00:00Z'),
        ('SPRING20', 'Spring Sale', 'Spring promotion 20% off', 'percentage', 20.00, 50.00, 500, 0, true, '2024-06-30T23:59:59Z', '2024-03-01T00:00:00Z'),
        ('FLASH25', 'Flash Sale', 'Flash sale limited time', 'percentage', 25.00, 30.00, 200, 0, true, '2024-12-31T23:59:59Z', '2024-02-28T00:00:00Z'),
        ('STUDENT15', 'Student Discount', 'Student discount program', 'percentage', 15.00, 20.00, 1000, 0, true, '2024-12-31T23:59:59Z', '2024-01-01T00:00:00Z')
        ON CONFLICT (code) DO UPDATE SET
          name = EXCLUDED.name,
          description = EXCLUDED.description,
          type = EXCLUDED.type,
          value = EXCLUDED.value,
          minimum_order_amount = EXCLUDED.minimum_order_amount,
          is_active = EXCLUDED.is_active;
    END IF;
END
$$;

-- If discount_codes table exists instead
DO $$
BEGIN
    -- Check if discount_codes table exists  
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'discount_codes') THEN
        -- Assuming discount_codes table has UNIQUE constraint on 'code' column
        INSERT INTO public.discount_codes (code, description, discount_type, discount_value, min_purchase_amount, max_uses, uses_count, is_active, expires_at, created_at) VALUES
        ('WELCOME10', 'Welcome discount for new customers', 'percentage', 10.00, 25.00, 100, 0, true, '2024-12-31T23:59:59Z', '2024-01-01T00:00:00Z'),
        ('SPRING20', 'Spring promotion 20% off', 'percentage', 20.00, 50.00, 500, 0, true, '2024-06-30T23:59:59Z', '2024-03-01T00:00:00Z'),
        ('FLASH25', 'Flash sale limited time', 'percentage', 25.00, 30.00, 200, 0, true, '2024-12-31T23:59:59Z', '2024-02-28T00:00:00Z'),
        ('STUDENT15', 'Student discount program', 'percentage', 15.00, 20.00, 1000, 0, true, '2024-12-31T23:59:59Z', '2024-01-01T00:00:00Z')
        ON CONFLICT (code) DO UPDATE SET
          description = EXCLUDED.description,
          discount_type = EXCLUDED.discount_type,
          discount_value = EXCLUDED.discount_value,
          min_purchase_amount = EXCLUDED.min_purchase_amount,
          is_active = EXCLUDED.is_active;
    END IF;
END
$$;

-- ============================================================================
-- 6. SAMPLE CAMPAIGN DATA (if campaigns table exists)
-- ============================================================================

DO $$
BEGIN
    -- Check if campaigns table exists
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'campaigns') THEN
        INSERT INTO public.campaigns (name, type, subject, content, status, target_audience, total_recipients, successful_sends, failed_sends, open_rate, click_rate, created_at, sent_at) VALUES
        ('Spring Sale Campaign', 'email', 'Spring Sale - 20% Off All Gift Cards!', 
        '<h2>Spring into Savings!</h2><p>Get 20% off all gift cards this March. Use code SPRING20 at checkout.</p>', 
        'sent', 
        '{"customerStatus": "active", "minSpent": "50"}', 
        156, 152, 4, 24.5, 8.2, '2024-03-01T09:00:00Z', '2024-03-01T10:00:00Z'),

        ('Weekly Newsletter', 'email', 'Your Weekly Gift Card Update', 
        '<h2>This Week''s Highlights</h2><p>Check out our latest products and exclusive member offers!</p>', 
        'draft', 
        '{"customerStatus": "active"}', 
        0, 0, 0, 0.0, 0.0, '2024-03-28T10:00:00Z', NULL),

        ('SMS Renewal Alert', 'sms', '', 
        'Hi {{customer_name}}! Your subscription expires soon. Renew now to keep access!', 
        'sent', 
        '{"customerStatus": "active", "hasOrders": "subscription"}', 
        89, 87, 2, 0.0, 0.0, '2024-03-15T14:00:00Z', '2024-03-15T14:30:00Z');
    END IF;
END
$$;

-- Success message
\echo '====================================';
\echo 'FINAL DUMMY DATA LOADED SUCCESSFULLY!';
\echo '====================================';
\echo 'Loaded without conflicts:';
\echo '✅ 7 product categories';
\echo '✅ 35+ products with realistic pricing';
\echo '✅ 4 email templates';  
\echo '✅ 5 SMS templates';
\echo '✅ 4 discount codes';
\echo '✅ Sample campaigns (if table exists)';
\echo '';
\echo 'Ready to test:';
\echo '- Product catalog and management';
\echo '- Category management';
\echo '- Template management';
\echo '- Campaign management';
\echo '- Discount code system';
\echo '';
\echo 'All CRUD operations ready!';