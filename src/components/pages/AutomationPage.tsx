import { useState, useEffect } from 'react';
import { Plus, Zap, Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { supabase, Business, AutomationRule } from '../../lib/supabase';

interface AutomationPageProps {
  business: Business;
}

export function AutomationPage({ business }: AutomationPageProps) {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    trigger_keywords: '',
    action_type: 'send_message' as const,
    action_data: { message: '' },
    priority: 5,
  });

  useEffect(() => {
    loadRules();
  }, [business.id]);

  const loadRules = async () => {
    try {
      const { data, error } = await supabase
        .from('automation_rules')
        .select('*')
        .eq('business_id', business.id)
        .order('priority', { ascending: false });

      if (error) throw error;
      setRules(data || []);
    } catch (error) {
      console.error('Error loading rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const keywords = formData.trigger_keywords
        .split(',')
        .map((k) => k.trim().toLowerCase())
        .filter((k) => k.length > 0);

      const { error } = await supabase.from('automation_rules').insert([
        {
          business_id: business.id,
          name: formData.name,
          trigger_keywords: keywords,
          action_type: formData.action_type,
          action_data: formData.action_data,
          priority: formData.priority,
          is_active: true,
        },
      ]);

      if (error) throw error;
      setShowCreateModal(false);
      setFormData({
        name: '',
        trigger_keywords: '',
        action_type: 'send_message',
        action_data: { message: '' },
        priority: 5,
      });
      loadRules();
    } catch (error) {
      console.error('Error creating rule:', error);
      alert('Failed to create automation rule');
    }
  };

  const toggleRuleStatus = async (rule: AutomationRule) => {
    try {
      const { error } = await supabase
        .from('automation_rules')
        .update({ is_active: !rule.is_active })
        .eq('id', rule.id);

      if (error) throw error;
      loadRules();
    } catch (error) {
      console.error('Error updating rule:', error);
    }
  };

  const getActionBadge = (actionType: string) => {
    const styles = {
      send_message: 'bg-blue-100 text-blue-700',
      qualify_lead: 'bg-green-100 text-green-700',
      request_payment: 'bg-orange-100 text-orange-700',
      transfer_to_human: 'bg-purple-100 text-purple-700',
    };
    return styles[actionType as keyof typeof styles] || styles.send_message;
  };

  const actionLabels = {
    send_message: 'Send Message',
    qualify_lead: 'Qualify Lead',
    request_payment: 'Request Payment',
    transfer_to_human: 'Transfer to Human',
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
          <h2 className="text-2xl font-bold text-gray-900">Automation Rules</h2>
          <p className="text-gray-600 mt-1">Configure smart responses and actions for incoming messages</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Rule
        </button>
      </div>

      <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <Zap className="w-8 h-8" />
          <h3 className="text-xl font-bold">Smart Automation Features</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <div className="font-semibold mb-1">Keyword Triggers</div>
            <div className="text-sm text-green-100">Auto-respond to specific words or phrases</div>
          </div>
          <div>
            <div className="font-semibold mb-1">Lead Qualification</div>
            <div className="text-sm text-green-100">Score and filter serious buyers automatically</div>
          </div>
          <div>
            <div className="font-semibold mb-1">Payment Requests</div>
            <div className="text-sm text-green-100">Send M-Pesa payment prompts instantly</div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {rules.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
            <Zap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No automation rules yet</h3>
            <p className="text-gray-600 mb-6">
              Create your first automation rule to start responding to leads 24/7
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Your First Rule
            </button>
          </div>
        ) : (
          rules.map((rule) => (
            <div
              key={rule.id}
              className={`bg-white rounded-xl p-6 shadow-sm border-2 transition-all ${
                rule.is_active ? 'border-green-200' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="font-semibold text-gray-900 text-lg">{rule.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getActionBadge(rule.action_type)}`}>
                      {actionLabels[rule.action_type]}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                      Priority: {rule.priority}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-1">Trigger Keywords:</div>
                      <div className="flex flex-wrap gap-2">
                        {rule.trigger_keywords.map((keyword, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>

                    {rule.action_type === 'send_message' && rule.action_data.message && (
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-1">Response Message:</div>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-sm text-gray-700">{rule.action_data.message as string}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => toggleRuleStatus(rule)}
                    className={`p-2 rounded-lg transition-colors ${
                      rule.is_active
                        ? 'bg-green-100 text-green-600 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                    }`}
                  >
                    {rule.is_active ? (
                      <ToggleRight className="w-6 h-6" />
                    ) : (
                      <ToggleLeft className="w-6 h-6" />
                    )}
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Edit className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5 text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Create Automation Rule</h3>
            <form onSubmit={handleCreateRule} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rule Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., Respond to price inquiries"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trigger Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.trigger_keywords}
                  onChange={(e) => setFormData({ ...formData, trigger_keywords: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="price, cost, how much, bei gani"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Messages containing any of these keywords will trigger this rule
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Action Type
                </label>
                <select
                  value={formData.action_type}
                  onChange={(e) => setFormData({ ...formData, action_type: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="send_message">Send Message</option>
                  <option value="qualify_lead">Qualify Lead</option>
                  <option value="request_payment">Request Payment</option>
                  <option value="transfer_to_human">Transfer to Human</option>
                </select>
              </div>

              {formData.action_type === 'send_message' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Response Message
                  </label>
                  <textarea
                    value={formData.action_data.message}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        action_data: { message: e.target.value },
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    rows={4}
                    placeholder="The automated message to send..."
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority (1-10, higher = runs first)
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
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
                  Create Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}