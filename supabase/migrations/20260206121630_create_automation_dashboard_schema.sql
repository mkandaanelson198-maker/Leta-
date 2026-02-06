/*
  # WhatsApp Automation Dashboard Schema

  ## Overview
  Database schema for a WhatsApp automation platform targeting Kenyan SMEs.
  Supports lead management, automated responses, M-Pesa payments, and industry-specific templates.

  ## New Tables
  
  ### 1. businesses
  - `id` (uuid, primary key) - Unique business identifier
  - `owner_id` (uuid) - References auth.users
  - `name` (text) - Business name
  - `industry` (text) - Industry type (real_estate, school, sacco)
  - `phone_number` (text) - WhatsApp business phone number
  - `mpesa_shortcode` (text) - M-Pesa business shortcode
  - `settings` (jsonb) - Business-specific settings
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. leads
  - `id` (uuid, primary key) - Unique lead identifier
  - `business_id` (uuid) - References businesses table
  - `phone_number` (text) - Lead's phone number
  - `name` (text) - Lead's name
  - `status` (text) - Lead status (new, qualified, unqualified, converted)
  - `score` (integer) - Lead quality score (0-100)
  - `metadata` (jsonb) - Additional lead information
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. conversations
  - `id` (uuid, primary key) - Unique conversation identifier
  - `business_id` (uuid) - References businesses table
  - `lead_id` (uuid) - References leads table
  - `message` (text) - Message content
  - `sender` (text) - Sender type (lead, business, bot)
  - `created_at` (timestamptz) - Message timestamp

  ### 4. templates
  - `id` (uuid, primary key) - Unique template identifier
  - `business_id` (uuid, nullable) - References businesses table (null for system templates)
  - `name` (text) - Template name
  - `industry` (text) - Target industry
  - `trigger_type` (text) - When to trigger (greeting, inquiry, booking, payment)
  - `message_template` (text) - Message template with placeholders
  - `is_active` (boolean) - Whether template is active
  - `created_at` (timestamptz) - Record creation timestamp

  ### 5. automation_rules
  - `id` (uuid, primary key) - Unique rule identifier
  - `business_id` (uuid) - References businesses table
  - `name` (text) - Rule name
  - `trigger_keywords` (text[]) - Keywords that trigger the rule
  - `conditions` (jsonb) - Rule conditions
  - `action_type` (text) - Action to perform (send_message, qualify_lead, request_payment)
  - `action_data` (jsonb) - Action-specific data
  - `priority` (integer) - Rule priority (higher = executed first)
  - `is_active` (boolean) - Whether rule is active
  - `created_at` (timestamptz) - Record creation timestamp

  ### 6. payments
  - `id` (uuid, primary key) - Unique payment identifier
  - `business_id` (uuid) - References businesses table
  - `lead_id` (uuid) - References leads table
  - `amount` (decimal) - Payment amount
  - `mpesa_receipt` (text) - M-Pesa transaction ID
  - `status` (text) - Payment status (pending, completed, failed)
  - `payment_type` (text) - Type of payment (booking_fee, deposit, full_payment)
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - RLS enabled on all tables
  - Businesses can only access their own data
  - System templates are readable by all authenticated users
  - Authenticated users can create and manage their own businesses
*/

-- Create businesses table
CREATE TABLE IF NOT EXISTS businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) NOT NULL,
  name text NOT NULL,
  industry text NOT NULL CHECK (industry IN ('real_estate', 'school', 'sacco', 'other')),
  phone_number text,
  mpesa_shortcode text,
  settings jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  phone_number text NOT NULL,
  name text,
  status text DEFAULT 'new' CHECK (status IN ('new', 'qualified', 'unqualified', 'converted')),
  score integer DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  lead_id uuid REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL,
  sender text NOT NULL CHECK (sender IN ('lead', 'business', 'bot')),
  created_at timestamptz DEFAULT now()
);

-- Create templates table
CREATE TABLE IF NOT EXISTS templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  industry text NOT NULL,
  trigger_type text NOT NULL CHECK (trigger_type IN ('greeting', 'inquiry', 'booking', 'payment', 'followup')),
  message_template text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create automation_rules table
CREATE TABLE IF NOT EXISTS automation_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  trigger_keywords text[] DEFAULT ARRAY[]::text[],
  conditions jsonb DEFAULT '{}'::jsonb,
  action_type text NOT NULL CHECK (action_type IN ('send_message', 'qualify_lead', 'request_payment', 'transfer_to_human')),
  action_data jsonb DEFAULT '{}'::jsonb,
  priority integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  lead_id uuid REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  amount decimal(10,2) NOT NULL,
  mpesa_receipt text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  payment_type text NOT NULL CHECK (payment_type IN ('booking_fee', 'deposit', 'full_payment')),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_businesses_owner ON businesses(owner_id);
CREATE INDEX IF NOT EXISTS idx_leads_business ON leads(business_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_conversations_business ON conversations(business_id);
CREATE INDEX IF NOT EXISTS idx_conversations_lead ON conversations(lead_id);
CREATE INDEX IF NOT EXISTS idx_templates_industry ON templates(industry);
CREATE INDEX IF NOT EXISTS idx_automation_rules_business ON automation_rules(business_id);
CREATE INDEX IF NOT EXISTS idx_payments_business ON payments(business_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- Enable Row Level Security
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for businesses
CREATE POLICY "Users can view own businesses"
  ON businesses FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can create own businesses"
  ON businesses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update own businesses"
  ON businesses FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can delete own businesses"
  ON businesses FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

-- RLS Policies for leads
CREATE POLICY "Business owners can view their leads"
  ON leads FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = leads.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can create leads"
  ON leads FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = leads.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can update their leads"
  ON leads FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = leads.business_id
      AND businesses.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = leads.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can delete their leads"
  ON leads FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = leads.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

-- RLS Policies for conversations
CREATE POLICY "Business owners can view their conversations"
  ON conversations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = conversations.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can create conversations"
  ON conversations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = conversations.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

-- RLS Policies for templates
CREATE POLICY "Users can view system and own templates"
  ON templates FOR SELECT
  TO authenticated
  USING (
    business_id IS NULL OR
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = templates.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can create templates"
  ON templates FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = templates.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can update own templates"
  ON templates FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = templates.business_id
      AND businesses.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = templates.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can delete own templates"
  ON templates FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = templates.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

-- RLS Policies for automation_rules
CREATE POLICY "Business owners can view their automation rules"
  ON automation_rules FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = automation_rules.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can create automation rules"
  ON automation_rules FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = automation_rules.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can update their automation rules"
  ON automation_rules FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = automation_rules.business_id
      AND businesses.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = automation_rules.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can delete their automation rules"
  ON automation_rules FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = automation_rules.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

-- RLS Policies for payments
CREATE POLICY "Business owners can view their payments"
  ON payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = payments.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can create payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = payments.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can update their payments"
  ON payments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = payments.business_id
      AND businesses.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = payments.business_id
      AND businesses.owner_id = auth.uid()
    )
  );

-- Insert system templates for each industry
INSERT INTO templates (business_id, name, industry, trigger_type, message_template, is_active)
VALUES
  -- Real Estate Templates
  (NULL, 'Real Estate Greeting', 'real_estate', 'greeting', 'Hi {{name}}! 👋 Welcome to {{business_name}}. I''m here to help you find your dream property in Kenya. Are you looking to buy, rent, or sell?', true),
  (NULL, 'Real Estate Inquiry', 'real_estate', 'inquiry', 'Great choice! For {{property_type}} in {{location}}, we have several options. What''s your budget range? This helps me show you the best matches. 🏠', true),
  (NULL, 'Real Estate Booking', 'real_estate', 'booking', 'Excellent! To secure your viewing slot for {{date}}, we require a small booking fee of KES {{amount}}. Pay via M-Pesa to {{shortcode}}. Once confirmed, I''ll send you all the details. Sawa?', true),
  
  -- School Templates
  (NULL, 'School Greeting', 'school', 'greeting', 'Karibu to {{business_name}}! 📚 Thank you for your interest in quality education for your child. Which grade/class are you inquiring about?', true),
  (NULL, 'School Inquiry', 'school', 'inquiry', 'Perfect! For {{grade}}, our fees are KES {{amount}} per term. This includes tuition, meals, and all learning materials. Would you like to schedule a school tour?', true),
  (NULL, 'School Booking', 'school', 'booking', 'Fantastic! To reserve a spot for {{student_name}} in {{grade}}, kindly pay the registration fee of KES {{amount}} to our M-Pesa till {{shortcode}}. Tutalipa pamoja! 📖', true),
  
  -- SACCO Templates
  (NULL, 'SACCO Greeting', 'sacco', 'greeting', 'Habari! Welcome to {{business_name}} SACCO. 💰 We''re here to help you save and grow. Are you interested in savings, loans, or membership?', true),
  (NULL, 'SACCO Inquiry', 'sacco', 'inquiry', 'Great! For {{product_type}}, here are the details:\n- Interest Rate: {{rate}}%\n- Min Amount: KES {{min_amount}}\n- Max Amount: KES {{max_amount}}\nWould you like to proceed with an application?', true),
  (NULL, 'SACCO Payment', 'sacco', 'payment', 'To complete your {{product_type}} application, please pay the processing fee of KES {{amount}} via M-Pesa to {{shortcode}}. Reference: {{reference}}. Asante sana!', true)
ON CONFLICT DO NOTHING;