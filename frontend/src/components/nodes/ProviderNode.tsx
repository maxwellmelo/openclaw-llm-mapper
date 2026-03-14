import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Server } from 'lucide-react';

interface ProviderNodeData {
  label: string;
  modelCount: number;
  color: string;
}

const PROVIDER_COLORS: Record<string, { accent: string; bg: string }> = {
  anthropic: { accent: '#f78166', bg: 'rgba(247,129,102,0.08)' },
  'openai-codex': { accent: '#3fb950', bg: 'rgba(63,185,80,0.08)' },
  openai: { accent: '#3fb950', bg: 'rgba(63,185,80,0.08)' },
  'google-antigravity': { accent: '#58a6ff', bg: 'rgba(88,166,255,0.08)' },
  'google-gemini-cli': { accent: '#58a6ff', bg: 'rgba(88,166,255,0.08)' },
  openrouter: { accent: '#bc8cff', bg: 'rgba(188,140,255,0.08)' },
};

export const getProviderStyle = (providerId: string) => {
  return PROVIDER_COLORS[providerId] || { accent: '#e3b341', bg: 'rgba(227,179,65,0.08)' };
};

export const ProviderNode = memo(({ data }: NodeProps) => {
  const nodeData = data as unknown as ProviderNodeData;
  const style = getProviderStyle(nodeData.color);

  return (
    <div
      className="node-card px-4 py-3 cursor-default"
      style={{
        background: `linear-gradient(135deg, ${style.bg} 0%, rgba(22,27,34,0.95) 100%)`,
        borderColor: `${style.accent}40`,
        boxShadow: `0 0 24px ${style.accent}18, 0 4px 16px rgba(0,0,0,0.4)`,
        minWidth: 180,
      }}
    >
      <div className="flex items-center gap-2.5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: style.bg, border: `1px solid ${style.accent}40` }}
        >
          <Server size={16} style={{ color: style.accent }} />
        </div>
        <div>
          <div className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-0.5">
            Provider
          </div>
          <div className="text-sm font-bold text-text-primary leading-tight">
            {nodeData.label}
          </div>
          <div className="text-xs mt-0.5" style={{ color: style.accent }}>
            {nodeData.modelCount} model{nodeData.modelCount !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Decorative bar */}
      <div
        className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-xl"
        style={{ background: `linear-gradient(90deg, transparent, ${style.accent}60, transparent)` }}
      />

      <Handle type="source" position={Position.Right} style={{ opacity: 0, pointerEvents: 'none' }} />
    </div>
  );
});
