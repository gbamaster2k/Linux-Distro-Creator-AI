
import React, { useState } from 'react';
import { DistroDetails } from '../../types';
import Button from '../ui/Button';
import Card from '../ui/Card';

interface Step1CoreProps {
  onNext: () => void;
  updateDetails: (details: Partial<DistroDetails>) => void;
}

const Step1Core: React.FC<Step1CoreProps> = ({ onNext, updateDetails }) => {
  const [philosophy, setPhilosophy] = useState('');

  const handleNext = () => {
    if (philosophy.trim()) {
      updateDetails({ philosophy });
      onNext();
    }
  };

  const setExample = (text: string) => {
    setPhilosophy(text);
  };

  return (
    <Card>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400">Define Your Distro's Core</h2>
        <p className="mt-2 text-slate-400">What is the main purpose of your Linux distribution? Who is it for?</p>
      </div>
      <div className="mt-6">
        <textarea
          value={philosophy}
          onChange={(e) => setPhilosophy(e.target.value)}
          placeholder="e.g., A lightweight and beautiful OS for creative professionals focused on privacy."
          className="w-full h-32 p-3 bg-slate-900 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
        />
      </div>
       <div className="mt-4 text-sm text-slate-500">
        <p>Some ideas to get you started:</p>
        <div className="flex flex-wrap gap-2 mt-2">
            <button onClick={() => setExample('A minimal, blazing-fast distro for developers who live in the terminal.')} className="text-xs bg-slate-700 hover:bg-slate-600 rounded-full px-3 py-1 transition-colors">For Developers</button>
            <button onClick={() => setExample('A secure and user-friendly OS designed for everyday users, focusing on simplicity and privacy.')} className="text-xs bg-slate-700 hover:bg-slate-600 rounded-full px-3 py-1 transition-colors">For Beginners</button>
            <button onClick={() => setExample('A high-performance, cutting-edge distribution optimized for modern PC gaming.')} className="text-xs bg-slate-700 hover:bg-slate-600 rounded-full px-3 py-1 transition-colors">For Gamers</button>
        </div>
      </div>
      <div className="mt-8 text-center">
        <Button onClick={handleNext} disabled={!philosophy.trim()}>
          Generate Name & Details
        </Button>
      </div>
    </Card>
  );
};

export default Step1Core;
