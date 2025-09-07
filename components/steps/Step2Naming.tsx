import React, { useState, useEffect, useCallback } from 'react';
import { DistroDetails } from '../../types';
import { generateDistroDetails } from '../../services/geminiService';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Loader from '../ui/Loader';

interface Step2NamingProps {
  onNext: () => void;
  distroDetails: DistroDetails;
  updateDetails: (details: Partial<DistroDetails>) => void;
}

const Step2Naming: React.FC<Step2NamingProps> = ({ onNext, distroDetails, updateDetails }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [displayedDescription, setDisplayedDescription] = useState('');

  const fetchDetails = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setDisplayedDescription('');
    try {
      const details = await generateDistroDetails(distroDetails.philosophy);
      updateDetails(details);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [distroDetails.philosophy, updateDetails]);
  
  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  useEffect(() => {
    if (!isLoading && distroDetails.description && displayedDescription.length < distroDetails.description.length) {
      const timer = setTimeout(() => {
        setDisplayedDescription(distroDetails.description.substring(0, displayedDescription.length + 1));
      }, 25);
      return () => clearTimeout(timer);
    }
  }, [distroDetails.description, displayedDescription, isLoading]);

  if (isLoading) {
    return <Card><Loader text="Crafting your distro's identity..." /></Card>;
  }

  if (error) {
    return (
      <Card className="text-center">
        <h3 className="text-xl font-bold text-red-500">Generation Failed</h3>
        <p className="text-slate-400 mt-2">{error}</p>
        <div className="mt-6">
          <Button onClick={fetchDetails}>Try Again</Button>
        </div>
      </Card>
    );
  }
  
  const isTyping = !isLoading && distroDetails.description && displayedDescription.length < distroDetails.description.length;

  return (
    <Card>
      <div className="text-center">
        <h1 className="text-4xl font-bold text-cyan-400">{distroDetails.name}</h1>
        <p className="mt-2 text-xl text-slate-300 italic">"{distroDetails.tagline}"</p>
      </div>
      <div className="mt-6 prose prose-invert prose-p:text-slate-300 max-w-none min-h-[120px]">
        <p>
          {displayedDescription}
          {isTyping && <span className="animate-pulse inline-block">_</span>}
        </p>
      </div>
      <div className="mt-8 flex justify-center gap-4">
        <Button onClick={fetchDetails} variant="secondary" isLoading={isLoading}>
          Regenerate
        </Button>
        <Button onClick={onNext} disabled={isTyping}>
          Create Logo
        </Button>
      </div>
    </Card>
  );
};

export default Step2Naming;