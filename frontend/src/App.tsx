import { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Toolbar } from './components/Toolbar';
import { GraphView } from './components/GraphView';
import { SidePanel } from './components/SidePanel';
import { AuditLog } from './components/AuditLog';
import { AutoRoutePreview } from './components/AutoRoutePreview';

export default function App() {
  const { loadData, loadAudit, loading, error, activeTab, showAutoRoutePreview } = useStore();

  useEffect(() => {
    loadData();
    loadAudit();
  }, []);

  return (
    <div className="flex flex-col h-screen bg-bg-deep overflow-hidden">
      <Toolbar />

      {error && (
        <div className="px-4 py-2 bg-accent-orange/10 border-b border-accent-orange/20 text-xs text-accent-orange flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
          <span className="text-text-muted ml-2">Make sure the backend is running on port 3847</span>
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        {activeTab === 'graph' ? (
          <>
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-10 h-10 border-2 border-accent-blue/30 border-t-accent-blue rounded-full animate-spin mx-auto mb-4" />
                  <div className="text-sm text-text-muted">Loading OpenClaw data...</div>
                </div>
              </div>
            ) : (
              <>
                <GraphView />
                <SidePanel />
              </>
            )}
          </>
        ) : (
          <AuditLog />
        )}
      </div>

      {showAutoRoutePreview && <AutoRoutePreview />}
    </div>
  );
}
