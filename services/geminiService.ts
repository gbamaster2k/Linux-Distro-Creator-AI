import { GoogleGenAI, Type } from "@google/genai";
import { BuildKit, DistroDetails } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateDistroDetails = async (philosophy: string): Promise<{ name: string, tagline: string, description:string }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are an expert in branding for open-source projects. Based on the following core philosophy for a new Linux distribution, generate a unique and creative name, a catchy one-sentence tagline, and a detailed, exciting description of what makes the distro special. The core philosophy is: '${philosophy}'. Return the result as a JSON object.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: 'The unique name of the Linux distribution.' },
            tagline: { type: Type.STRING, description: 'A catchy, one-sentence tagline for the distro.' },
            description: { type: Type.STRING, description: 'A detailed description of the distro, highlighting its features and target audience.' },
          },
          required: ["name", "tagline", "description"]
        },
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating distro details:", error);
    throw new Error("Failed to generate distribution details. Please try again.");
  }
};

export const generateDistroLogo = async (name: string, description: string): Promise<string> => {
  try {
    const prompt = `Create a modern, sleek, and minimalist logo for a Linux distribution. The name is '${name}'. The concept is: '${description}'. The logo should be an abstract symbol, suitable for a tech product. Do not include any text in the logo. The logo should be on a dark, slightly textured background. Style: vector, clean lines, professional.`;
    
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '1:1',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      return `data:image/png;base64,${base64ImageBytes}`;
    }
    throw new Error("No image was generated.");
  } catch (error) {
    console.error("Error generating distro logo:", error);
    throw new Error("Failed to generate a logo. Please try again.");
  }
};

export const streamBuildLogs = async (name: string, onChunk: (text: string) => void): Promise<void> => {
  try {
    const prompt = `You are a Linux kernel build system simulator. Generate a continuous stream of plausible-looking but fake build logs for creating a new Linux distribution from scratch named '${name}'. Include steps like 'Compiling kernel modules...', 'Setting up package manager...', 'Configuring display server...', 'Applying custom theming...'. Make it look technical and exciting. Add some fun, quirky comments in the logs. End with a success message like 'Build successful! ${name} is ready to boot!'`;

    const responseStream = await ai.models.generateContentStream({
       model: "gemini-2.5-flash",
       contents: prompt,
    });

    for await (const chunk of responseStream) {
      onChunk(chunk.text);
    }
  } catch (error) {
    console.error("Error streaming build logs:", error);
    onChunk("\n\n--- BUILD FAILED: An unexpected error occurred. ---");
  }
};

export const generateBootMessage = async (name: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a cool, futuristic, one-line boot message for a new Linux distribution called '${name}'. Something you'd see when the system starts up.`,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating boot message:", error);
    return `Welcome to ${name}.`;
  }
};

export const generateBuildKit = async (distroDetails: DistroDetails): Promise<BuildKit> => {
  try {
    const prompt = `
      Based on the following Linux distribution details, generate a conceptual "Build Kit".
      - Name: ${distroDetails.name}
      - Philosophy: ${distroDetails.philosophy}
      - Description: ${distroDetails.description}

      The kit must contain two components:
      1.  A 'manifest.json' file content: A JSON object detailing the software for a Debian-based system. It should include keys: 'distroName', 'base' (should be 'debian'), 'desktopEnvironment' (e.g., 'gnome', 'kde', 'xfce', 'i3'), 'coreUtils' (an array of essential command-line tools), 'desktopPackages' (packages for the chosen DE), and 'defaultApplications' (e.g., 'firefox-esr', 'libreoffice', 'vlc'). Select appropriate packages based on the distro's philosophy.
      2.  A 'README.md' file content: A short markdown file explaining the distro concept and how to use the build script. It MUST have two main sections: '### Building on Linux' and '### Building on Windows 11 (with WSL 2)'. The instructions should be clear and concise, explaining the prerequisites (Docker, Python 3) and the command to run the script for each platform.

      Return the result as a single JSON object.
    `;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            manifest: { type: Type.STRING, description: "The content of the conceptual manifest.json file as a JSON string." },
            readme: { type: Type.STRING, description: "The content of the conceptual README.md file." },
          },
          required: ["manifest", "readme"]
        },
      },
    });

    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    
    // Ensure the manifest is a pretty-printed string
    parsed.manifest = JSON.stringify(JSON.parse(parsed.manifest), null, 2);
    
    return parsed;

  } catch (error) {
    console.error("Error generating build kit:", error);
    throw new Error("Failed to generate the build kit. Please try again.");
  }
};