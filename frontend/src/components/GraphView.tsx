import { useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  type Connection,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useStore } from '../store/useStore';
import { buildGraph } from '../utils/buildGraph';
import { ProviderNode } from './nodes/ProviderNode';
import { ModelNode } from './nodes/ModelNode';
import { AgentNode } from './nodes/AgentNode';
import { CronNode } from './nodes/CronNode';

const nodeTypes = {
  providerNode: ProviderNode,
  modelNode: ModelNode,
  agentNode: AgentNode,
  cronNode: CronNode,
};

export function GraphView() {
  const { data, selectedNodeId, setSelectedNode, assignModel } = useStore();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  // Rebuild graph when data or selection changes
  const { nodes: builtNodes, edges: builtEdges } = useMemo(() => {
    if (!data) return { nodes: [], edges: [] };
    return buildGraph(data, selectedNodeId);
  }, [data, selectedNodeId]);

  useEffect(() => {
    setNodes(builtNodes);
    setEdges(builtEdges);
  }, [builtNodes, builtEdges, setNodes, setEdges]);

  // Handle drag-connect: model -> agent/cron = assign
  const onConnect = useCallback(
    async (connection: Connection) => {
      const { source, target } = connection;
      if (!source || !target || !data) return;

      // Extract model ID from source node
      const sourceNode = nodes.find(n => n.id === source);
      if (!sourceNode || sourceNode.type !== 'modelNode') return;

      const modelId = (sourceNode.data as Record<string, unknown>)['modelId'] as string;

      // Determine if target is agent or cron
      if (target.startsWith('agent-')) {
        const agentId = target.replace('agent-', '');
        await assignModel('agent', agentId, modelId);
      } else if (target.startsWith('cron-')) {
        const jobId = target.replace('cron-', '');
        await assignModel('cron', jobId, modelId);
      }

      // Add edge optimistically
      setEdges(eds => addEdge({ ...connection, type: 'smoothstep', animated: true }, eds));
    },
    [nodes, data, assignModel, setEdges]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedNode(selectedNodeId === node.id ? null : node.id);
    },
    [selectedNodeId, setSelectedNode]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  if (!data) {
    return (
      <div className="flex-1 flex items-center justify-center text-text-muted">
        <div className="text-center">
          <div className="text-4xl mb-4">🔌</div>
          <div className="text-lg font-medium mb-2">No data loaded</div>
          <div className="text-sm">Check backend connection</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 relative depth-grid">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.3}
        maxZoom={2}
        defaultEdgeOptions={{ type: 'smoothstep' }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={32}
          size={1}
          color="rgba(88,166,255,0.08)"
        />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={(node) => {
            if (node.type === 'providerNode') return '#f78166';
            if (node.type === 'modelNode') return '#58a6ff';
            if (node.type === 'agentNode') return '#3fb950';
            if (node.type === 'cronNode') return '#bc8cff';
            return '#8b949e';
          }}
          maskColor="rgba(9,11,17,0.8)"
        />
      </ReactFlow>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 glass-card px-3 py-2 flex items-center gap-4 text-xs text-text-secondary">
        <span className="font-semibold text-text-primary">Legend:</span>
        {[
          { color: '#f78166', label: 'Provider' },
          { color: '#58a6ff', label: 'Model' },
          { color: '#3fb950', label: 'Agent' },
          { color: '#bc8cff', label: 'Cron' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
            <span>{label}</span>
          </div>
        ))}
        <span className="text-text-muted ml-2">Drag from Model → Agent/Cron to assign</span>
      </div>
    </div>
  );
}
