import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Code2, Sparkles, Zap } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleGoogleLogin = () => {
    const redirectUrl = window.location.origin + '/auth/callback';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white flex">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-blue-900/20 pointer-events-none" />
      
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-6">
              <Code2 className="w-10 h-10 text-primary" />
              <span className="text-3xl font-bold bg-gradient-to-r from-white to-purple-400 bg-clip-text text-transparent">
                CodeSprint
              </span>
            </div>
            <h1 className="text-4xl font-bold mb-3">Welcome Back</h1>
            <p className="text-zinc-400 text-lg">Continue your coding journey</p>
          </div>

          <div className="space-y-4">
            <Button
              onClick={handleGoogleLogin}
              data-testid="google-login-btn"
              className="w-full h-12 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium backdrop-blur-xl"
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-[#0A0A0B] text-zinc-500">Quick access</span>
              </div>
            </div>

            <Button
              onClick={() => navigate('/problems')}
              data-testid="browse-problems-btn"
              variant="outline"
              className="w-full h-12 border-white/20 hover:bg-white/5 font-medium"
            >
              Browse Problems Without Login
            </Button>
          </div>

          <div className="mt-8 p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10">
            <div className="flex items-start gap-3 mb-3">
              <Sparkles className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <h3 className="font-semibold mb-1">Premium Features</h3>
                <p className="text-sm text-zinc-400">Get AI hints, mock interviews, and exclusive content</p>
              </div>
            </div>
            <Button
              onClick={() => navigate('/subscription')}
              data-testid="view-plans-btn"
              size="sm"
              variant="ghost"
              className="text-primary hover:text-primary/80 hover:bg-primary/10 w-full"
            >
              View Plans →
            </Button>
          </div>
        </motion.div>
      </div>

      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-purple-600/40 to-blue-600/40" />
        <img
          src="https://images.pexels.com/photos/30547575/pexels-photo-30547575.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
          alt="Coding"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center"
          >
            <Zap className="w-20 h-20 text-white mx-auto mb-6" />
            <h2 className="text-4xl font-bold mb-4">Start Competing Today</h2>
            <p className="text-xl text-zinc-200">Join 50,000+ developers mastering their skills</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;