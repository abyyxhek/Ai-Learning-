// app/components/LearningPathComponent.tsx
import React from 'react';

// Define TypeScript types to match the backend's Pydantic models
interface Topic {
  topic_name: string;
  description: string;
  resources: string[];
}

interface Module {
  module_name: string;
  topics: Topic[];
  project_idea?: string;
}

interface LearningPath {
  learning_goal: string;
  path: Module[];
}

interface Props {
  data: LearningPath;
}

const LearningPathComponent: React.FC<Props> = ({ data }) => {
  return (
    <div className="mt-8 p-6 bg-slate-800 rounded-lg w-full">
      <h2 className="text-3xl font-bold text-center text-white mb-6">
        Your Custom Path: <span className="text-cyan-400">{data.learning_goal}</span>
      </h2>
      <div className="space-y-8">
        {data.path.map((module, moduleIndex) => (
          <div key={moduleIndex} className="p-4 border border-slate-700 rounded-lg bg-slate-900/50">
            <h3 className="text-2xl font-semibold text-cyan-400 mb-4">
              Module {moduleIndex + 1}: {module.module_name}
            </h3>
            <ul className="space-y-4">
              {module.topics.map((topic, topicIndex) => (
                <li key={topicIndex} className="p-3 bg-slate-800/70 rounded">
                  <h4 className="font-bold text-lg text-white">{topic.topic_name}</h4>
                  <p className="text-slate-400 italic text-sm my-1">{topic.description}</p>
                  <div className="mt-2">
                    <h5 className="text-slate-300 font-semibold">Resources:</h5>
                    <ul className="list-disc list-inside ml-4">
                      {topic.resources.map((url, urlIndex) => (
                        <li key={urlIndex}>
                          <a href={url} target="_blank" rel="noopener noreferrer" className="text-cyan-500 hover:underline">
                            {url.length > 50 ? url.substring(0, 50) + '...' : url}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
            {module.project_idea && (
                <div className="mt-6 p-4 bg-gradient-to-r from-cyan-900/50 to-slate-900/50 rounded-lg border border-cyan-700">
                    <h4 className="font-bold text-lg text-cyan-300">💡 Project Idea</h4>
                    <p className="text-slate-300 mt-1">{module.project_idea}</p>
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LearningPathComponent;