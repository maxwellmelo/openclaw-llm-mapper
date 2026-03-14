import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import type { AuditEntry } from '../types';
import { History, ArrowRight, Zap, Settings, RefreshCw } from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export function AuditLog() {
  const { audit, loadAudit } = useStore();

  useEffect(() => {
    loadAudit();
  }, []);

  const getIcon = (action: string) => {
    if (action.includes('assign')) return <ArrowRight size={14} className="text-accent-blue" />;
    if (action.includes('auto_route')) return <Zap size={14} className="text-accent-green" />;
    if (action.includes('config')) return <Settings size={14} className="text-accent-yellow" />;
    return <RefreshCw size={14} className="text-text-muted" />;
  };

  const getDescription = (entry: AuditEntry) => {
    switch (entry.action) {
      case 'assign_agent':
        return (
          <span>
            Assigned <span className="text-text-primary font-medium">{entry.newModel?.split('/').pop()}</span>
            {' '}to agent <span className="text-accent-blue">{entry.agentId}</span>
            {entry.previousModel && (
              <span className="text-text-muted"> (was {entry.previousModel.split('/').pop()})</span>
            )}
          </span>
        );
      case 'assign_cron':
        return (
          <span>
            Assigned <span className="text-text-primary font-medium">{entry.newModel?.split('/').pop()}</span>
            {' '}to cron <span className="text-accent-purple">"{entry.jobName}"</span>
            {entry.previousModel && (
              <span className="text-text-muted"> (was {entry.previousModel.split('/').pop()})</span>
            )}
          </span>
        );
      case 'auto_route':
        return (
          <span>
            Auto-route applied <span className="text-accent-green font-medium">{entry.appliedCount}</span> changes
          </span>
        );
      case 'config_update':
        return (
          <span>
            Install path updated
          </span>
        );
      default:
        return <span className="text-text-muted">{entry.action}</span>;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-accent-purple/10 border border-accent-purple/20 flex items-center justify-center">
            <History size={18} className="text-accent-purple" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-primary">Audit Log</h2>
            <p className="text-xs text-text-muted">{audit.length} entries • All model assignments tracked</p>
          </div>
          <button
            className="btn-secondary text-xs ml-auto"
            onClick={loadAudit}
          >
            <RefreshCw size={13} />
            Refresh
          </button>
        </div>

        {audit.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-3xl mb-3">📋</div>
            <div className="text-text-muted text-sm">No audit entries yet</div>
            <div className="text-text-muted text-xs mt-1">Assignments will appear here</div>
          </div>
        ) : (
          <div className="space-y-2">
            {audit.map(entry => (
              <div key={entry.id} className="glass-card-hover px-4 py-3 flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-bg-hover flex items-center justify-center flex-shrink-0 mt-0.5">
                  {getIcon(entry.action)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-text-secondary leading-relaxed">
                    {getDescription(entry)}
                  </div>
                  {entry.backupPath && (
                    <div className="text-xs text-text-muted mt-0.5">
                      Backup: <code className="text-accent-cyan">{entry.backupPath}</code>
                    </div>
                  )}
                </div>
                <div className="text-xs text-text-muted whitespace-nowrap flex-shrink-0">
                  {dayjs(entry.timestamp).fromNow()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
