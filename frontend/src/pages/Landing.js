import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Code2, Trophy, Zap, Target, Users, Crown, TrendingUp, Award } from 'lucide-react';
import { Button } from '../components/ui/button';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Code2 className="w-8 h-8" />,
      title: "Master Coding",
      description: "500+ curated problems from Easy to Hard"
    },
    {
      icon: <Trophy className="w-8 h-8" />,
      title: "Live Contests",
      description: "Compete in real-time with developers worldwide"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "AI-Powered Hints",
      description: "Get intelligent hints without spoiling solutions"
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: "Smart Analytics",
      description: "Track progress with detailed performance metrics"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Global Leaderboard",
      description: "Compete and rank against the best coders"
    },
    {
      icon: <Crown className="w-8 h-8" />,
      title: "Premium Content",
      description: "Exclusive problems and mock interviews"
    }
  ];

  const stats = [
    { value: "500+", label: "Coding Problems" },
    { value: "50K+", label: "Active Users" },
    { value: "100+", label: "Weekly Contests" },
    { value: "95%", label: "Success Rate" }
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white overflow-x-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-blue-900/20 pointer-events-none" />
      
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-black/40 border-b border-white/10">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <Code2 className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold bg-gradient-to-r from-white to-purple-400 bg-clip-text text-transparent">
              CodeSprint
            </span>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-4"
          >
            <Button
              variant="ghost"
              onClick={() => navigate('/login')}
              data-testid="nav-login-btn"
              className="text-zinc-300 hover:text-white hover:bg-white/5"
            >
              Login
            </Button>
            <Button
              onClick={() => navigate('/login')}
              data-testid="nav-get-started-btn"
              className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-[0_0_20px_rgba(124,58,237,0.4)] font-semibold"
            >
              Get Started
            </Button>
          </motion.div>
        </div>
      </nav>

      <section className="relative container mx-auto px-6 py-20 lg:py-32">
        <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full" />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl mx-auto"
        >
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            The E-Sport of
            <span className="block bg-gradient-to-r from-white via-purple-300 to-blue-400 bg-clip-text text-transparent">
              Competitive Coding
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Master algorithms, compete in live contests, and level up your coding skills with AI-powered hints and real-time analytics.
          </p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button
              size="lg"
              onClick={() => navigate('/login')}
              data-testid="hero-start-coding-btn"
              className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-[0_0_25px_rgba(124,58,237,0.5)] text-lg px-8 py-6 font-semibold"
            >
              Start Coding Free
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/problems')}
              data-testid="hero-explore-problems-btn"
              className="border-white/20 hover:bg-white/5 text-lg px-8 py-6"
            >
              Explore Problems
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
        >
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl lg:text-4xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-sm text-zinc-500">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">Why CodeSprint?</h2>
            <p className="text-zinc-400 text-lg">Everything you need to become a coding champion</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group p-8 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-primary/50 hover:shadow-[0_0_30px_rgba(124,58,237,0.2)] transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-primary/20 to-blue-500/20 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-zinc-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-gradient-to-b from-transparent to-primary/10">
        <div className="container mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Ready to Level Up?</h2>
            <p className="text-zinc-400 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of developers mastering their coding skills
            </p>
            <Button
              size="lg"
              onClick={() => navigate('/login')}
              data-testid="cta-join-now-btn"
              className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-[0_0_25px_rgba(124,58,237,0.5)] text-lg px-10 py-6 font-semibold"
            >
              Join CodeSprint Now
            </Button>
          </motion.div>
        </div>
      </section>

      <footer className="py-8 px-6 border-t border-white/10">
        <div className="container mx-auto text-center text-zinc-500">
          <p>© 2026 CodeSprint. Built for competitive programmers.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;