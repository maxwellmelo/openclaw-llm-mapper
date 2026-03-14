import { useStore } from '../store/useStore';
import { X, Zap, ArrowRight, Bot, Clock } from 'lucide-react';

export function AutoRoutePreview() {
  const { autoRouteChanges, setShowAutoRoutePreview, triggerAutoRoute } = useStore();

  const handleApply = async () => {
    setShowAutoRoutePreview(false);
    await triggerAutoRoute(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(9,11,17,0.85)', backdropFilter: 'blur(8px)' }}>
      <div className="glass-card w-full max-w-2xl max-h-[80vh] flex flex-col shadow-card-hover">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-bg-border">
          <div className="w-8 h-8 rounded-lg bg-accent-green/10 border border-accent-green/20 flex items-center justify-center">
            <Zap size={16} className="text-accent-green" />
          </div>
          <div>
            <div className="font-bold text-text-primary">Auto-Route Preview</div>
            <div className="text-xs text-text-muted">{autoRouteChanges.length} suggested changes</div>
          </div>
          <button
            className="ml-auto text-text-muted hover:text-text-primary"
            onClick={() => setShowAutoRoutePreview(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2">
          {(autoRouteChanges as Array<{
            type: 'agent' | 'cron';
            id: string;
            name?: string;
            currentModel: string | null;
            recommendedModel: string;
            complexity: string;
          }>).map((change, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-lg bg-bg-hover border border-bg-border">
              <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                style={{
                  background: change.type === 'agent' ? 'rgba(63,185,80,0.1)' : 'rgba(188,140,255,0.1)',
                }}>
                {change.type === 'agent'
                  ? <Bot size={13} className="text-accent-green" />
                  : <Clock size={13} className="text-accent-purple" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-text-primary truncate">
                  {change.type === 'agent' ? change.id : (change.name || change.id)}
                </div>
                <div className="text-xs text-text-muted mt-0.5 flex items-center gap-1.5">
                  <span>{change.currentModel?.split('/').pop() || 'None'}</span>
                  <ArrowRight size={10} className="flex-shrink-0" />
                  <span className="text-accent-green">{change.recommendedModel.split('/').pop()}</span>
                  <span className="text-text-muted">({change.complexity})</span>
                </div>
              </div>
            </div>
          ))}
          {autoRouteChanges.length === 0 && (
            <div className="text-center py-8 text-text-muted text-sm">
              All models already optimally assigned! 🎉
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-bg-border">
          <button className="btn-secondary" onClick={() => setShowAutoRoutePreview(false)}>
            Cancel
          </button>
          {autoRouteChanges.length > 0 && (
            <button className="btn-success" onClick={handleApply}>
              <Zap size={14} />
              Apply {autoRouteChanges.length} Changes
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
