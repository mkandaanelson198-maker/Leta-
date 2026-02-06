import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Building2, GraduationCap, Landmark, Briefcase } from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    phone_number: '',
    mpesa_shortcode: '',
  });

  const industries = [
    { id: 'real_estate', name: 'Real Estate', icon: Building2, description: 'Property sales & rentals' },
    { id: 'school', name: 'School', icon: GraduationCap, description: 'Education institutions' },
    { id: 'sacco', name: 'SACCO', icon: Landmark, description: 'Savings & credit' },
    { id: 'other', name: 'Other', icon: Briefcase, description: 'Other business' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('businesses')
        .insert([
          {
            owner_id: user?.id,
            name: formData.name,
            industry: formData.industry,
            phone_number: formData.phone_number,
            mpesa_shortcode: formData.mpesa_shortcode,
          },
        ]);

      if (error) throw error;
      onComplete();
    } catch (error) {
      console.error('Error creating business:', error);
      alert('Failed to create business. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Welcome!</h1>
              <p className="text-gray-600 mt-1">Let's set up your WhatsApp automation in 10 minutes</p>
            </div>
            <div className="text-sm text-gray-500">
              Step {step} of 2
            </div>
          </div>
          <div className="flex gap-2">
            <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-green-500' : 'bg-gray-200'}`} />
            <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-green-500' : 'bg-gray-200'}`} />
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Choose your industry</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {industries.map((industry) => {
                    const Icon = industry.icon;
                    return (
                      <button
                        key={industry.id}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, industry: industry.id });
                          setStep(2);
                        }}
                        className={`
                          p-6 rounded-xl border-2 transition-all text-left
                          ${formData.industry === industry.id
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-green-300'
                          }
                        `}
                      >
                        <Icon className={`w-8 h-8 mb-3 ${
                          formData.industry === industry.id ? 'text-green-600' : 'text-gray-400'
                        }`} />
                        <h3 className="font-semibold text-gray-900 mb-1">{industry.name}</h3>
                        <p className="text-sm text-gray-600">{industry.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Business details</h2>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      Business Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., Nairobi Properties Ltd"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                      WhatsApp Business Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={formData.phone_number}
                      onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="254712345678"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Your WhatsApp business phone number (with country code)
                    </p>
                  </div>

                  <div>
                    <label htmlFor="mpesa" className="block text-sm font-medium text-gray-700 mb-2">
                      M-Pesa Till/Paybill Number
                    </label>
                    <input
                      id="mpesa"
                      type="text"
                      value={formData.mpesa_shortcode}
                      onChange={(e) => setFormData({ ...formData, mpesa_shortcode: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="123456"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      For collecting booking fees and payments
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading || !formData.name}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Complete Setup'}
                </button>
              </div>
            </div>
          )}
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
            <span className="text-green-600 font-semibold">✓</span>
            <span>M-Pesa integrated</span>
            <span className="mx-2">•</span>
            <span className="text-green-600 font-semibold">✓</span>
            <span>Sheng-ready AI</span>
            <span className="mx-2">•</span>
            <span className="text-green-600 font-semibold">✓</span>
            <span>Pre-built templates</span>
          </div>
        </div>
      </div>
    </div>
  );
}