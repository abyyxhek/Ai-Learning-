// app/page.tsx
"use client"; // This is a client component

import { useState } from 'react';
import LearningPathComponent from '../components/LearningPathComponent';


// Define the type for our learning path data
// It should match the backend structure
interface LearningPathData {
  learning_goal: string;
  path: {
    module_name: string;
    topics: {
      topic_name: string;
      description: string;
      resources: string[];
    }[];
    project_idea?: string;
  }[];
}

export default function Home() {
  const [goal, setGoal] = useState('');
  const [skillLevel, setSkillLevel] = useState('Beginner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pathData, setPathData] = useState<LearningPathData | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) {
      setError('Please enter a learning goal.');
      return;
    }

    setLoading(true);
    setError(null);
    setPathData(null);

    try {
      const response = await fetch('http://localhost:8000/generate-path', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ goal, skill_level: skillLevel }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'An unknown error occurred.');
      }

      const data: LearningPathData = await response.json();
      setPathData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-8 md:p-24 bg-slate-900 text-white">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex mb-12">
        <h1 className="text-4xl font-bold text-center w-full">AI Learning Path Generator 🧠</h1>
      </div>

      <div className="w-full max-w-2xl p-6 bg-slate-800 rounded-lg shadow-lg border border-slate-700">
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="goal" className="block text-lg font-medium text-slate-300 mb-2">
              What do you want to learn?
            </label>
            <input
              id="goal"
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., 'React for web development'"
              className="w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            />
          </div>
          <div className="mb-6">
             <label htmlFor="skill" className="block text-lg font-medium text-slate-300 mb-2">
              What is your current skill level?
            </label>
            <select
              id="skill"
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value)}
              className="w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-cyan-600 hover:bg-cyan-700 rounded-md text-white font-bold text-lg disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Generating...' : 'Create My Path'}
          </button>
        </form>
      </div>
      
      {error && <div className="mt-6 p-4 w-full max-w-2xl bg-red-900/50 border border-red-700 text-red-300 rounded-md">{error}</div>}

      {loading && <div className="mt-8 text-lg">AI is thinking... Please wait ✨</div>}

      {pathData && <LearningPathComponent data={pathData} />}
    </main>
  );
}