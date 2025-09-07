import React, { useState, useCallback } from 'react';
import { Step, DistroDetails } from './types';
import StepIndicator from './components/StepIndicator';
import Step1Core from './components/steps/Step1Core';
import Step2Naming from './components/steps/Step2Naming';
import Step3Logo from './components/steps/Step3Logo';
import Step4Build from './components/steps/Step4Build';
import Step5Result from './components/steps/Step5Result';
import { STEPS } from './constants';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>(Step.CORE_PHILOSOPHY);
  const [distroDetails, setDistroDetails] = useState<DistroDetails>({
    philosophy: '',
    name: '',
    tagline: '',
    description: '',
    logoUrl: '',
    bootMessage: '',
    buildKit: undefined,
  });

  const updateDetails = useCallback((updates: Partial<DistroDetails>) => {
    setDistroDetails(prev => ({ ...prev, ...updates }));
  }, []);

  const goToNextStep = useCallback(() => {
    const currentIndex = STEPS.findIndex(s => s.id === currentStep);
    if (currentIndex < STEPS.length - 1) {
      setCurrentStep(STEPS[currentIndex + 1].id);
    }
  }, [currentStep]);

  const restart = useCallback(() => {
    setDistroDetails({
      philosophy: '',
      name: '',
      tagline: '',
      description: '',
      logoUrl: '',
      bootMessage: '',
      buildKit: undefined,
    });
    setCurrentStep(Step.CORE_PHILOSOPHY);
  }, []);

  const renderStep = () => {
    switch (currentStep) {
      case Step.CORE_PHILOSOPHY:
        return <Step1Core onNext={goToNextStep} updateDetails={updateDetails} />;
      case Step.NAMING:
        return <Step2Naming onNext={goToNextStep} distroDetails={distroDetails} updateDetails={updateDetails} />;
      case Step.LOGO_GENERATION:
        return <Step3Logo onNext={goToNextStep} distroDetails={distroDetails} updateDetails={updateDetails} />;
      case Step.BUILDING:
        return <Step4Build onNext={goToNextStep} distroDetails={distroDetails} updateDetails={updateDetails} />;
      case Step.RESULT:
        return <Step5Result onRestart={restart} distroDetails={distroDetails} updateDetails={updateDetails} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-4 sm:p-6 lg:p-8 flex flex-col items-center">
      <header className="w-full max-w-4xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-cyan-400 tracking-tighter">Linux Distro Creator AI</h1>
        <p className="text-slate-400 mt-2 text-lg">Bring your ideal operating system to life with the power of AI.</p>
      </header>

      <main className="w-full max-w-4xl flex flex-col items-center">
        <StepIndicator currentStep={currentStep} />
        <div key={currentStep} className="w-full mt-8 animate-fade-in-up">
          {renderStep()}
        </div>
      </main>

       <footer className="w-full max-w-4xl text-center mt-12 text-slate-500 text-sm">
        <p>Powered by Google Gemini. This is a simulation for creative purposes.</p>
      </footer>
    </div>
  );
};

export default App;
