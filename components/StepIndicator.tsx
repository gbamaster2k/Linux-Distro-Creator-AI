
import React from 'react';
import { Step } from '../types';
import { STEPS } from '../constants';

interface StepIndicatorProps {
  currentStep: Step;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  const currentIndex = STEPS.findIndex(s => s.id === currentStep);

  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center space-x-2 sm:space-x-4">
        {STEPS.map((step, index) => (
          <li key={step.id} className="flex items-center">
            <div className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full transition-colors duration-300 ${
                  index <= currentIndex ? 'bg-cyan-500' : 'bg-slate-700'
                }`}>
                <span className={`text-sm font-bold ${index <= currentIndex ? 'text-slate-900' : 'text-slate-400'}`}>
                  {index + 1}
                </span>
              </div>
              <span className={`hidden sm:inline-block ml-3 text-sm font-medium transition-colors duration-300 ${
                  index <= currentIndex ? 'text-cyan-400' : 'text-slate-500'
                }`}>
                {step.title}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div className={`w-8 sm:w-16 h-0.5 mx-2 sm:mx-4 transition-colors duration-300 ${index < currentIndex ? 'bg-cyan-500' : 'bg-slate-700'}`} />
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default StepIndicator;
