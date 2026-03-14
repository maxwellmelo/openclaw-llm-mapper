import type { Node, Edge } from '@xyflow/react';
import type { AppData } from '../types';

const PROVIDER_X = 60;
const MODEL_X = 340;
const AGENT_X = 660;
const CRON_X = 660;

const NODE_HEIGHT = 72;
const PROVIDER_GAP = 24;
const MODEL_GAP = 16;
const TARGET_GAP = 14;

export function buildGraph(data: AppData, selectedNodeId: string | null) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Track vertical positions
  let totalY = 40;

  data.providers.forEach((provider, pIdx) => {
    const provY = totalY;
    const provNodeId = `provider-${provider.id}`;

    // Count how many agents/crons are assigned to models in this provider
    const assignedCount = [...data.agents, ...data.cronJobs].filter(item => {
      return item.model && item.model.startsWith(`${provider.id}/`);
    }).length;

    nodes.push({
      id: provNodeId,
      type: 'providerNode',
      position: { x: PROVIDER_X, y: provY },
      data: {
        label: provider.name,
        color: provider.id,
        modelCount: provider.models.length,
        assignedCount,
      },
      draggable: true,
    });

    // Add models for this provider
    let modelStartY = provY;

    provider.models.forEach((model, mIdx) => {
      const modelNodeId = `model-${model.id.replace(/[/:.]/g, '-')}`;
      const modelY = modelStartY + mIdx * (NODE_HEIGHT + MODEL_GAP);

      // Count assignments to this model
      const modelAssignedCount = [...data.agents, ...data.cronJobs].filter(item => {
        return item.model === model.id;
      }).length;

      nodes.push({
        id: modelNodeId,
        type: 'modelNode',
        position: { x: MODEL_X, y: modelY },
        data: {
          label: model.name,
          modelId: model.id,
          providerId: provider.id,
          assignedCount: modelAssignedCount,
        },
        selected: selectedNodeId === modelNodeId,
        draggable: true,
      });

      // Edge: provider -> model
      edges.push({
        id: `e-${provNodeId}-${modelNodeId}`,
        source: provNodeId,
        target: modelNodeId,
        type: 'default',
        style: { stroke: '#30363d', strokeWidth: 1.5 },
        animated: false,
      });
    });

    totalY += Math.max(
      (provider.models.length) * (NODE_HEIGHT + MODEL_GAP) + PROVIDER_GAP,
      NODE_HEIGHT + PROVIDER_GAP
    );

    if (pIdx < data.providers.length - 1) totalY += 10;
  });

  // Place agents and crons on the right
  let agentY = 40;
  const agentModelEdges = new Set<string>();

  data.agents.forEach(agent => {
    const agentNodeId = `agent-${agent.id}`;
    nodes.push({
      id: agentNodeId,
      type: 'agentNode',
      position: { x: AGENT_X, y: agentY },
      data: {
        label: agent.name,
        agentId: agent.id,
        model: agent.model,
        complexity: agent.complexity,
        recommendedModel: agent.recommendedModel,
      },
      selected: selectedNodeId === agentNodeId,
      draggable: true,
    });

    // Edge: model -> agent (if assigned)
    if (agent.model) {
      const modelNodeId = `model-${agent.model.replace(/[/:.]/g, '-')}`;
      const edgeId = `e-${modelNodeId}-${agentNodeId}`;
      if (!agentModelEdges.has(edgeId)) {
        agentModelEdges.add(edgeId);
        edges.push({
          id: edgeId,
          source: modelNodeId,
          target: agentNodeId,
          type: 'smoothstep',
          style: {
            stroke: selectedNodeId === agentNodeId ? '#58a6ff' : '#30363d',
            strokeWidth: selectedNodeId === agentNodeId ? 2 : 1.5,
          },
          animated: selectedNodeId === agentNodeId,
        });
      }
    }

    agentY += NODE_HEIGHT + TARGET_GAP;
  });

  // Place cron jobs below agents (same column)
  agentY += 20; // gap between agents and crons

  data.cronJobs.forEach(job => {
    const cronNodeId = `cron-${job.id}`;
    nodes.push({
      id: cronNodeId,
      type: 'cronNode',
      position: { x: CRON_X, y: agentY },
      data: {
        label: job.name,
        jobId: job.id,
        schedule: job.schedule,
        model: job.model,
        complexity: job.complexity,
        recommendedModel: job.recommendedModel,
        enabled: job.enabled,
      },
      selected: selectedNodeId === cronNodeId,
      draggable: true,
    });

    // Edge: model -> cron (if assigned)
    if (job.model) {
      const modelNodeId = `model-${job.model.replace(/[/:.]/g, '-')}`;
      const edgeId = `e-${modelNodeId}-${cronNodeId}`;
      edges.push({
        id: edgeId,
        source: modelNodeId,
        target: cronNodeId,
        type: 'smoothstep',
        style: {
          stroke: selectedNodeId === cronNodeId ? '#bc8cff' : '#30363d',
          strokeWidth: selectedNodeId === cronNodeId ? 2 : 1.5,
        },
        animated: selectedNodeId === cronNodeId,
      });
    }

    agentY += NODE_HEIGHT + TARGET_GAP;
  });

  return { nodes, edges };
}
