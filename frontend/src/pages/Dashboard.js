import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import Sidebar from '../components/Sidebar';
import { TrendingUp, Target, Flame, Award, Code2, Clock } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/users/dashboard`, {
        withCredentials: true
      });
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-[#0A0A0B]">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    {
      icon: <Code2 className="w-6 h-6" />,
      label: "Problems Solved",
      value: user?.problems_solved || 0,
      sublabel: `${user?.problems_solved_easy || 0}E / ${user?.problems_solved_medium || 0}M / ${user?.problems_solved_hard || 0}H`,
      color: "from-green-500 to-emerald-600"
    },
    {
      icon: <Flame className="w-6 h-6" />,
      label: "Current Streak",
      value: `${user?.current_streak || 0} days`,
      sublabel: `Longest: ${user?.longest_streak || 0} days`,
      color: "from-orange-500 to-red-600"
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      label: "XP Points",
      value: user?.xp || 0,
      sublabel: `Level ${user?.level || 1}`,
      color: "from-primary to-purple-600"
    },
    {
      icon: <Award className="w-6 h-6" />,
      label: "Badges Earned",
      value: dashboardData?.badges?.length || 0,
      sublabel: "Achievements",
      color: "from-yellow-500 to-amber-600"
    }
  ];

  const activityData = dashboardData?.activity_heatmap?.slice(0, 30).reverse() || [];
  const chartData = activityData.map(item => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    submissions: item.count
  }));

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-white overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto" data-testid="dashboard-main">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold mb-2">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-zinc-400 text-lg">Here's your coding progress</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-primary/50 transition-all duration-300 group"
                data-testid={`stat-card-${index}`}
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  {stat.icon}
                </div>
                <div className="text-sm text-zinc-400 mb-1">{stat.label}</div>
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-xs text-zinc-500">{stat.sublabel}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="lg:col-span-2 p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
              data-testid="activity-chart"
            >
              <h2 className="text-xl font-semibold mb-6">Submission Activity (Last 30 Days)</h2>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="date" stroke="#71717a" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#71717a" style={{ fontSize: '12px' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#18181b', 
                        border: '1px solid #3f3f46',
                        borderRadius: '8px'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="submissions" 
                      stroke="#7c3aed" 
                      strokeWidth={2}
                      dot={{ fill: '#7c3aed', r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[250px] flex items-center justify-center text-zinc-500">
                  Start solving problems to see your activity
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
              data-testid="badges-section"
            >
              <h2 className="text-xl font-semibold mb-6">Badges</h2>
              {dashboardData?.badges && dashboardData.badges.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.badges.slice(0, 5).map((badge, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center text-xl">
                        🏆
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">{badge.badge_id}</div>
                        <div className="text-xs text-zinc-500">
                          {new Date(badge.earned_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-center text-zinc-500">
                  <div>
                    <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Earn badges by solving problems!</p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
            data-testid="recent-submissions"
          >
            <h2 className="text-xl font-semibold mb-6">Recent Submissions</h2>
            {dashboardData?.recent_submissions && dashboardData.recent_submissions.length > 0 ? (
              <div className="space-y-3">
                {dashboardData.recent_submissions.map((submission, index) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/5 hover:border-primary/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        submission.status === 'Accepted' 
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {submission.status}
                      </div>
                      <div>
                        <div className="font-medium">{submission.problem_id}</div>
                        <div className="text-sm text-zinc-500">{submission.language}</div>
                      </div>
                    </div>
                    <div className="text-sm text-zinc-400">
                      {submission.test_cases_passed}/{submission.total_test_cases} passed
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-zinc-500">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No submissions yet. Start solving!</p>
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;