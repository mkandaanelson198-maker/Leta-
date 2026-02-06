import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Copy } from 'lucide-react';
import { supabase, Business, Template } from '../../lib/supabase';

interface TemplatesPageProps {
  business: Business;
}

export function TemplatesPage({ business }: TemplatesPageProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    trigger_type: 'greeting' as const,
    message_template: '',
  });

  useEffect(() => {
    loadTemplates();
  }, [business.id]);

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('templates')
        .select('*')
        .or(`business_id.eq.${business.id},business_id.is.null`)
        .eq('industry', business.industry)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('templates').insert([
        {
          business_id: business.id,
          name: formData.name,
          industry: business.industry,
          trigger_type: formData.trigger_type,
          message_template: formData.message_template,
          is_active: true,
        },
      ]);

      if (error) throw error;
      setShowCreateModal(false);
      setFormData({ name: '', trigger_type: 'greeting', message_template: '' });
      loadTemplates();
    } catch (error) {
      console.error('Error creating template:', error);
      alert('Failed to create template');
    }
  };

  const handleCopyTemplate = async (template: Template) => {
    try {
      const { error } = await supabase.from('templates').insert([
        {
          business_id: business.id,
          name: `${template.name} (Copy)`,
          industry: business.industry,
          trigger_type: template.trigger_type,
          message_template: template.message_template,
          is_active: true,
        },
      ]);

      if (error) throw error;
      loadTemplates();
    } catch (error) {
      console.error('Error copying template:', error);
      alert('Failed to copy template');
    }
  };

  const getTriggerBadge = (triggerType: string) => {
    const styles = {
      greeting: 'bg-blue-100 text-blue-700',
      inquiry: 'bg-purple-100 text-purple-700',
      booking: 'bg-green-100 text-green-700',
      payment: 'bg-orange-100 text-orange-700',
      followup: 'bg-gray-100 text-gray-700',
    };
    return styles[triggerType as keyof typeof styles] || styles.greeting;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Message Templates</h2>
          <p className="text-gray-600 mt-1">Pre-built industry-specific responses for your business</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Template
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {templates.map((template) => (
          <div
            key={template.id}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-gray-900">{template.name}</h3>
                  {!template.business_id && (
                    <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full font-medium">
                      System
                    </span>
                  )}
                </div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getTriggerBadge(template.trigger_type)}`}>
                  {template.trigger_type}
                </span>
              </div>
              {template.business_id && (
                <div className="flex gap-2">
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Edit className="w-4 h-4 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {template.message_template}
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                Variables: {'{{'} name {'}'}, {'{{'} business_name {'}'}, {'{{'} amount {'}'}
              </div>
              {!template.business_id && (
                <button
                  onClick={() => handleCopyTemplate(template)}
                  className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700 font-medium"
                >
                  <Copy className="w-4 h-4" />
                  Copy
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Create New Template</h3>
            <form onSubmit={handleCreateTemplate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., Property Inquiry Response"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trigger Type
                </label>
                <select
                  value={formData.trigger_type}
                  onChange={(e) => setFormData({ ...formData, trigger_type: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="greeting">Greeting</option>
                  <option value="inquiry">Inquiry</option>
                  <option value="booking">Booking</option>
                  <option value="payment">Payment</option>
                  <option value="followup">Follow-up</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message Template
                </label>
                <textarea
                  value={formData.message_template}
                  onChange={(e) => setFormData({ ...formData, message_template: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  rows={6}
                  placeholder="Use variables like {{name}}, {{business_name}}, {{amount}}"
                  required
                />
                <p className="text-xs text-gray-500 mt-2">
                  Available variables: {'{{'} name {'}'}, {'{{'} business_name {'}'}, {'{{'} amount {'}'}, {'{{'} shortcode {'}'}
                </p>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                >
                  Create Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}