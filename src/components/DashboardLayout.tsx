import { ReactNode } from 'react';
import { MessageSquare, Users, FileText, Zap, CreditCard, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Business } from '../lib/supabase';
import { useState } from 'react';

interface DashboardLayoutProps {
  business: Business;
  currentPage: string;
  onPageChange: (page: string) => void;
  children: ReactNode;
}

export function DashboardLayout({ business, currentPage, onPageChange, children }: DashboardLayoutProps) {
  const { signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { id: 'overview', name: 'Overview', icon: MessageSquare },
    { id: 'leads', name: 'Leads', icon: Users },
    { id: 'templates', name: 'Templates', icon: FileText },
    { id: 'automation', name: 'Automation', icon: Zap },
    { id: 'payments', name: 'Payments', icon: CreditCard },
  ];

  const industryLabels = {
    real_estate: 'Real Estate',
    school: 'School',
    sacco: 'SACCO',
    other: 'Other'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen overflow-hidden">
        <aside className={`
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 fixed md:static inset-y-0 left-0 z-50
          w-64 bg-white border-r border-gray-200 transition-transform duration-300
        `}>
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center">
                  <span className="text-xl">💬</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-gray-900 truncate">{business.name}</h2>
                  <p className="text-xs text-gray-500">{industryLabels[business.industry]}</p>
                </div>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onPageChange(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                      ${isActive
                        ? 'bg-green-50 text-green-600'
                        : 'text-gray-700 hover:bg-gray-50'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    {item.name}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-gray-200">
              <button
                onClick={() => signOut()}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <main className="flex-1 overflow-y-auto">
          <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-4 md:px-8">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                <Menu className="w-6 h-6" />
              </button>
              <div className="flex-1 md:flex-none">
                <h1 className="text-2xl font-bold text-gray-900">
                  {navigation.find(n => n.id === currentPage)?.name || 'Dashboard'}
                </h1>
              </div>
            </div>
          </div>

          <div className="p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}