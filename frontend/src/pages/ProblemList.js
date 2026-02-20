import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { Search, Filter, CheckCircle2, Circle, Lock } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ProblemList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [tagFilter, setTagFilter] = useState('All');

  useEffect(() => {
    fetchProblems();
  }, [difficultyFilter, tagFilter]);

  const fetchProblems = async () => {
    try {
      const params = {};
      if (difficultyFilter !== 'All') params.difficulty = difficultyFilter;
      if (tagFilter !== 'All') params.tags = tagFilter;

      const response = await axios.get(`${API_URL}/api/problems/problems`, {
        params,
        withCredentials: true
      });
      setProblems(response.data);
    } catch (error) {
      console.error('Error fetching problems:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-400 bg-green-500/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'Hard': return 'text-red-400 bg-red-500/20';
      default: return 'text-zinc-400 bg-zinc-500/20';
    }
  };

  const filteredProblems = problems.filter(problem =>
    problem.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];
  const tags = ['All', 'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Tree', 'Stack'];

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-white overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto" data-testid="problems-main">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold mb-2">Problems</h1>
            <p className="text-zinc-400 text-lg">Master coding with curated challenges</p>
          </motion.div>

          <div className="mb-6 space-y-4">
            <div className="flex gap-4 flex-wrap">
              <div className="flex-1 min-w-[300px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                  <Input
                    placeholder="Search problems..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    data-testid="search-input"
                    className="pl-10 bg-white/5 border-white/10 focus:border-primary h-12"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 flex-wrap">
              <div className="flex gap-2">
                {difficulties.map(diff => (
                  <Button
                    key={diff}
                    onClick={() => setDifficultyFilter(diff)}
                    data-testid={`filter-${diff.toLowerCase()}`}
                    variant={difficultyFilter === diff ? 'default' : 'outline'}
                    size="sm"
                    className={difficultyFilter === diff 
                      ? 'bg-primary hover:bg-primary/90' 
                      : 'border-white/20 hover:bg-white/5'
                    }
                  >
                    {diff}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                <p className="mt-4 text-muted-foreground">Loading problems...</p>
              </div>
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
                      <th className="text-left p-4 font-semibold text-zinc-400">Status</th>
                      <th className="text-left p-4 font-semibold text-zinc-400">Title</th>
                      <th className="text-left p-4 font-semibold text-zinc-400">Difficulty</th>
                      <th className="text-left p-4 font-semibold text-zinc-400">Acceptance</th>
                      <th className="text-left p-4 font-semibold text-zinc-400">Tags</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProblems.map((problem, index) => (
                      <motion.tr
                        key={problem.problem_id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => navigate(`/problems/${problem.problem_id}`)}
                        data-testid={`problem-row-${index}`}
                        className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        <td className="p-4">
                          {problem.is_solved ? (
                            <CheckCircle2 className="w-5 h-5 text-green-400" />
                          ) : problem.is_premium && user?.subscription_type === 'free' ? (
                            <Lock className="w-5 h-5 text-yellow-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-zinc-600" />
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium hover:text-primary transition-colors">
                              {problem.title}
                            </span>
                            {problem.is_premium && (
                              <span className="px-2 py-0.5 text-xs bg-yellow-500/20 text-yellow-400 rounded-full">
                                PRO
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(problem.difficulty)}`}>
                            {problem.difficulty}
                          </span>
                        </td>
                        <td className="p-4 text-zinc-400">
                          {problem.acceptance_rate.toFixed(1)}%
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2 flex-wrap">
                            {problem.tags.slice(0, 2).map((tag, i) => (
                              <span key={i} className="px-2 py-1 text-xs bg-white/5 text-zinc-400 rounded">
                                {tag}
                              </span>
                            ))}
                            {problem.tags.length > 2 && (
                              <span className="px-2 py-1 text-xs bg-white/5 text-zinc-400 rounded">
                                +{problem.tags.length - 2}
                              </span>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredProblems.length === 0 && (
                <div className="py-12 text-center text-zinc-500">
                  <p>No problems found matching your criteria</p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ProblemList;