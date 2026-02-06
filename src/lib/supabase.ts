import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Business = {
  id: string;
  owner_id: string;
  name: string;
  industry: 'real_estate' | 'school' | 'sacco' | 'other';
  phone_number?: string;
  mpesa_shortcode?: string;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type Lead = {
  id: string;
  business_id: string;
  phone_number: string;
  name?: string;
  status: 'new' | 'qualified' | 'unqualified' | 'converted';
  score: number;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type Conversation = {
  id: string;
  business_id: string;
  lead_id: string;
  message: string;
  sender: 'lead' | 'business' | 'bot';
  created_at: string;
};

export type Template = {
  id: string;
  business_id?: string;
  name: string;
  industry: string;
  trigger_type: 'greeting' | 'inquiry' | 'booking' | 'payment' | 'followup';
  message_template: string;
  is_active: boolean;
  created_at: string;
};

export type AutomationRule = {
  id: string;
  business_id: string;
  name: string;
  trigger_keywords: string[];
  conditions: Record<string, unknown>;
  action_type: 'send_message' | 'qualify_lead' | 'request_payment' | 'transfer_to_human';
  action_data: Record<string, unknown>;
  priority: number;
  is_active: boolean;
  created_at: string;
};

export type Payment = {
  id: string;
  business_id: string;
  lead_id: string;
  amount: number;
  mpesa_receipt?: string;
  status: 'pending' | 'completed' | 'failed';
  payment_type: 'booking_fee' | 'deposit' | 'full_payment';
  created_at: string;
};