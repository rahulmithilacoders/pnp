-- Comprehensive Dummy Data for Gift Card Management System
-- SUPABASE AUTH COMPATIBLE VERSION
-- This version works with Supabase's built-in authentication system

-- ============================================================================
-- 1. CREATE TEST AUTH USERS FIRST
-- ============================================================================

-- Note: In Supabase, we need to insert into auth.users first, then reference them
-- This is a workaround for development/testing. In production, users sign up through Supabase Auth.

-- Insert test users into auth.users table (this may require admin privileges)
-- If this fails, you can create users through the Supabase dashboard instead

DO $$
BEGIN
    -- Only insert if users don't already exist
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = '11111111-1111-1111-1111-111111111111') THEN
        INSERT INTO auth.users (
            instance_id,
            id,
            aud,
            role,
            email,
            encrypted_password,
            email_confirmed_at,
            created_at,
            updated_at,
            raw_app_meta_data,
            raw_user_meta_data,
            is_super_admin,
            confirmation_token,
            email_change,
            email_change_token_new,
            recovery_token
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            '11111111-1111-1111-1111-111111111111',
            'authenticated',
            'authenticated',
            'john.anderson@email.com',
            crypt('password123', gen_salt('bf')),
            NOW(),
            NOW(),
            NOW(),
            '{"provider": "email", "providers": ["email"]}',
            '{"name": "John Anderson"}',
            FALSE,
            '',
            '',
            '',
            ''
        );
    END IF;
END $$;

-- For development purposes, we'll use a simpler approach
-- Create users without depending on auth.users

-- ============================================================================
-- 2. ENHANCED PRODUCT CATEGORIES (No dependencies)
-- ============================================================================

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
-- 3. COMPREHENSIVE PRODUCTS CATALOG
-- ============================================================================

INSERT INTO public.products (name, type, price, validity_days, category, description, stock_quantity, is_active, discount_percentage, tags, created_at) VALUES
-- Netflix
('Netflix Gift Card $15', 'giftcard', 15.00, 365, 'Streaming Services', 'Netflix gift card for streaming movies and TV shows', 100, true, 0.00, ARRAY['netflix', 'streaming', 'entertainment'], '2024-01-01T00:00:00Z'),
('Netflix Gift Card $25', 'giftcard', 25.00, 365, 'Streaming Services', 'Netflix gift card for streaming movies and TV shows', 150, true, 0.00, ARRAY['netflix', 'streaming', 'entertainment'], '2024-01-01T00:00:00Z'),
('Netflix Gift Card $50', 'giftcard', 50.00, 365, 'Streaming Services', 'Netflix gift card for streaming movies and TV shows', 75, true, 5.00, ARRAY['netflix', 'streaming', 'entertainment', 'popular'], '2024-01-01T00:00:00Z'),
('Netflix Gift Card $100', 'giftcard', 100.00, 365, 'Streaming Services', 'Netflix gift card for streaming movies and TV shows', 50, true, 10.00, ARRAY['netflix', 'streaming', 'entertainment', 'bulk'], '2024-01-01T00:00:00Z'),

-- Amazon Prime Video
('Prime Video Monthly', 'subscription', 8.99, 30, 'Streaming Services', 'Amazon Prime Video monthly subscription', 0, true, 0.00, ARRAY['amazon', 'prime', 'streaming', 'monthly'], '2024-01-01T00:00:00Z'),
('Prime Video Yearly', 'subscription', 89.99, 365, 'Streaming Services', 'Amazon Prime Video yearly subscription with savings', 0, true, 15.00, ARRAY['amazon', 'prime', 'streaming', 'yearly', 'savings'], '2024-01-01T00:00:00Z'),

-- Disney+
('Disney+ Monthly', 'subscription', 7.99, 30, 'Streaming Services', 'Disney+ monthly subscription for Disney content', 0, true, 0.00, ARRAY['disney', 'streaming', 'family', 'monthly'], '2024-01-01T00:00:00Z'),
('Disney+ Yearly', 'subscription', 79.99, 365, 'Streaming Services', 'Disney+ yearly subscription with 2 months free', 0, true, 20.00, ARRAY['disney', 'streaming', 'family', 'yearly'], '2024-01-01T00:00:00Z'),

-- Hulu
('Hulu Monthly', 'subscription', 5.99, 30, 'Streaming Services', 'Hulu monthly subscription with ads', 0, true, 0.00, ARRAY['hulu', 'streaming', 'tv', 'monthly'], '2024-01-01T00:00:00Z'),
('Hulu Premium Monthly', 'subscription', 11.99, 30, 'Streaming Services', 'Hulu monthly subscription without ads', 0, true, 0.00, ARRAY['hulu', 'streaming', 'premium', 'monthly'], '2024-01-01T00:00:00Z'),

-- Music Services
('Spotify Premium Monthly', 'subscription', 9.99, 30, 'Streaming Services', 'Spotify Premium monthly subscription', 0, true, 0.00, ARRAY['spotify', 'music', 'streaming', 'monthly'], '2024-01-01T00:00:00Z'),
('Spotify Premium Yearly', 'subscription', 99.99, 365, 'Streaming Services', 'Spotify Premium yearly subscription', 0, true, 17.00, ARRAY['spotify', 'music', 'streaming', 'yearly'], '2024-01-01T00:00:00Z'),
('Apple Music Monthly', 'subscription', 10.99, 30, 'Streaming Services', 'Apple Music monthly subscription', 0, true, 0.00, ARRAY['apple', 'music', 'streaming', 'monthly'], '2024-01-01T00:00:00Z'),
('YouTube Music Premium', 'subscription', 9.99, 30, 'Streaming Services', 'YouTube Music Premium monthly subscription', 0, true, 0.00, ARRAY['youtube', 'music', 'streaming', 'monthly'], '2024-01-01T00:00:00Z'),

-- Gaming Products
-- Steam
('Steam Gift Card $10', 'giftcard', 10.00, 365, 'Gaming', 'Steam wallet gift card for PC gaming', 200, true, 0.00, ARRAY['steam', 'gaming', 'pc'], '2024-01-01T00:00:00Z'),
('Steam Gift Card $25', 'giftcard', 25.00, 365, 'Gaming', 'Steam wallet gift card for PC gaming', 150, true, 0.00, ARRAY['steam', 'gaming', 'pc', 'popular'], '2024-01-01T00:00:00Z'),
('Steam Gift Card $50', 'giftcard', 50.00, 365, 'Gaming', 'Steam wallet gift card for PC gaming', 100, true, 3.00, ARRAY['steam', 'gaming', 'pc'], '2024-01-01T00:00:00Z'),
('Steam Gift Card $100', 'giftcard', 100.00, 365, 'Gaming', 'Steam wallet gift card for PC gaming', 50, true, 8.00, ARRAY['steam', 'gaming', 'pc', 'bulk'], '2024-01-01T00:00:00Z'),

-- PlayStation
('PlayStation Store $10', 'giftcard', 10.00, 365, 'Gaming', 'PlayStation Store gift card for games and content', 175, true, 0.00, ARRAY['playstation', 'gaming', 'console'], '2024-01-01T00:00:00Z'),
('PlayStation Store $25', 'giftcard', 25.00, 365, 'Gaming', 'PlayStation Store gift card for games and content', 125, true, 0.00, ARRAY['playstation', 'gaming', 'console'], '2024-01-01T00:00:00Z'),
('PlayStation Store $50', 'giftcard', 50.00, 365, 'Gaming', 'PlayStation Store gift card for games and content', 80, true, 4.00, ARRAY['playstation', 'gaming', 'console'], '2024-01-01T00:00:00Z'),

-- Xbox
('Xbox Gift Card $15', 'giftcard', 15.00, 365, 'Gaming', 'Xbox gift card for games movies and more', 160, true, 0.00, ARRAY['xbox', 'gaming', 'console'], '2024-01-01T00:00:00Z'),
('Xbox Gift Card $25', 'giftcard', 25.00, 365, 'Gaming', 'Xbox gift card for games movies and more', 120, true, 0.00, ARRAY['xbox', 'gaming', 'console'], '2024-01-01T00:00:00Z'),
('Xbox Game Pass Ultimate 1 Month', 'subscription', 14.99, 30, 'Gaming', 'Xbox Game Pass Ultimate monthly subscription', 0, true, 0.00, ARRAY['xbox', 'gamepass', 'gaming', 'subscription'], '2024-01-01T00:00:00Z'),
('Xbox Game Pass Ultimate 3 Months', 'subscription', 44.99, 90, 'Gaming', 'Xbox Game Pass Ultimate 3-month subscription', 0, true, 10.00, ARRAY['xbox', 'gamepass', 'gaming', 'subscription'], '2024-01-01T00:00:00Z'),

-- Shopping Products
-- Amazon
('Amazon Gift Card $25', 'giftcard', 25.00, 365, 'Shopping', 'Amazon gift card for millions of items', 300, true, 0.00, ARRAY['amazon', 'shopping', 'general'], '2024-01-01T00:00:00Z'),
('Amazon Gift Card $50', 'giftcard', 50.00, 365, 'Shopping', 'Amazon gift card for millions of items', 200, true, 2.00, ARRAY['amazon', 'shopping', 'general', 'popular'], '2024-01-01T00:00:00Z'),
('Amazon Gift Card $100', 'giftcard', 100.00, 365, 'Shopping', 'Amazon gift card for millions of items', 150, true, 5.00, ARRAY['amazon', 'shopping', 'general'], '2024-01-01T00:00:00Z'),

-- Target
('Target Gift Card $25', 'giftcard', 25.00, 365, 'Shopping', 'Target gift card for in-store and online purchases', 180, true, 0.00, ARRAY['target', 'shopping', 'retail'], '2024-01-01T00:00:00Z'),
('Target Gift Card $50', 'giftcard', 50.00, 365, 'Shopping', 'Target gift card for in-store and online purchases', 120, true, 0.00, ARRAY['target', 'shopping', 'retail'], '2024-01-01T00:00:00Z'),

-- Walmart
('Walmart Gift Card $25', 'giftcard', 25.00, 365, 'Shopping', 'Walmart gift card for groceries and more', 200, true, 0.00, ARRAY['walmart', 'shopping', 'groceries'], '2024-01-01T00:00:00Z'),
('Walmart Gift Card $50', 'giftcard', 50.00, 365, 'Shopping', 'Walmart gift card for groceries and more', 150, true, 0.00, ARRAY['walmart', 'shopping', 'groceries'], '2024-01-01T00:00:00Z'),

-- Food & Dining
-- Starbucks
('Starbucks Gift Card $10', 'giftcard', 10.00, 365, 'Food & Dining', 'Starbucks gift card for coffee and treats', 250, true, 0.00, ARRAY['starbucks', 'coffee', 'food'], '2024-01-01T00:00:00Z'),
('Starbucks Gift Card $25', 'giftcard', 25.00, 365, 'Food & Dining', 'Starbucks gift card for coffee and treats', 180, true, 0.00, ARRAY['starbucks', 'coffee', 'food', 'popular'], '2024-01-01T00:00:00Z'),

-- DoorDash
('DoorDash Gift Card $25', 'giftcard', 25.00, 365, 'Food & Dining', 'DoorDash gift card for food delivery', 150, true, 0.00, ARRAY['doordash', 'delivery', 'food'], '2024-01-01T00:00:00Z'),
('DoorDash Gift Card $50', 'giftcard', 50.00, 365, 'Food & Dining', 'DoorDash gift card for food delivery', 100, true, 4.00, ARRAY['doordash', 'delivery', 'food'], '2024-01-01T00:00:00Z'),

-- Uber Eats
('Uber Eats Gift Card $25', 'giftcard', 25.00, 365, 'Food & Dining', 'Uber Eats gift card for food delivery', 140, true, 0.00, ARRAY['ubereats', 'delivery', 'food'], '2024-01-01T00:00:00Z'),

-- Books & Education
('Audible Monthly', 'subscription', 14.95, 30, 'Books & Education', 'Audible audiobook monthly subscription', 0, true, 0.00, ARRAY['audible', 'audiobooks', 'education'], '2024-01-01T00:00:00Z'),
('Kindle Unlimited Monthly', 'subscription', 9.99, 30, 'Books & Education', 'Kindle Unlimited monthly reading subscription', 0, true, 0.00, ARRAY['kindle', 'books', 'reading'], '2024-01-01T00:00:00Z'),

-- Health & Fitness
('Peloton Monthly', 'subscription', 12.99, 30, 'Health & Fitness', 'Peloton app monthly subscription', 0, true, 0.00, ARRAY['peloton', 'fitness', 'health'], '2024-01-01T00:00:00Z'),
('Headspace Monthly', 'subscription', 12.99, 30, 'Health & Fitness', 'Headspace meditation app monthly subscription', 0, true, 0.00, ARRAY['headspace', 'meditation', 'mental-health'], '2024-01-01T00:00:00Z')
ON CONFLICT (name) DO UPDATE SET
  price = EXCLUDED.price,
  description = EXCLUDED.description,
  stock_quantity = EXCLUDED.stock_quantity,
  is_active = EXCLUDED.is_active,
  discount_percentage = EXCLUDED.discount_percentage,
  tags = EXCLUDED.tags;

-- ============================================================================
-- 4. EMAIL TEMPLATES FOR CAMPAIGNS
-- ============================================================================

INSERT INTO public.email_templates (name, subject, content, template_type, is_active, created_at) VALUES
('VIP Customer Welcome', 'Welcome to Our VIP Program!', 
$$<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1f2937;">Welcome {{customer_name}}!</h2>
  <p>Thank you for becoming a VIP member of our gift card system. You now have access to:</p>
  <ul>
    <li>Exclusive discounts up to 15%</li>
    <li>Early access to new products</li>
    <li>Priority customer support</li>
    <li>Birthday month special offers</li>
  </ul>
  <p>Your loyalty points balance: <strong>{{loyalty_points}} points</strong></p>
  <p>Best regards,<br>The Gift Card Team</p>
</div>$$, 'welcome', true, '2024-01-01T00:00:00Z'),

('Subscription Renewal Notice', 'Time to Renew Your {{product_name}}!', 
$$<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1f2937;">Hi {{customer_name}}!</h2>
  <p>Your <strong>{{product_name}}</strong> subscription is expiring soon on <strong>{{expiry_date}}</strong>.</p>
  <p>Do not miss out on your favorite content! Renew now to continue enjoying:</p>
  <ul>
    <li>Unlimited access to premium content</li>
    <li>Ad-free experience</li>
    <li>Multiple device streaming</li>
  </ul>
  <div style="text-align: center; margin: 30px 0;">
    <a href="#" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Renew Now</a>
  </div>
  <p>Questions? Contact us at support@giftcards.com</p>
</div>$$, 'renewal_reminder', true, '2024-01-01T00:00:00Z'),

('Order Confirmation', 'Your Order Confirmation - {{product_name}}', 
$$<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1f2937;">Thank You for Your Purchase!</h2>
  <p>Hi {{customer_name}},</p>
  <p>We have received your order and it is being processed. Here are the details:</p>
  <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
    <h3>Order Details</h3>
    <p><strong>Product:</strong> {{product_name}}</p>
    <p><strong>Amount:</strong> ${{order_amount}}</p>
    <p><strong>Valid Until:</strong> {{expiry_date}}</p>
    <p><strong>Order ID:</strong> {{order_id}}</p>
  </div>
  <p>Your gift card or subscription will be activated within 24 hours.</p>
  <p>Thank you for choosing us!</p>
</div>$$, 'custom', true, '2024-01-01T00:00:00Z'),

('Loyalty Milestone', 'Congratulations! You have Earned {{loyalty_points}} Points!', 
$$<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1f2937; text-align: center;">🎉 Milestone Achieved! 🎉</h2>
  <p>Congratulations {{customer_name}}!</p>
  <p>You have reached <strong>{{loyalty_points}} loyalty points</strong>! As a valued customer, you have unlocked special rewards:</p>
  <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
    <h3>Your Rewards</h3>
    <p>💰 $10 off your next purchase of $50+</p>
    <p>🎁 Exclusive access to limited edition gift cards</p>
    <p>⚡ Free expedited delivery on all orders</p>
  </div>
  <p>Use code <strong>LOYAL{{loyalty_points}}</strong> at checkout to redeem your discount!</p>
</div>$$, 'promotional', true, '2024-01-01T00:00:00Z')
ON CONFLICT (name) DO UPDATE SET
  subject = EXCLUDED.subject,
  content = EXCLUDED.content,
  template_type = EXCLUDED.template_type,
  is_active = EXCLUDED.is_active;

-- ============================================================================
-- 5. SMS TEMPLATES FOR CAMPAIGNS  
-- ============================================================================

INSERT INTO public.sms_templates (name, content, template_type, is_active, created_at) VALUES
('Quick Renewal', 'Hi {{customer_name}}! Your {{product_name}} expires on {{expiry_date}}. Renew: bit.ly/renew123', 'renewal_reminder', true, '2024-01-01T00:00:00Z'),
('Flash Sale Alert', 'FLASH SALE! 25% off all gift cards today only. Use code FLASH25. Shop now: bit.ly/shop123', 'promotional', true, '2024-01-01T00:00:00Z'),
('Order Confirmed', 'Thanks {{customer_name}}! Your {{product_name}} order is confirmed. Details: bit.ly/order123', 'custom', true, '2024-01-01T00:00:00Z'),
('Loyalty Reward', 'Congrats {{customer_name}}! You earned {{loyalty_points}} points. Claim reward: bit.ly/reward123', 'promotional', true, '2024-01-01T00:00:00Z'),
('Welcome Message', 'Welcome to Gift Cards! Get 10% off your first purchase with code WELCOME10. Start shopping!', 'welcome', true, '2024-01-01T00:00:00Z')
ON CONFLICT (name) DO UPDATE SET
  content = EXCLUDED.content,
  template_type = EXCLUDED.template_type,
  is_active = EXCLUDED.is_active;

-- ============================================================================
-- 6. SAMPLE CAMPAIGN DATA
-- ============================================================================

INSERT INTO public.campaigns (name, type, subject, content, status, target_audience, total_recipients, successful_sends, failed_sends, open_rate, click_rate, created_at, sent_at) VALUES
('March Promotion Email', 'email', 'Spring Sale - 20% Off All Gift Cards!', 
'<h2>Spring into Savings!</h2><p>Get 20% off all gift cards this March. Use code SPRING20 at checkout.</p>', 
'sent', 
'{"customerStatus": "active", "minSpent": "50"}', 
156, 152, 4, 24.5, 8.2, '2024-03-01T09:00:00Z', '2024-03-01T10:00:00Z'),

('Subscription Renewal SMS', 'sms', '', 
'Hi {{customer_name}}! Your subscription expires soon. Renew now to keep your access active!', 
'sent', 
'{"customerStatus": "active", "hasOrders": "subscription"}', 
89, 87, 2, 0.0, 0.0, '2024-03-15T14:00:00Z', '2024-03-15T14:30:00Z'),

('VIP Customer Exclusive', 'email', 'Exclusive VIP Offer - Limited Time!', 
'<h2>VIP Exclusive Offer</h2><p>As a VIP customer, enjoy 30% off premium subscriptions this week only!</p>', 
'sent', 
'{"loyaltyPoints": ">=50"}', 
12, 12, 0, 58.3, 25.0, '2024-03-20T11:00:00Z', '2024-03-20T12:00:00Z'),

('Gaming Sale Campaign', 'email', 'Gamers Unite! Special Gaming Gift Card Sale', 
'<h2>Level Up Your Gaming!</h2><p>Save big on Steam, PlayStation, and Xbox gift cards. Limited time offer!</p>', 
'sent', 
'{"interests": ["gaming", "steam", "playstation", "xbox"]}', 
78, 76, 2, 31.2, 12.5, '2024-03-25T16:00:00Z', '2024-03-25T17:00:00Z'),

('Monthly Newsletter Draft', 'email', 'Your Monthly Gift Card Update', 
'<h2>What is New This Month</h2><p>Check out our latest products and exclusive member offers!</p>', 
'draft', 
'{"customerStatus": "active"}', 
0, 0, 0, 0.0, 0.0, '2024-03-28T10:00:00Z', NULL)
ON CONFLICT (name) DO UPDATE SET
  status = EXCLUDED.status,
  total_recipients = EXCLUDED.total_recipients,
  successful_sends = EXCLUDED.successful_sends,
  failed_sends = EXCLUDED.failed_sends;

-- ============================================================================
-- 7. DISCOUNT CODES AND PROMOTIONS
-- ============================================================================

INSERT INTO public.discount_codes (code, description, discount_type, discount_value, min_purchase_amount, max_uses, uses_count, is_active, expires_at, created_at) VALUES
('WELCOME10', 'Welcome discount for new customers', 'percentage', 10.00, 25.00, 100, 23, true, '2024-12-31T23:59:59Z', '2024-01-01T00:00:00Z'),
('SPRING20', 'Spring promotion 20% off', 'percentage', 20.00, 50.00, 500, 156, true, '2024-06-30T23:59:59Z', '2024-03-01T00:00:00Z'),
('BULK5', 'Bulk purchase discount', 'fixed', 5.00, 100.00, 1000, 89, true, '2024-12-31T23:59:59Z', '2024-01-01T00:00:00Z'),
('LOYAL50', 'Loyalty milestone reward', 'percentage', 15.00, 0.00, 50, 12, true, '2024-12-31T23:59:59Z', '2024-02-01T00:00:00Z'),
('FLASH25', 'Flash sale limited time', 'percentage', 25.00, 30.00, 200, 67, false, '2024-03-01T23:59:59Z', '2024-02-28T00:00:00Z'),
('STUDENT15', 'Student discount program', 'percentage', 15.00, 20.00, 1000, 234, true, '2024-12-31T23:59:59Z', '2024-01-01T00:00:00Z')
ON CONFLICT (code) DO UPDATE SET
  uses_count = EXCLUDED.uses_count,
  is_active = EXCLUDED.is_active;

-- Display success message
\echo '========================================';
\echo 'SUPABASE AUTH COMPATIBLE DUMMY DATA LOADED!';
\echo '========================================';
\echo 'Database now contains:';
\echo '- 7 product categories';
\echo '- 40+ products across multiple categories';
\echo '- Email and SMS templates for campaigns';
\echo '- Sample marketing campaigns with analytics';
\echo '- Discount codes and promotional data';
\echo '';
\echo 'IMPORTANT NOTES:';
\echo '- Users and Orders are NOT included due to auth constraints';
\echo '- Create users through Supabase Auth dashboard or signup flow';
\echo '- Orders will be created when users make purchases through the app';
\echo '';
\echo 'You can now test:';
\echo '- Product catalog and management';
\echo '- Category management';
\echo '- Campaign and template management';  
\echo '- Discount code management';
\echo '- Once users are created via auth, they can place orders';