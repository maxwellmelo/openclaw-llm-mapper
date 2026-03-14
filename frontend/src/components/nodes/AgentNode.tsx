import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Bot, AlertCircle } from 'lucide-react';

interface AgentNodeData {
  label: string;
  agentId: string;
  model: string | null;
  complexity: 'heavy' | 'medium' | 'light';
  recommendedModel: string | null;
  isSelected: boolean;
}

const COMPLEXITY_CONFIG = {
  heavy: { color: '#f78166', label: 'Heavy', bg: 'rgba(247,129,102,0.08)' },
  medium: { color: '#e3b341', label: 'Medium', bg: 'rgba(227,179,65,0.08)' },
  light: { color: '#3fb950', label: 'Light', bg: 'rgba(63,185,80,0.08)' },
};

export const AgentNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as AgentNodeData;
  const cmp = COMPLEXITY_CONFIG[nodeData.complexity] || COMPLEXITY_CONFIG.medium;
  const modelName = nodeData.model ? nodeData.model.split('/').pop() : null;
  const hasOptimalModel = nodeData.model === nodeData.recommendedModel;

  return (
    <div
      className="node-card px-3.5 py-3 cursor-pointer"
      style={{
        background: selected
          ? `linear-gradient(135deg, rgba(88,166,255,0.08) 0%, rgba(22,27,34,0.98) 100%)`
          : 'rgba(22,27,34,0.92)',
        borderColor: selected ? '#58a6ff80' : '#21262d',
        boxShadow: selected
          ? '0 0 20px rgba(88,166,255,0.2), 0 4px 16px rgba(0,0,0,0.5)'
          : '0 2px 8px rgba(0,0,0,0.3)',
        minWidth: 190,
      }}
    >
      <Handle type="target" position={Position.Left} />

      <div className="flex items-start gap-2.5">
        <div className="flex flex-col items-center gap-1">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: selected ? 'rgba(88,166,255,0.1)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${selected ? '#58a6ff40' : '#30363d'}`,
            }}
          >
            <Bot size={16} style={{ color: selected ? '#58a6ff' : '#8b949e' }} />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-sm font-semibold text-text-primary truncate">{nodeData.label}</span>
            {!hasOptimalModel && (
              <AlertCircle size={12} className="text-accent-yellow flex-shrink-0" aria-label="Not using recommended model" />
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="badge text-xs"
              style={{ color: cmp.color, borderColor: `${cmp.color}30`, background: cmp.bg, border: '1px solid' }}
            >
              {cmp.label}
            </span>
            {modelName && (
              <span className="text-xs text-text-muted truncate max-w-[110px]">{modelName}</span>
            )}
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Right} style={{ opacity: 0, pointerEvents: 'none' }} />
    </div>
  );
});
