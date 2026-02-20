import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { Trophy, TrendingUp } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/leaderboard/leaderboard`, {
        withCredentials: true
      });
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankColor = (rank) => {
    if (rank === 1) return 'text-yellow-400';
    if (rank === 2) return 'text-gray-400';
    if (rank === 3) return 'text-orange-400';
    return 'text-zinc-400';
  };

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-white overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto" data-testid="leaderboard-main">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold mb-2">Global Leaderboard</h1>
            <p className="text-zinc-400 text-lg">Top performers worldwide</p>
          </motion.div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="text-left p-4 font-semibold text-zinc-400">Rank</th>
                      <th className="text-left p-4 font-semibold text-zinc-400">User</th>
                      <th className="text-left p-4 font-semibold text-zinc-400">XP</th>
                      <th className="text-left p-4 font-semibold text-zinc-400">Level</th>
                      <th className="text-left p-4 font-semibold text-zinc-400">Problems Solved</th>
                      <th className="text-left p-4 font-semibold text-zinc-400">Streak</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((user, index) => (
                      <motion.tr
                        key={user.user_id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <td className="p-4">
                          <div className={`flex items-center gap-2 font-bold ${getRankColor(index + 1)}`}>
                            {index < 3 && <Trophy className="w-5 h-5" />}
                            <span>#{index + 1}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={user.picture || 'https://via.placeholder.com/40'}
                              alt={user.name}
                              className="w-10 h-10 rounded-full"
                            />
                            <div>
                              <div className="font-medium">{user.name}</div>
                              {user.country && (
                                <div className="text-xs text-zinc-500">{user.country}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-primary" />
                            <span className="font-semibold">{user.xp}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium">
                            Lv {user.level}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-zinc-300">{user.problems_solved}</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1">
                            <span className="text-orange-400">🔥</span>
                            <span className="text-zinc-300">{user.current_streak}</span>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Leaderboard;