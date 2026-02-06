import { useState, useEffect } from 'react';
import { Users, MessageSquare, TrendingUp, DollarSign } from 'lucide-react';
import { supabase, Business } from '../../lib/supabase';

interface OverviewProps {
  business: Business;
}

interface Stats {
  totalLeads: number;
  qualifiedLeads: number;
  totalConversations: number;
  totalRevenue: number;
  newLeadsToday: number;
  conversionRate: number;
}

export function Overview({ business }: OverviewProps) {
  const [stats, setStats] = useState<Stats>({
    totalLeads: 0,
    qualifiedLeads: 0,
    totalConversations: 0,
    totalRevenue: 0,
    newLeadsToday: 0,
    conversionRate: 0,
  });
  const [recentLeads, setRecentLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
    loadRecentLeads();
  }, [business.id]);

  const loadStats = async () => {
    try {
      const [leadsResult, conversationsResult, paymentsResult] = await Promise.all([
        supabase
          .from('leads')
          .select('*', { count: 'exact' })
          .eq('business_id', business.id),
        supabase
          .from('conversations')
          .select('*', { count: 'exact' })
          .eq('business_id', business.id),
        supabase
          .from('payments')
          .select('amount')
          .eq('business_id', business.id)
          .eq('status', 'completed'),
      ]);

      const qualifiedCount = leadsResult.data?.filter(l => l.status === 'qualified').length || 0;
      const convertedCount = leadsResult.data?.filter(l => l.status === 'converted').length || 0;
      const totalRevenue = paymentsResult.data?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
      const totalLeads = leadsResult.count || 0;
      const conversionRate = totalLeads > 0 ? (convertedCount / totalLeads) * 100 : 0;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const newLeadsToday = leadsResult.data?.filter(l =>
        new Date(l.created_at) >= today
      ).length || 0;

      setStats({
        totalLeads,
        qualifiedLeads: qualifiedCount,
        totalConversations: conversationsResult.count || 0,
        totalRevenue,
        newLeadsToday,
        conversionRate,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRecentLeads = async () => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('business_id', business.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setRecentLeads(data || []);
    } catch (error) {
      console.error('Error loading recent leads:', error);
    }
  };

  const statCards = [
    {
      title: 'Total Leads',
      value: stats.totalLeads,
      subtext: `${stats.newLeadsToday} new today`,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      title: 'Qualified Leads',
      value: stats.qualifiedLeads,
      subtext: `${stats.conversionRate.toFixed(1)}% conversion`,
      icon: TrendingUp,
      color: 'bg-green-500',
    },
    {
      title: 'Conversations',
      value: stats.totalConversations,
      subtext: 'Total messages',
      icon: MessageSquare,
      color: 'bg-purple-500',
    },
    {
      title: 'Revenue',
      value: `KES ${stats.totalRevenue.toLocaleString()}`,
      subtext: 'Total collected',
      icon: DollarSign,
      color: 'bg-orange-500',
    },
  ];

  const getStatusBadge = (status: string) => {
    const styles = {
      new: 'bg-blue-100 text-blue-700',
      qualified: 'bg-green-100 text-green-700',
      unqualified: 'bg-gray-100 text-gray-700',
      converted: 'bg-purple-100 text-purple-700',
    };
    return styles[status as keyof typeof styles] || styles.new;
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                <p className="text-xs text-gray-500 mt-1">{stat.subtext}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Recent Leads</h2>
          <span className="text-sm text-gray-500">{recentLeads.length} total</span>
        </div>

        {recentLeads.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No leads yet</p>
            <p className="text-sm text-gray-400 mt-1">Your leads will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentLeads.map((lead) => (
              <div
                key={lead.id}
                className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {lead.name ? lead.name[0].toUpperCase() : '?'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{lead.name || 'Unknown'}</p>
                      <p className="text-sm text-gray-500">{lead.phone_number}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">Score: {lead.score}/100</p>
                    <p className="text-xs text-gray-500">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(lead.status)}`}>
                    {lead.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white">
        <h3 className="text-xl font-bold mb-2">Your "Aha!" Moment Awaits</h3>
        <p className="text-green-100 mb-4">
          Wake up to qualified leads and confirmed bookings without typing a single word.
          Your automation is working 24/7 while you focus on closing deals.
        </p>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.qualifiedLeads}</div>
            <div className="text-sm text-green-100">Qualified</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.totalConversations}</div>
            <div className="text-sm text-green-100">Auto-Replies</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">24/7</div>
            <div className="text-sm text-green-100">Active</div>
          </div>
        </div>
      </div>
    </div>
  );
}