import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Cpu } from 'lucide-react';
import { getProviderStyle } from './ProviderNode';

interface ModelNodeData {
  label: string;
  modelId: string;
  providerId: string;
  assignedCount: number;
}

export const ModelNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as ModelNodeData;
  const style = getProviderStyle(nodeData.providerId);

  return (
    <div
      className="node-card px-3.5 py-2.5 cursor-pointer"
      style={{
        background: selected
          ? `linear-gradient(135deg, ${style.bg} 0%, rgba(22,27,34,0.98) 100%)`
          : 'rgba(22,27,34,0.9)',
        borderColor: selected ? `${style.accent}60` : '#21262d',
        boxShadow: selected
          ? `0 0 20px ${style.accent}25, 0 4px 16px rgba(0,0,0,0.5)`
          : '0 2px 8px rgba(0,0,0,0.3)',
        minWidth: 170,
        position: 'relative',
      }}
    >
      <Handle type="target" position={Position.Left} />

      <div className="flex items-center gap-2">
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
          style={{
            background: selected ? style.bg : 'rgba(255,255,255,0.04)',
            border: `1px solid ${selected ? style.accent + '40' : '#30363d'}`,
          }}
        >
          <Cpu size={14} style={{ color: selected ? style.accent : '#8b949e' }} />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-text-primary leading-tight truncate max-w-[130px]">
            {nodeData.label}
          </div>
          {nodeData.assignedCount > 0 && (
            <div className="text-xs mt-0.5" style={{ color: style.accent }}>
              {nodeData.assignedCount} assigned
            </div>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Right} />
    </div>
  );
});
