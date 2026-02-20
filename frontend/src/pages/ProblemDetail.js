import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { motion } from 'framer-motion';
import { ChevronLeft, Play, Send, Lightbulb, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ProblemDetail = () => {
  const { problemId } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [testInput, setTestInput] = useState('');
  const [output, setOutput] = useState(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProblem();
  }, [problemId]);

  const fetchProblem = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/problems/problems/${problemId}`, {
        withCredentials: true
      });
      setProblem(response.data);
      setCode(getDefaultCode(language));
    } catch (error) {
      console.error('Error fetching problem:', error);
      if (error.response?.status === 403) {
        toast.error('This is a premium problem. Upgrade to Pro!');
      }
    } finally {
      setLoading(false);
    }
  };

  const getDefaultCode = (lang) => {
    const templates = {
      python: '# Write your solution here\n\ndef solution():\n    pass\n\n',
      javascript: '// Write your solution here\n\nfunction solution() {\n    \n}\n',
      cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n'
    };
    return templates[lang] || templates.python;
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    setCode(getDefaultCode(newLang));
  };

  const handleRun = async () => {
    setRunning(true);
    setOutput(null);
    try {
      const response = await axios.post(
        `${API_URL}/api/submissions/run`,
        {
          language,
          code,
          test_input: testInput
        },
        { withCredentials: true }
      );
      setOutput(response.data);
    } catch (error) {
      toast.error('Failed to run code');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/submissions/submit`,
        {
          problem_id: problemId,
          language,
          code
        },
        { withCredentials: true }
      );
      
      const result = response.data;
      if (result.is_accepted) {
        toast.success(`Accepted! 🎉 ${result.test_cases_passed}/${result.total_test_cases} test cases passed`);
      } else {
        toast.error(`${result.status}: ${result.test_cases_passed}/${result.total_test_cases} passed`);
      }
      setOutput(result);
    } catch (error) {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading problem...</p>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400">Problem not found or you don't have access</p>
          <Button onClick={() => navigate('/problems')} className="mt-4">
            Back to Problems
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0A0A0B] text-white flex flex-col">
      <div className="border-b border-white/10 bg-[#121214] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/problems')}
            data-testid="back-to-problems-btn"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">{problem.title}</h1>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(problem.difficulty)}`}>
            {problem.difficulty}
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <Select value={language} onValueChange={handleLanguageChange}>
            <SelectTrigger className="w-40 bg-white/5 border-white/10" data-testid="language-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="python">Python</SelectItem>
              <SelectItem value="javascript">JavaScript</SelectItem>
              <SelectItem value="cpp">C++</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-1/2 border-r border-white/10 overflow-y-auto p-6" data-testid="problem-description">
          <div className="max-w-3xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-4">Description</h2>
              <p className="text-zinc-300 leading-relaxed">{problem.description}</p>
            </div>

            {problem.examples && problem.examples.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3">Examples</h3>
                {problem.examples.map((example, index) => (
                  <div key={index} className="mb-4 p-4 rounded-lg bg-white/5 border border-white/10">
                    <div className="mb-2">
                      <span className="text-zinc-400 text-sm">Input:</span>
                      <pre className="mt-1 text-green-400 font-mono text-sm">{example.input}</pre>
                    </div>
                    <div className="mb-2">
                      <span className="text-zinc-400 text-sm">Output:</span>
                      <pre className="mt-1 text-blue-400 font-mono text-sm">{example.output}</pre>
                    </div>
                    {example.explanation && (
                      <div>
                        <span className="text-zinc-400 text-sm">Explanation:</span>
                        <p className="mt-1 text-zinc-300 text-sm">{example.explanation}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {problem.constraints && problem.constraints.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3">Constraints</h3>
                <ul className="list-disc list-inside space-y-1 text-zinc-400">
                  {problem.constraints.map((constraint, index) => (
                    <li key={index}>{constraint}</li>
                  ))}
                </ul>
              </div>
            )}

            {problem.tags && problem.tags.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-3">Tags</h3>
                <div className="flex gap-2 flex-wrap">
                  {problem.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 bg-white/5 text-zinc-400 rounded-lg text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="w-1/2 flex flex-col">
          <div className="flex-1 flex flex-col">
            <div className="flex-1 border-b border-white/10">
              <Editor
                height="100%"
                language={language === 'cpp' ? 'cpp' : language}
                value={code}
                onChange={(value) => setCode(value || '')}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </div>

            <div className="h-64 flex flex-col border-t border-white/10 bg-[#1e1e1e]">
              <Tabs defaultValue="testcase" className="flex-1 flex flex-col">
                <TabsList className="bg-transparent border-b border-white/10 rounded-none justify-start px-4">
                  <TabsTrigger value="testcase" data-testid="testcase-tab">Test Case</TabsTrigger>
                  <TabsTrigger value="output" data-testid="output-tab">Output</TabsTrigger>
                </TabsList>
                <TabsContent value="testcase" className="flex-1 p-4 overflow-auto">
                  <textarea
                    value={testInput}
                    onChange={(e) => setTestInput(e.target.value)}
                    placeholder="Enter test input..."
                    data-testid="test-input"
                    className="w-full h-full bg-transparent border border-white/10 rounded p-3 text-sm font-mono focus:outline-none focus:border-primary resize-none"
                  />
                </TabsContent>
                <TabsContent value="output" className="flex-1 p-4 overflow-auto" data-testid="output-panel">
                  {output ? (
                    <div className="space-y-3">
                      {output.status && (
                        <div className={`flex items-center gap-2 p-3 rounded-lg ${
                          output.is_accepted || output.status === 'Accepted'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {output.is_accepted || output.status === 'Accepted' ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <XCircle className="w-5 h-5" />
                          )}
                          <span className="font-medium">{output.status}</span>
                        </div>
                      )}
                      {output.test_cases_passed !== undefined && (
                        <div className="text-sm">
                          <span className="text-zinc-400">Test Cases: </span>
                          <span className="text-white font-medium">
                            {output.test_cases_passed}/{output.total_test_cases} passed
                          </span>
                        </div>
                      )}
                      {output.output && (
                        <div>
                          <div className="text-zinc-400 text-sm mb-1">Output:</div>
                          <pre className="bg-white/5 p-3 rounded text-sm font-mono text-green-400">
                            {output.output}
                          </pre>
                        </div>
                      )}
                      {output.error || output.error_message && (
                        <div>
                          <div className="text-red-400 text-sm mb-1">Error:</div>
                          <pre className="bg-red-500/10 p-3 rounded text-sm font-mono text-red-400">
                            {output.error || output.error_message}
                          </pre>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-zinc-500 text-center py-8">
                      Run your code to see output
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>

          <div className="border-t border-white/10 p-4 flex justify-between items-center bg-[#121214]">
            <Button
              variant="outline"
              size="sm"
              className="border-white/20 hover:bg-white/5"
              data-testid="hint-btn"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Get Hint
            </Button>
            <div className="flex gap-3">
              <Button
                onClick={handleRun}
                disabled={running}
                data-testid="run-code-btn"
                variant="outline"
                className="border-white/20 hover:bg-white/5"
              >
                <Play className="w-4 h-4 mr-2" />
                {running ? 'Running...' : 'Run Code'}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                data-testid="submit-code-btn"
                className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
              >
                <Send className="w-4 h-4 mr-2" />
                {submitting ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemDetail;