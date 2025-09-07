import React, { useState, useEffect, useCallback } from 'react';
import { DistroDetails } from '../../types';
import { generateDistroLogo } from '../../services/geminiService';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Loader from '../ui/Loader';

interface Step3LogoProps {
  onNext: () => void;
  distroDetails: DistroDetails;
  updateDetails: (details: Partial<DistroDetails>) => void;
}

const Step3Logo: React.FC<Step3LogoProps> = ({ onNext, distroDetails, updateDetails }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogo = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const logoUrl = await generateDistroLogo(distroDetails.name, distroDetails.description);
      updateDetails({ logoUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [distroDetails.name, distroDetails.description, updateDetails]);
  
  useEffect(() => {
    if (!distroDetails.logoUrl) {
      fetchLogo();
    } else {
      setIsLoading(false);
    }
  }, [distroDetails.logoUrl, fetchLogo]);

  if (isLoading) {
    return <Card><Loader text="Designing your unique logo..." /></Card>;
  }

  if (error) {
    return (
      <Card className="text-center">
        <h3 className="text-xl font-bold text-red-500">Logo Generation Failed</h3>
        <p className="text-slate-400 mt-2">{error}</p>
        <div className="mt-6">
          <Button onClick={fetchLogo}>Try Again</Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400">Your Logo is Ready!</h2>
      </div>
      <div className="mt-6 flex justify-center">
        {distroDetails.logoUrl && (
          <img src={distroDetails.logoUrl} alt={`${distroDetails.name} Logo`} className="w-64 h-64 rounded-lg shadow-2xl shadow-cyan-500/10" />
        )}
      </div>
      <div className="mt-8 flex justify-center gap-4">
        <Button onClick={fetchLogo} variant="secondary" isLoading={isLoading}>
          Regenerate
        </Button>
        <Button onClick={onNext}>
          Build Distro
        </Button>
      </div>
    </Card>
  );
};

export default Step3Logo;