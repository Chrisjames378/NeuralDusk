/**
 * Google Docs & Drive API service for exporting README.md to a Google Doc.
 */

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
            error_callback?: (err: any) => void;
          }) => {
            requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

export interface GoogleDocResult {
  documentId: string;
  title: string;
  url: string;
}

export const README_CONTENT = `# NeuralDusk | Ghostform Autonomous Command Center

An underground electronic music command center and audiovisual hub powered by autonomous dual-AI (Gemini 3.7 Flash × DeepSeek-R1).

Official Hub: https://ghostform.ai.studio

---

## 🚀 Quick Deployment Guide

### Option 1: Export Directly to GitHub from Google AI Studio
1. In the Google AI Studio top-right navigation / settings menu, click "Export to GitHub" (or Download ZIP).
2. Connect your GitHub account and select your desired repository name (e.g. ghostform-command-center).
3. AI Studio will automatically push the entire repository to GitHub.

---

### Option 2: Deploy to Vercel in 2 Minutes
1. Go to vercel.com and click "Add New Project".
2. Select your imported GitHub Repository.
3. Framework Preset: Select Vite (Build command: npm run build, Output Directory: dist).
4. Environment Variables:
   - Add GEMINI_API_KEY = your_google_gemini_api_key
5. Click Deploy. Vercel will automatically build and serve the application globally with SSL.

---

### Option 3: Manual Git Push via Terminal

git init
git add .
git commit -m "feat: NeuralDusk Ghostform command center with dual-AI synthesis"
git remote add origin https://github.com/YOUR_USERNAME/ghostform-command-center.git
git branch -M main
git push -u origin main

---

## 🎛️ Key Features

- Official Hub Synchronization: Synced with ghostform.ai.studio
- 16:9 Audio-Reactive Visualizer: 5 themes, particle rain, and 10s WebM HD video recording
- 909 & 2-Step Beat Sequencer: 16-step grid, micro-timing swing, live Web Audio synthesis
- AI Stem Lab: 4-channel real-time stem isolator with live volume/mute/solo and VIP remix director
- Real-Time DSP Mastering Suite: 5-band parametric EQ, tape saturation, stereo width, True-Peak VU meters
- Release Dispatchers: SoundCloud metadata formatter, Bandcamp 3D vinyl & cassette package, and YouTube Kit
- Physical Merch Studio: Gatefold vinyl, smoky cassettes, and cyberpunk apparel customizer
- Promo & Countdown Hub: Live release drop timer, EPK press release generator, and social campaign threads

---

## 🛠️ Local Development

# Install dependencies
npm install

# Run full-stack dev server
npm run dev

# Build for production
npm run build
`;

/**
 * Creates a Google Doc with README content using an OAuth access token
 */
export async function createGoogleDocWithReadme(
  accessToken: string,
  docTitle: string = 'NeuralDusk | Ghostform - README'
): Promise<GoogleDocResult> {
  // 1. Create a blank Google Document
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: docTitle,
    }),
  });

  if (!createRes.ok) {
    const errJson = await createRes.json().catch(() => ({}));
    throw new Error(errJson.error?.message || `Failed to create Google Doc (${createRes.status})`);
  }

  const doc = await createRes.json();
  const documentId = doc.documentId;

  // 2. Insert the README.md content into the created document
  const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            location: {
              index: 1,
            },
            text: README_CONTENT,
          },
        },
      ],
    }),
  });

  if (!updateRes.ok) {
    console.warn('Document created but failed to batch insert text; document is accessible.');
  }

  const url = `https://docs.google.com/document/d/${documentId}/edit`;

  return {
    documentId,
    title: docTitle,
    url,
  };
}

/**
 * Request OAuth token using Google Identity Services (GSI)
 */
export function requestGoogleAccessToken(clientId?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // If GSI is not loaded or client_id is not set
    if (!window.google?.accounts?.oauth2) {
      reject(new Error('Google Identity Services script not yet loaded. Please try again.'));
      return;
    }

    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId || '1060934149633-applet.apps.googleusercontent.com',
        scope: 'https://www.googleapis.com/auth/documents https://www.googleapis.com/auth/drive.file',
        callback: (response) => {
          if (response.error) {
            reject(new Error(response.error));
          } else if (response.access_token) {
            resolve(response.access_token);
          } else {
            reject(new Error('No access token returned.'));
          }
        },
        error_callback: (err) => {
          reject(err);
        },
      });

      client.requestAccessToken();
    } catch (e: any) {
      reject(e);
    }
  });
}
