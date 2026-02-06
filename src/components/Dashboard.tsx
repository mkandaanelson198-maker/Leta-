import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Business } from '../lib/supabase';
import { DashboardLayout } from './DashboardLayout';
import { OnboardingFlow } from './OnboardingFlow';
import { Overview } from './pages/Overview';
import { LeadsPage } from './pages/LeadsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { AutomationPage } from './pages/AutomationPage';
import { PaymentsPage } from './pages/PaymentsPage';

export function Dashboard() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState('overview');
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadBusiness();
    }
  }, [user]);

  const loadBusiness = async () => {
    try {
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('owner_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      setBusiness(data);
    } catch (error) {
      console.error('Error loading business:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!business) {
    return <OnboardingFlow onComplete={loadBusiness} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'overview':
        return <Overview business={business} />;
      case 'leads':
        return <LeadsPage business={business} />;
      case 'templates':
        return <TemplatesPage business={business} />;
      case 'automation':
        return <AutomationPage business={business} />;
      case 'payments':
        return <PaymentsPage business={business} />;
      default:
        return <Overview business={business} />;
    }
  };

  return (
    <DashboardLayout
      business={business}
      currentPage={currentPage}
      onPageChange={setCurrentPage}
    >
      {renderPage()}
    </DashboardLayout>
  );
}