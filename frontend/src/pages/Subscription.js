import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { Check, Sparkles, Zap, Crown } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Subscription = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (packageId) => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/payments/checkout`,
        { package_id: packageId },
        { withCredentials: true }
      );
      
      window.location.href = response.data.url;
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Failed to create checkout session');
      setLoading(false);
    }
  };

  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      features: [
        'Access to 300+ problems',
        'Basic analytics',
        'Community support',
        '1 AI hint per day',
        'Public contests'
      ],
      cta: 'Current Plan',
      current: user?.subscription_type === 'free',
      disabled: true
    },
    {
      name: 'Pro Monthly',
      price: '$9.99',
      period: 'per month',
      packageId: 'pro_monthly',
      features: [
        'All Free features',
        'Access to 500+ premium problems',
        'Unlimited AI hints',
        'Advanced analytics & insights',
        'Mock interview sessions',
        'Priority support',
        'Exclusive contests',
        'Solution videos'
      ],
      cta: 'Subscribe Monthly',
      highlight: true
    },
    {
      name: 'Pro Yearly',
      price: '$99.99',
      period: 'per year',
      packageId: 'pro_yearly',
      badge: 'Save $20',
      features: [
        'All Pro Monthly features',
        'Save 17% vs monthly',
        '2 months free',
        'Early access to new features',
        'Downloadable certificates'
      ],
      cta: 'Subscribe Yearly'
    }
  ];

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-white overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto" data-testid="subscription-main">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl font-bold mb-4">
              Unlock Your Full Potential
            </h1>
            <p className="text-zinc-400 text-xl">Choose the perfect plan for your coding journey</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative p-8 rounded-2xl backdrop-blur-xl border transition-all ${
                  plan.highlight
                    ? 'bg-gradient-to-b from-primary/20 to-purple-600/20 border-primary scale-105'
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-primary to-purple-600 rounded-full text-sm font-semibold">
                    {plan.badge}
                  </div>
                )}
                {plan.highlight && (
                  <div className="absolute -top-4 right-4">
                    <Crown className="w-8 h-8 text-yellow-400" />
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-zinc-400">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-zinc-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => !plan.disabled && handleSubscribe(plan.packageId)}
                  disabled={plan.disabled || loading}
                  data-testid={`subscribe-${plan.name.toLowerCase().replace(' ', '-')}`}
                  className={`w-full h-12 font-semibold ${
                    plan.highlight
                      ? 'bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-[0_0_20px_rgba(124,58,237,0.4)]'
                      : plan.disabled
                      ? 'bg-white/10 cursor-not-allowed'
                      : 'bg-white/5 hover:bg-white/10 border border-white/20'
                  }`}
                >
                  {loading ? 'Processing...' : plan.cta}
                </Button>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-16 max-w-4xl mx-auto"
          >
            <h2 className="text-3xl font-bold text-center mb-8">Why Go Pro?</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">AI-Powered Learning</h3>
                <p className="text-zinc-400">Get unlimited intelligent hints that guide you without spoiling solutions</p>
              </div>
              <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Accelerate Growth</h3>
                <p className="text-zinc-400">Access premium problems and mock interviews to ace your coding interviews</p>
              </div>
              <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center mb-4">
                  <Crown className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Exclusive Content</h3>
                <p className="text-zinc-400">Get access to solution videos and exclusive contests for pro members</p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Subscription;