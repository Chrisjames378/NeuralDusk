import React, { useState } from 'react';
import {
  FileText,
  ExternalLink,
  Copy,
  Check,
  X,
  Sparkles,
  CloudUpload,
  AlertCircle,
  Loader2
} from 'lucide-react';
import {
  createGoogleDocWithReadme,
  requestGoogleAccessToken,
  README_CONTENT,
  GoogleDocResult,
} from '../services/googleDocsService';

interface GoogleDocsExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const GoogleDocsExportModal: React.FC<GoogleDocsExportModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [loading, setLoading] = useState(false);
  const [docResult, setDocResult] = useState<GoogleDocResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [manualToken, setManualToken] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCreateWithOAuth = async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      // 1. Obtain token via Google Identity Services
      let token = manualToken.trim();
      if (!token) {
        try {
          token = await requestGoogleAccessToken();
        } catch (gsiErr: any) {
          console.warn('GSI popup request failed or blocked, falling back:', gsiErr);
          setShowManualInput(true);
          throw new Error(
            gsiErr.message ||
              'OAuth prompt closed or unavailable in this view. You can also paste an access token or copy the markdown below.'
          );
        }
      }

      // 2. Create the document
      const result = await createGoogleDocWithReadme(token);
      setDocResult(result);
      onShowToast('Created Google Doc with README.md!', 'success');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to export to Google Docs');
      onShowToast('Could not export to Google Docs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyReadme = () => {
    navigator.clipboard.writeText(README_CONTENT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    onShowToast('README.md copied to clipboard!', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-gray-950 border border-gray-800 rounded-2xl max-w-2xl w-full p-5 md:p-6 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition p-1.5 rounded-lg bg-gray-900 border border-gray-800"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <span>Google Docs README Export</span>
              <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full">
                Google Workspace
              </span>
            </h2>
            <p className="text-xs text-gray-400">
              Export and sync the project's <span className="font-mono text-cyan-400">README.md</span> directly to your Google Drive as an editable Google Document.
            </p>
          </div>
        </div>

        {/* Success Banner if Doc Created */}
        {docResult && (
          <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-4 space-y-2">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs">
              <Check className="w-4 h-4" />
              <span>Google Document Created Successfully!</span>
            </div>
            <p className="text-[11px] text-emerald-200 font-mono">
              Title: {docResult.title}
            </p>
            <div className="pt-1 flex items-center space-x-2">
              <a
                href={docResult.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs font-mono transition flex items-center space-x-1.5 hover:bg-emerald-400"
              >
                <span>Open in Google Docs</span>
                <ExternalLink className="w-3.5 h-3.5 ml-1" />
              </a>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(docResult.url);
                  onShowToast('Doc link copied!', 'success');
                }}
                className="px-3 py-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-300 text-xs font-mono hover:text-white"
              >
                Copy Link
              </button>
            </div>
          </div>
        )}

        {/* Error notification if any */}
        {errorMsg && (
          <div className="bg-rose-950/60 border border-rose-500/40 rounded-xl p-3.5 text-xs text-rose-300 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <div className="space-y-1">
              <div className="font-semibold">Notice</div>
              <div className="text-[11px] leading-relaxed text-rose-200">{errorMsg}</div>
            </div>
          </div>
        )}

        {/* Export Action Card */}
        <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-4 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-gray-200 flex items-center">
                <CloudUpload className="w-4 h-4 mr-1.5 text-cyan-400" />
                1-Click Export to Google Docs
              </div>
              <div className="text-[11px] text-gray-400">
                Creates a new document in your Google Drive with full Markdown formatting and deployment instructions.
              </div>
            </div>

            <button
              onClick={handleCreateWithOAuth}
              disabled={loading}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs font-mono transition flex items-center justify-center space-x-2 shadow-lg shadow-blue-900/30 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Connecting to Docs...</span>
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5" />
                  <span>Export to Google Docs</span>
                </>
              )}
            </button>
          </div>

          {/* Manual Token input (optional fallback) */}
          {showManualInput && (
            <div className="pt-2 border-t border-gray-800 space-y-2">
              <label className="text-[10px] font-mono text-gray-400 block">
                Manual Google OAuth Bearer Token (Optional fallback):
              </label>
              <input
                type="text"
                placeholder="ya29.a0..."
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-300 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {/* Readme Content Preview & Copy Button */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-gray-400 uppercase">
              README.md Source Content
            </span>
            <button
              onClick={handleCopyReadme}
              className="px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 text-xs font-mono text-gray-300 transition flex items-center space-x-1.5"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied Markdown' : 'Copy Raw Markdown'}</span>
            </button>
          </div>
          <div className="bg-black/80 border border-gray-800 rounded-xl p-3.5 text-xs font-mono text-gray-300 h-44 overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner">
            {README_CONTENT}
          </div>
        </div>

        {/* Git instructions reference */}
        <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-3.5 space-y-2">
          <div className="text-[11px] font-mono font-bold text-gray-300 flex items-center">
            <span>Terminal Git Deployment Sequence</span>
          </div>
          <div className="bg-black/90 p-2.5 rounded-lg font-mono text-[10px] text-cyan-300 space-y-1">
            <div>git init</div>
            <div>git add .</div>
            <div>git commit -m "feat: NeuralDusk Ghostform command center with dual-AI synthesis"</div>
            <div>git remote add origin https://github.com/YOUR_USERNAME/ghostform-command-center.git</div>
            <div>git branch -M main</div>
            <div>git push -u origin main</div>
          </div>
        </div>
      </div>
    </div>
  );
};
