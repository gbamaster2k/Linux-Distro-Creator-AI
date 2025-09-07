import React, { useState, useEffect, useRef } from 'react';
import { DistroDetails } from '../../types';
import { streamBuildLogs, generateBootMessage } from '../../services/geminiService';
import Button from '../ui/Button';
import Card from '../ui/Card';

interface Step4BuildProps {
  onNext: () => void;
  distroDetails: DistroDetails;
  updateDetails: (details: Partial<DistroDetails>) => void;
}

const Step4Build: React.FC<Step4BuildProps> = ({ onNext, distroDetails, updateDetails }) => {
  const [logs, setLogs] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const build = async () => {
      await streamBuildLogs(distroDetails.name, (chunk) => {
        if (active) {
          setLogs(prev => prev + chunk);
        }
      });
      if (active) {
        const bootMessage = await generateBootMessage(distroDetails.name);
        updateDetails({ bootMessage });
        setIsFinished(true);
      }
    };
    build();
    return () => { active = false };
  }, [distroDetails.name, updateDetails]);
  
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <Card>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400">Building {distroDetails.name}...</h2>
        <p className="mt-2 text-slate-400">Watch as the AI assembles your custom operating system.</p>
      </div>
      <div 
        ref={logContainerRef}
        className="mt-6 bg-slate-900/80 rounded-lg p-4 h-80 overflow-y-auto font-mono text-sm border border-slate-700"
      >
        <pre className="whitespace-pre-wrap text-green-400">{logs}
          {!isFinished && <span className="animate-pulse">_</span>}
        </pre>
      </div>
      <div className="mt-8 text-center">
        <Button onClick={onNext} disabled={!isFinished}>
          View Final Result
        </Button>
      </div>
    </Card>
  );
};

export default Step4Build;