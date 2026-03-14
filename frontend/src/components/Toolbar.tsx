import { useState } from 'react';
import { useStore } from '../store/useStore';
import { RefreshCw, Zap, Settings, History, LayoutDashboard, AlertTriangle, CheckCircle, Info } from 'lucide-react';

export function Toolbar() {
  const {
    loadData, loading, data, activeTab, setActiveTab,
    triggerAutoRoute, setShowSettings, notification, clearNotification,
    showSettings, openclawPath, setOpenclawPath,
  } = useStore();

  const [pathInput, setPathInput] = useState(openclawPath);

  const agentCount = data?.agents.length || 0;
  const cronCount = data?.cronJobs.length || 0;
  const providerCount = data?.providers.length || 0;

  const handleAutoRoute = async () => {
    await triggerAutoRoute(false);
  };

  return (
    <>
      {/* Top toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-bg-border bg-bg-base/80 backdrop-blur-sm z-10">
        {/* Brand */}
        <div className="flex items-center gap-2.5 mr-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue/30 to-accent-purple/30 border border-accent-blue/30 flex items-center justify-center">
            <span className="text-sm">🗺️</span>
          </div>
          <div>
            <div className="text-sm font-bold text-text-primary leading-tight">LLM Mapper</div>
            <div className="text-xs text-text-muted">OpenClaw</div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-2 ml-2">
          <Stat label="Providers" value={providerCount} color="#f78166" />
          <Stat label="Agents" value={agentCount} color="#3fb950" />
          <Stat label="Crons" value={cronCount} color="#bc8cff" />
        </div>

        <div className="flex-1" />

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            className={`btn-secondary text-xs ${activeTab === 'graph' ? 'border-accent-blue/40 text-accent-blue' : ''}`}
            onClick={() => setActiveTab('graph')}
          >
            <LayoutDashboard size={14} />
            Graph
          </button>
          <button
            className={`btn-secondary text-xs ${activeTab === 'audit' ? 'border-accent-purple/40 text-accent-purple' : ''}`}
            onClick={() => setActiveTab('audit')}
          >
            <History size={14} />
            Audit Log
          </button>

          <div className="w-px h-5 bg-bg-border mx-1" />

          <button
            className="btn-success text-xs"
            onClick={handleAutoRoute}
            title="Apply complexity-based auto-routing"
          >
            <Zap size={14} />
            Auto-Route
          </button>

          <button
            className={`btn-secondary text-xs ${loading ? 'opacity-50' : ''}`}
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            className={`btn-secondary text-xs ${showSettings ? 'border-accent-yellow/40 text-accent-yellow' : ''}`}
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings size={14} />
          </button>
        </div>
      </div>

      {/* Settings panel */}
      {showSettings && (
        <div className="px-4 py-3 border-b border-bg-border bg-bg-card/60 backdrop-blur-sm">
          <div className="flex items-center gap-3 max-w-2xl">
            <label className="text-xs text-text-secondary whitespace-nowrap">OpenClaw Path:</label>
            <input
              type="text"
              className="input-field text-xs"
              value={pathInput}
              onChange={e => setPathInput(e.target.value)}
              placeholder="/home/user/.openclaw"
              onKeyDown={e => e.key === 'Enter' && setOpenclawPath(pathInput)}
            />
            <button
              className="btn-primary text-xs whitespace-nowrap"
              onClick={() => setOpenclawPath(pathInput)}
            >
              Apply
            </button>
            <span className="text-xs text-text-muted">Current: <code className="text-accent-cyan">{openclawPath}</code></span>
          </div>
        </div>
      )}

      {/* Notification toast */}
      {notification && (
        <div
          className="fixed bottom-6 right-6 z-50 glass-card px-4 py-3 flex items-center gap-3 shadow-card-hover"
          style={{
            borderColor: notification.type === 'success' ? '#3fb95040' : notification.type === 'error' ? '#f7816640' : '#58a6ff40',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          {notification.type === 'success' && <CheckCircle size={16} className="text-accent-green" />}
          {notification.type === 'error' && <AlertTriangle size={16} className="text-accent-orange" />}
          {notification.type === 'info' && <Info size={16} className="text-accent-blue" />}
          <span className="text-sm text-text-primary">{notification.message}</span>
          <button onClick={clearNotification} className="text-text-muted hover:text-text-primary ml-1">✕</button>
        </div>
      )}
    </>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-bg-hover border border-bg-border">
      <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
      <span className="text-xs font-semibold text-text-primary">{value}</span>
      <span className="text-xs text-text-muted">{label}</span>
    </div>
  );
}
