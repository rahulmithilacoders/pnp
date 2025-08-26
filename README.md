# Gift Card Management System 🎁

A lovable Supabase-powered system for selling and managing gift cards and subscriptions (Netflix, Prime Video, etc.) with automated renewals and notifications.

## ✅ Complete CRUD Management System 

### 🏗️ **Full CRUD Operations Working**
All Create, Read, Update, Delete operations are fully functional for:

#### **👥 Customer Management**
- ✅ **Complete CRUD**: Create, edit, delete, view customers
- ✅ **Advanced Search & Filtering**: Real-time search, status filtering
- ✅ **Bulk Operations**: Mass activate/deactivate/delete customers
- ✅ **Customer Profiles**: Loyalty points, spending tracking, notes
- ✅ **Data Validation**: Email validation, phone number formatting

#### **📦 Product Management**  
- ✅ **Full Product CRUD**: Create, edit, delete products with all fields
- ✅ **Category Organization**: Product categorization with icons
- ✅ **Advanced Features**: Stock management, discount pricing, tags
- ✅ **Filtering System**: Filter by category, status, type
- ✅ **Bulk Operations**: Mass status updates, bulk deletion

#### **🛍️ Order Management**
- ✅ **Complete Order CRUD**: Create, edit, delete, view orders
- ✅ **Smart Calculations**: Auto-calculate expiry dates based on product validity
- ✅ **Payment Tracking**: Payment status, transaction IDs, payment methods
- ✅ **Advanced Filtering**: Filter by order status, payment status, dates
- ✅ **Order Intelligence**: Discount applications, price calculations

#### **📧 Email Campaign CRUD**
- ✅ **Campaign Management**: Full CRUD for email campaigns
- ✅ **Template Integration**: Use pre-built or custom email templates
- ✅ **Audience Targeting**: Sophisticated customer segmentation
- ✅ **Campaign Analytics**: Track opens, clicks, delivery rates
- ✅ **Personalization**: Dynamic content with customer variables

#### **📱 SMS Campaign CRUD** 
- ✅ **SMS Campaign Management**: Complete CRUD operations
- ✅ **Character Counting**: Real-time SMS length and segment calculation
- ✅ **Cost Estimation**: Automatic SMS cost calculation
- ✅ **Template System**: Pre-built SMS templates with personalization
- ✅ **Provider Integration**: Support for Twilio, Nexmo, AWS SNS

### 🛠️ **Advanced Features**

#### **⚙️ Settings & Configuration**
- ✅ **Email Provider Setup**: SMTP, Mailgun, SendGrid, Resend configuration
- ✅ **SMS Provider Setup**: Twilio, Nexmo/Vonage, AWS SNS configuration  
- ✅ **Connection Testing**: Test email and SMS connectivity
- ✅ **Company Settings**: Branding, support information
- ✅ **Persistent Settings**: Settings saved and loaded automatically

#### **🎨 User Experience**
- ✅ **Dark/Light Mode**: Full theme support with system detection
- ✅ **Responsive Design**: Mobile-first, works on all devices
- ✅ **Clean UI**: Minimalistic design without animations
- ✅ **Advanced Data Tables**: 
  - Real-time search and filtering
  - Sorting by any column
  - Pagination with customizable page sizes
  - Bulk selection and operations
  - Loading states and error handling

#### **🔐 Security & Data Management**
- ✅ **Row Level Security**: Supabase RLS policies implemented
- ✅ **Data Validation**: Client and server-side validation
- ✅ **Error Handling**: Comprehensive error messages and recovery
- ✅ **Type Safety**: Full TypeScript implementation
- ✅ **Secure Authentication**: Supabase Auth with automatic session management

## Tech Stack

- **Frontend**: React.js with TypeScript
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Styling**: Tailwind CSS
- **Authentication**: Supabase Auth

## Project Structure

```
src/
├── components/
│   ├── Auth.tsx           # Login/Signup component
│   └── Dashboard.tsx      # Admin dashboard
├── contexts/
│   └── AuthContext.tsx    # Authentication context
├── lib/
│   └── supabase.ts       # Supabase client and types
└── App.tsx               # Main app component
```

## Setup Instructions

### 1. Clone and Install

```bash
cd gift-card-system
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key
3. Create a `.env.local` file:

```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Setup

Run the SQL in `supabase/schema.sql` in your Supabase SQL editor:

- Creates `users`, `products`, and `orders` tables
- Sets up Row Level Security (RLS) policies
- Inserts sample products (Netflix, Prime Video, Spotify)
- Creates automatic expiry date calculation

### 4. Run the Application

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Database Schema

### Tables

- **users**: Customer information (extends Supabase auth.users)
- **products**: Gift cards and subscriptions with pricing and validity
- **orders**: Purchase records with automatic expiry calculation

### Key Features

- **Automatic Expiry**: Orders automatically calculate expiry dates based on product validity
- **Row Level Security**: Users can only see their own data
- **Real-time Updates**: Dashboard updates in real-time when order status changes

## Usage

### Admin Dashboard

1. **Orders Tab**: View all orders with status management
2. **Products Tab**: See available gift cards and subscriptions  
3. **Users Tab**: Customer list with order counts
4. **Quick Stats**: Total orders, active orders, and expiring soon

### Manual Renewal Tracking

Admins can update order status:
- **Active**: Currently valid
- **Expired**: Past expiry date
- **Renewed**: Manually renewed by admin

## Upcoming Phases

### Phase 2: Notifications & Tracking 📩
- Automated email/SMS reminders
- Supabase Edge Functions for cron jobs
- Export functionality

### Phase 3: Renewals & Customer Portal 🔁
- Payment integration (Stripe/PayPal)
- Customer self-service portal
- One-click renewals

### Phase 4: Advanced Automation & Growth 🚀
- AI-powered upselling
- Campaign management
- Analytics dashboard

## Development

### Available Scripts

- `npm start` - Development server
- `npm test` - Run tests
- `npm run build` - Production build

### Environment Variables

Copy `.env.example` to `.env.local` and add your Supabase credentials.
