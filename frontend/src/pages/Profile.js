import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { Award, TrendingUp, Flame, Code2, Calendar } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Profile = () => {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/users/profile/${userId}`, {
        withCredentials: true
      });
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-[#0A0A0B]">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex h-screen bg-[#0A0A0B]">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-red-400">Profile not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-white overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto" data-testid="profile-main">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-start gap-6">
              <img
                src={profile.picture || 'https://via.placeholder.com/120'}
                alt={profile.name}
                className="w-24 h-24 rounded-full border-4 border-primary/30"
              />
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">{profile.name}</h1>
                <p className="text-zinc-400 text-lg mb-4">{profile.email}</p>
                {profile.bio && <p className="text-zinc-300">{profile.bio}</p>}
                <div className="flex items-center gap-4 mt-4">
                  {profile.country && (
                    <span className="px-3 py-1 bg-white/5 rounded-lg text-sm">
                      📍 {profile.country}
                    </span>
                  )}
                  {profile.college && (
                    <span className="px-3 py-1 bg-white/5 rounded-lg text-sm">
                      🎓 {profile.college}
                    </span>
                  )}
                  <span className={`px-3 py-1 rounded-lg text-sm ${
                    profile.subscription_type === 'pro' 
                      ? 'bg-yellow-500/20 text-yellow-400'
                      : 'bg-white/5 text-zinc-400'
                  }`}>
                    {profile.subscription_type === 'pro' ? '👑 Pro Member' : 'Free Plan'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
            >
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="text-sm text-zinc-400 mb-1">XP Points</div>
              <div className="text-3xl font-bold">{profile.xp}</div>
              <div className="text-xs text-zinc-500 mt-1">Level {profile.level}</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
            >
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-4">
                <Code2 className="w-6 h-6" />
              </div>
              <div className="text-sm text-zinc-400 mb-1">Problems Solved</div>
              <div className="text-3xl font-bold">{profile.problems_solved}</div>
              <div className="text-xs text-zinc-500 mt-1">
                {profile.problems_solved_easy}E / {profile.problems_solved_medium}M / {profile.problems_solved_hard}H
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
            >
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center mb-4">
                <Flame className="w-6 h-6" />
              </div>
              <div className="text-sm text-zinc-400 mb-1">Current Streak</div>
              <div className="text-3xl font-bold">{profile.current_streak} days</div>
              <div className="text-xs text-zinc-500 mt-1">Longest: {profile.longest_streak} days</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
            >
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center mb-4">
                <Award className="w-6 h-6" />
              </div>
              <div className="text-sm text-zinc-400 mb-1">Badges</div>
              <div className="text-3xl font-bold">{profile.badges?.length || 0}</div>
              <div className="text-xs text-zinc-500 mt-1">Achievements</div>
            </motion.div>
          </div>

          {profile.badges && profile.badges.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
            >
              <h2 className="text-2xl font-semibold mb-6">Achievements</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {profile.badges.map((badge, index) => (
                  <div key={index} className="p-4 rounded-lg bg-white/5 border border-white/10 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center text-2xl">
                      🏆
                    </div>
                    <div>
                      <div className="font-medium">{badge.badge_id}</div>
                      <div className="text-xs text-zinc-500">
                        Earned {new Date(badge.earned_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Profile;