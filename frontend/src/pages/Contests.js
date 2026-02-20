import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { Trophy, Clock, Users, Calendar } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Contests = () => {
  const [contests, setContests] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContests();
  }, [activeTab]);

  const fetchContests = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/contests/contests?status=${activeTab}`, {
        withCredentials: true
      });
      setContests(response.data);
    } catch (error) {
      console.error('Error fetching contests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinContest = async (contestId) => {
    try {
      await axios.post(`${API_URL}/api/contests/contests/${contestId}/join`, {}, {
        withCredentials: true
      });
      toast.success('Successfully joined contest!');
    } catch (error) {
      toast.error('Failed to join contest');
    }
  };

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-white overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto" data-testid="contests-main">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Contests</h1>
            <p className="text-zinc-400 text-lg">Compete with developers worldwide</p>
          </motion.div>

          <div className="flex gap-3 mb-6">
            {['upcoming', 'active', 'past'].map(tab => (
              <Button
                key={tab}
                onClick={() => setActiveTab(tab)}
                data-testid={`tab-${tab}`}
                variant={activeTab === tab ? 'default' : 'outline'}
                className={activeTab === tab 
                  ? 'bg-primary hover:bg-primary/90'
                  : 'border-white/20 hover:bg-white/5'
                }
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : contests.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {contests.map((contest, index) => (
                <motion.div
                  key={contest.contest_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-primary/50 transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{contest.title}</h3>
                      <p className="text-zinc-400 text-sm">{contest.description}</p>
                    </div>
                    <Trophy className="w-6 h-6 text-yellow-400" />
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <Calendar className="w-4 h-4" />
                      {new Date(contest.start_time).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <Clock className="w-4 h-4" />
                      {contest.duration_minutes} minutes
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <Users className="w-4 h-4" />
                      {contest.participants_count} participants
                    </div>
                  </div>

                  {activeTab === 'upcoming' && (
                    <Button
                      onClick={() => handleJoinContest(contest.contest_id)}
                      className="w-full bg-gradient-to-r from-primary to-purple-600"
                      data-testid={`join-contest-${index}`}
                    >
                      Register Now
                    </Button>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-zinc-500">
              <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No {activeTab} contests available</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Contests;