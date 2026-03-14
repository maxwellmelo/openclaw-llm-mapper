import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Clock, Zap, AlertCircle } from 'lucide-react';

interface CronNodeData {
  label: string;
  jobId: string;
  schedule: string;
  model: string | null;
  complexity: 'heavy' | 'medium' | 'light';
  recommendedModel: string | null;
  enabled: boolean;
}

const COMPLEXITY_CONFIG = {
  heavy: { color: '#f78166', label: 'Heavy', bg: 'rgba(247,129,102,0.08)' },
  medium: { color: '#e3b341', label: 'Medium', bg: 'rgba(227,179,65,0.08)' },
  light: { color: '#3fb950', label: 'Light', bg: 'rgba(63,185,80,0.08)' },
};

export const CronNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as CronNodeData;
  const cmp = COMPLEXITY_CONFIG[nodeData.complexity] || COMPLEXITY_CONFIG.medium;
  const modelName = nodeData.model ? nodeData.model.split('/').pop() : null;
  const hasOptimalModel = nodeData.model === nodeData.recommendedModel;

  return (
    <div
      className="node-card px-3.5 py-3 cursor-pointer"
      style={{
        background: selected
          ? `linear-gradient(135deg, rgba(188,140,255,0.08) 0%, rgba(22,27,34,0.98) 100%)`
          : 'rgba(22,27,34,0.92)',
        borderColor: selected ? '#bc8cff80' : '#21262d',
        boxShadow: selected
          ? '0 0 20px rgba(188,140,255,0.2), 0 4px 16px rgba(0,0,0,0.5)'
          : '0 2px 8px rgba(0,0,0,0.3)',
        minWidth: 200,
        opacity: nodeData.enabled ? 1 : 0.55,
      }}
    >
      <Handle type="target" position={Position.Left} />

      <div className="flex items-start gap-2.5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{
            background: selected ? 'rgba(188,140,255,0.1)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${selected ? '#bc8cff40' : '#30363d'}`,
          }}
        >
          <Clock size={16} style={{ color: selected ? '#bc8cff' : '#8b949e' }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-xs font-semibold text-text-primary truncate max-w-[140px]">{nodeData.label}</span>
            {!hasOptimalModel && (
              <AlertCircle size={11} className="text-accent-yellow flex-shrink-0" aria-label="Not using recommended model" />
            )}
          </div>
          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
            <span
              className="badge text-xs"
              style={{ color: cmp.color, borderColor: `${cmp.color}30`, background: cmp.bg, border: '1px solid' }}
            >
              {cmp.label}
            </span>
            {!nodeData.enabled && (
              <span className="badge text-xs text-text-muted border border-bg-border bg-bg-hover">
                Disabled
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Zap size={10} className="text-text-muted" />
            <span className="text-xs text-text-muted font-mono">{nodeData.schedule}</span>
          </div>
          {modelName && (
            <div className="text-xs text-text-muted truncate max-w-[150px] mt-0.5">{modelName}</div>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Right} style={{ opacity: 0, pointerEvents: 'none' }} />
    </div>
  );
});
