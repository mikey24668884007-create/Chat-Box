import React, { useState } from 'react';
import { Settings } from '../lib/types';
import { DEFAULT_SYSTEM_PROMPT } from '../lib/storage';
import { X, Sliders, Key, Shield, RefreshCw, Trash2, Download, Upload, Moon, Sun, Monitor } from 'lucide-react';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onUpdateSettings: (newSettings: Settings) => void;
  onClearAllData: () => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onClearAllData,
  onExportData,
  onImportData,
}) => {
  const [model, setModel] = useState(settings.model);
  const [temperature, setTemperature] = useState(settings.temperature);
  const [systemPrompt, setSystemPrompt] = useState(settings.systemPrompt);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [theme, setTheme] = useState(settings.theme);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateSettings({
      model,
      temperature,
      systemPrompt: systemPrompt.trim() || DEFAULT_SYSTEM_PROMPT,
      apiKey: apiKey.trim(),
      theme,
    });
    onClose();
  };

  const handleResetPrompt = () => {
    setSystemPrompt(DEFAULT_SYSTEM_PROMPT);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white dark:bg-[#0f0f10] h-full shadow-2xl flex flex-col border-l border-black/10 dark:border-white/15 animate-slide-left">
        
        {/* Header */}
        <div className="p-4 border-b border-black/8 dark:border-white/8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#25D366]" />
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-gray-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-sm">
          
          {/* Theme Selector */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-800 dark:text-slate-200">Theme Appearance</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                  theme === 'light'
                    ? 'border-[#25D366] bg-[#25D366]/10 text-slate-900 font-medium'
                    : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-500" />
                <span>Light</span>
              </button>

              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                  theme === 'dark'
                    ? 'border-[#25D366] bg-[#25D366]/10 text-slate-900 dark:text-white font-medium'
                    : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'
                }`}
              >
                <Moon className="w-4 h-4 text-blue-400" />
                <span>Dark</span>
              </button>

              <button
                onClick={() => setTheme('system')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                  theme === 'system'
                    ? 'border-[#25D366] bg-[#25D366]/10 text-slate-900 dark:text-white font-medium'
                    : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span>System</span>
              </button>
            </div>
          </div>

          {/* Model Selector */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-800 dark:text-slate-200">AI Model</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#25D366]"
            >
              <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite (Fast & Efficient)</option>
              <option value="gemini-3.5-flash">Gemini 3.5 Flash (Balanced & Multimodal)</option>
              <option value="gemini-1.5-pro">Gemini 1.5 Pro (Advanced Reasoning)</option>
            </select>
          </div>

          {/* Temperature Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="font-semibold text-slate-800 dark:text-slate-200">Temperature: {temperature}</label>
              <span className="text-xs text-gray-400">{temperature < 0.5 ? 'Focused' : temperature > 0.8 ? 'Creative' : 'Balanced'}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full accent-[#25D366] cursor-pointer"
            />
          </div>

          {/* System Prompt */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="font-semibold text-slate-800 dark:text-slate-200">System Prompt</label>
              <button
                onClick={handleResetPrompt}
                className="text-xs text-[#25D366] hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Reset default
              </button>
            </div>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={4}
              className="w-full p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#25D366]"
            />
          </div>

          {/* Custom API Key (BYOK optional) */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-amber-500" />
              Custom Gemini API Key (Optional)
            </label>
            <input
              type="password"
              placeholder="Leave empty to use server key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#25D366]"
            />
            <p className="text-[11px] text-gray-500">Your API key is stored locally in your browser and never shared.</p>
          </div>

          {/* Data Management */}
          <div className="pt-4 border-t border-black/8 dark:border-white/8 space-y-3">
            <label className="font-semibold text-slate-800 dark:text-slate-200">Data & Backup</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={onExportData}
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 font-medium text-xs"
              >
                <Download className="w-4 h-4" />
                <span>Export JSON</span>
              </button>

              <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 font-medium text-xs cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Import JSON</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onImportData(file);
                  }}
                  className="hidden"
                />
              </label>
            </div>

            {showClearConfirm ? (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl space-y-2">
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">Are you sure? All conversations will be permanently deleted.</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="flex-1 py-1.5 rounded-lg bg-black/10 dark:bg-white/10 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onClearAllData();
                      setShowClearConfirm(false);
                      onClose();
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-red-500 text-white text-xs font-medium hover:bg-red-600"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 font-medium text-xs transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All Data</span>
              </button>
            )}
          </div>

        </div>

        {/* Footer Save */}
        <div className="p-4 border-t border-black/8 dark:border-white/8 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 font-medium text-sm hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-medium text-sm shadow-md transition-all"
          >
            Save Settings
          </button>
        </div>

      </div>
    </div>
  );
};
