import React, { useState } from 'react';
import { DistroDetails } from '../../types';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { generateBuildKit } from '../../services/geminiService';

interface Step5ResultProps {
  onRestart: () => void;
  distroDetails: DistroDetails;
  updateDetails: (details: Partial<DistroDetails>) => void;
}

const Step5Result: React.FC<Step5ResultProps> = ({ onRestart, distroDetails, updateDetails }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [platform, setPlatform] = useState<'linux' | 'windows'>('linux');

  const handleGenerateKit = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const kit = await generateBuildKit(distroDetails);
      updateDetails({ buildKit: kit });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadFile = (filename: string, content: string, mimeType: string) => {
    const element = document.createElement("a");
    const file = new Blob([content], { type: mimeType });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };
  
  const handleDownloadManifest = () => {
    if (distroDetails.buildKit) {
      downloadFile('manifest.json', distroDetails.buildKit.manifest, 'application/json');
    }
  };
  
  const handleDownloadScript = () => {
    // The content of the python script is now static and served from the project
    fetch('/build_distro.py')
      .then(response => response.text())
      .then(text => {
        downloadFile('build_distro.py', text, 'text/x-python');
      })
      .catch(e => console.error("Failed to fetch build script:", e));
  };


  return (
    <Card className="animate-fade-in">
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="flex-shrink-0">
          <img 
            src={distroDetails.logoUrl} 
            alt={`${distroDetails.name} Logo`} 
            className="w-48 h-48 md:w-64 md:h-64 rounded-lg shadow-2xl shadow-cyan-500/20" 
          />
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-5xl font-extrabold tracking-tighter text-white">{distroDetails.name}</h1>
          <p className="mt-2 text-2xl text-cyan-400 italic">"{distroDetails.tagline}"</p>
          <p className="mt-4 text-slate-300">
            {distroDetails.description}
          </p>
        </div>
      </div>
      
      <div className="mt-8 p-4 bg-black rounded-md font-mono text-lime-400 border border-slate-700 text-center">
        <p>&gt; Booting {distroDetails.name}...</p>
        <p>&gt; {distroDetails.bootMessage}</p>
      </div>

      <div className="mt-10 border-t border-slate-700 pt-8">
        {!distroDetails.buildKit ? (
          <div className="text-center">
            <h3 className="text-2xl font-bold text-cyan-400">Your Distro is Ready to Build!</h3>
            <p className="mt-2 text-slate-400">Generate your build configuration to get started.</p>
            <Button onClick={handleGenerateKit} isLoading={isGenerating} className="mt-6">
              Generate Build Kit
            </Button>
            {error && (
              <div className="mt-4 text-center text-red-500 bg-red-900/20 p-3 rounded-md">
                <p>Failed to generate build kit: {error}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-fade-in text-center">
            <h3 className="text-2xl font-bold text-cyan-400">Build Your Functional ISO</h3>
            
            <div className="max-w-3xl mx-auto mt-6 text-left bg-slate-900/50 p-1 rounded-lg border border-slate-700">
                {/* Platform Tabs */}
                <div className="flex border-b border-slate-700">
                    <button onClick={() => setPlatform('linux')} className={`flex-1 p-3 font-semibold transition-colors ${platform === 'linux' ? 'bg-slate-700/50 text-cyan-400' : 'text-slate-400 hover:bg-slate-800/50'}`}>
                        Linux
                    </button>
                    <button onClick={() => setPlatform('windows')} className={`flex-1 p-3 font-semibold transition-colors ${platform === 'windows' ? 'bg-slate-700/50 text-cyan-400' : 'text-slate-400 hover:bg-slate-800/50'}`}>
                        Windows 11 (WSL)
                    </button>
                </div>
                
                {/* Instructions */}
                <div className="p-6">
                    {platform === 'linux' && (
                        <div className="animate-fade-in">
                            <ol className="list-decimal list-inside space-y-4 text-slate-300">
                                <li>
                                    <span className="font-bold">Download your build files:</span>
                                    <div className="flex flex-col sm:flex-row gap-4 mt-2">
                                        <Button onClick={handleDownloadScript} className="w-full">Download build_distro.py</Button>
                                        <Button onClick={handleDownloadManifest} className="w-full">Download manifest.json</Button>
                                    </div>
                                </li>
                                <li>
                                    <span className="font-bold">Prerequisites:</span> Make sure you have Python 3 and <a href="https://docs.docker.com/engine/install/" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline">Docker</a> installed and running.
                                </li>
                                <li>
                                    <span className="font-bold">Run the build script:</span> Open your terminal, `cd` to your downloads folder, and run:
                                    <pre className="bg-slate-800 p-3 rounded-md mt-2 text-cyan-300 font-mono text-sm overflow-x-auto"><code>python3 build_distro.py manifest.json</code></pre>
                                </li>
                                <li>
                                    <span className="font-bold">Wait:</span> The script will download packages and build your <code>.iso</code> file. This can take a long time. The final ISO will be in the `build_environment` folder.
                                </li>
                            </ol>
                        </div>
                    )}

                    {platform === 'windows' && (
                        <div className="animate-fade-in">
                             <ol className="list-decimal list-inside space-y-4 text-slate-300">
                                <li>
                                    <span className="font-bold">Download your build files:</span>
                                    <div className="flex flex-col sm:flex-row gap-4 mt-2">
                                        <Button onClick={handleDownloadScript} className="w-full">Download build_distro.py</Button>
                                        <Button onClick={handleDownloadManifest} className="w-full">Download manifest.json</Button>
                                    </div>
                                </li>
                                <li>
                                    <span className="font-bold">Prerequisites:</span>
                                    <ul className="list-disc list-inside ml-4 mt-1 text-slate-400">
                                        <li>Install <a href="https://learn.microsoft.com/en-us/windows/wsl/install" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline">WSL 2</a> (e.g., Ubuntu).</li>
                                        <li>Install <a href="https://docs.docker.com/desktop/install/windows-install/" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline">Docker Desktop</a> and enable the WSL 2 backend in its settings.</li>
                                    </ul>
                                </li>
                                <li>
                                    <span className="font-bold">Run from WSL:</span> Open your WSL terminal (e.g., Ubuntu). Navigate to your Windows downloads folder and run the script:
                                    <pre className="bg-slate-800 p-3 rounded-md mt-2 text-cyan-300 font-mono text-sm overflow-x-auto">
                                        <code># Example path, change 'YourUser' to your Windows username{"\n"}cd /mnt/c/Users/YourUser/Downloads{"\n\n"}# Run the build script{"\n"}python3 build_distro.py manifest.json</code>
                                    </pre>
                                </li>
                                <li>
                                    <span className="font-bold">Wait:</span> The script will build your <code>.iso</code> inside WSL. You can access the final file from Windows Explorer in the same folder.
                                </li>
                            </ol>
                        </div>
                    )}
                </div>
            </div>
            <Button onClick={onRestart} variant="secondary" className="mt-8">
              Create Another Distro
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};

export default Step5Result;