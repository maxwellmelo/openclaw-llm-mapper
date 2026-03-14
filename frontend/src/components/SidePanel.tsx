import { useStore } from '../store/useStore';
import type { Agent, CronJob } from '../types';
import { Bot, Clock, Cpu, ChevronRight, AlertTriangle } from 'lucide-react';

export function SidePanel() {
  const { data, selectedNodeId, assignModel } = useStore();

  if (!selectedNodeId || !data) return null;

  // Find selected item
  let selectedAgent: Agent | null = null;
  let selectedCron: CronJob | null = null;
  let selectedModelId: string | null = null;

  if (selectedNodeId.startsWith('agent-')) {
    const id = selectedNodeId.replace('agent-', '');
    selectedAgent = data.agents.find(a => a.id === id) || null;
  } else if (selectedNodeId.startsWith('cron-')) {
    const id = selectedNodeId.replace('cron-', '');
    selectedCron = data.cronJobs.find(j => j.id === id) || null;
  } else if (selectedNodeId.startsWith('model-')) {
    // find model
    const modelNodeId = selectedNodeId.replace('model-', '');
    for (const prov of data.providers) {
      for (const m of prov.models) {
        if (m.id.replace(/[/:.]/g, '-') === modelNodeId) {
          selectedModelId = m.id;
          break;
        }
      }
    }
  }

  if (!selectedAgent && !selectedCron && !selectedModelId) return null;

  const allModels = data.providers.flatMap(p => p.models);

  return (
    <div
      className="w-80 glass-card border-l border-bg-border flex flex-col"
      style={{ borderRadius: 0 }}
    >
      <div className="px-4 py-3 border-b border-bg-border">
        <div className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
          {selectedAgent ? 'Agent Details' : selectedCron ? 'Cron Job Details' : 'Model Details'}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {selectedAgent && (
          <AgentDetails
            agent={selectedAgent}
            models={allModels}
            onAssign={(model) => assignModel('agent', selectedAgent!.id, model)}
          />
        )}
        {selectedCron && (
          <CronDetails
            job={selectedCron}
            models={allModels}
            onAssign={(model) => assignModel('cron', selectedCron!.id, model)}
          />
        )}
        {selectedModelId && (
          <ModelDetails
            modelId={selectedModelId}
            agents={data.agents}
            crons={data.cronJobs}
          />
        )}
      </div>
    </div>
  );
}

function AgentDetails({ agent, models, onAssign }: {
  agent: Agent;
  models: { id: string; name: string; provider: string }[];
  onAssign: (model: string) => void;
}) {
  const currentModelName = agent.model ? agent.model.split('/').pop() : 'None';
  const isOptimal = agent.model === agent.recommendedModel;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center">
          <Bot size={20} className="text-accent-blue" />
        </div>
        <div>
          <div className="font-bold text-text-primary">{agent.name}</div>
          <ComplexityBadge complexity={agent.complexity} />
        </div>
      </div>

      <InfoRow label="Current Model" value={currentModelName || '—'} />
      {!isOptimal && agent.recommendedModel && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-accent-yellow/5 border border-accent-yellow/20">
          <AlertTriangle size={14} className="text-accent-yellow mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs font-medium text-accent-yellow mb-1">Recommended</div>
            <div className="text-xs text-text-secondary">{agent.recommendedModel.split('/').pop()}</div>
            <button
              className="btn-primary text-xs mt-2 py-1"
              onClick={() => onAssign(agent.recommendedModel!)}
            >
              Apply Recommendation
            </button>
          </div>
        </div>
      )}

      <div>
        <div className="text-xs font-medium text-text-secondary mb-2">Assign Model</div>
        <div className="space-y-1 max-h-60 overflow-y-auto">
          {models.map(m => (
            <button
              key={m.id}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all duration-150 flex items-center justify-between group ${
                agent.model === m.id
                  ? 'bg-accent-blue/15 border border-accent-blue/30 text-accent-blue'
                  : 'hover:bg-bg-hover text-text-secondary hover:text-text-primary border border-transparent'
              }`}
              onClick={() => onAssign(m.id)}
            >
              <span className="truncate">{m.id}</span>
              {agent.model === m.id && <Cpu size={12} className="flex-shrink-0" />}
              {agent.model !== m.id && (
                <ChevronRight size={12} className="flex-shrink-0 opacity-0 group-hover:opacity-100" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function CronDetails({ job, models, onAssign }: {
  job: CronJob;
  models: { id: string; name: string; provider: string }[];
  onAssign: (model: string) => void;
}) {
  const currentModelName = job.model ? job.model.split('/').pop() : 'None';
  const isOptimal = job.model === job.recommendedModel;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent-purple/10 border border-accent-purple/20 flex items-center justify-center">
          <Clock size={20} className="text-accent-purple" />
        </div>
        <div>
          <div className="font-bold text-text-primary text-sm leading-tight">{job.name}</div>
          <ComplexityBadge complexity={job.complexity} />
        </div>
      </div>

      <InfoRow label="Schedule" value={<code className="font-mono text-accent-cyan">{job.schedule}</code>} />
      <InfoRow label="Agent" value={job.agentId} />
      <InfoRow label="Current Model" value={currentModelName || '—'} />
      <InfoRow label="Status" value={job.enabled ? '🟢 Enabled' : '🔴 Disabled'} />

      {!isOptimal && job.recommendedModel && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-accent-yellow/5 border border-accent-yellow/20">
          <AlertTriangle size={14} className="text-accent-yellow mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs font-medium text-accent-yellow mb-1">Recommended</div>
            <div className="text-xs text-text-secondary">{job.recommendedModel.split('/').pop()}</div>
            <button
              className="btn-primary text-xs mt-2 py-1"
              onClick={() => onAssign(job.recommendedModel!)}
            >
              Apply Recommendation
            </button>
          </div>
        </div>
      )}

      <div>
        <div className="text-xs font-medium text-text-secondary mb-2">Assign Model</div>
        <div className="space-y-1 max-h-56 overflow-y-auto">
          {models.map(m => (
            <button
              key={m.id}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all duration-150 flex items-center justify-between group ${
                job.model === m.id
                  ? 'bg-accent-purple/15 border border-accent-purple/30 text-accent-purple'
                  : 'hover:bg-bg-hover text-text-secondary hover:text-text-primary border border-transparent'
              }`}
              onClick={() => onAssign(m.id)}
            >
              <span className="truncate">{m.id}</span>
              {job.model === m.id && <Cpu size={12} className="flex-shrink-0" />}
              {job.model !== m.id && (
                <ChevronRight size={12} className="flex-shrink-0 opacity-0 group-hover:opacity-100" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ModelDetails({ modelId, agents, crons }: {
  modelId: string;
  agents: Agent[];
  crons: CronJob[];
}) {
  const assignedAgents = agents.filter(a => a.model === modelId);
  const assignedCrons = crons.filter(c => c.model === modelId);
  const modelName = modelId.split('/').pop();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center">
          <Cpu size={20} className="text-accent-blue" />
        </div>
        <div>
          <div className="font-bold text-text-primary">{modelName}</div>
          <div className="text-xs text-text-muted mt-0.5">{modelId}</div>
        </div>
      </div>

      {assignedAgents.length > 0 && (
        <div>
          <div className="text-xs font-medium text-text-secondary mb-2 flex items-center gap-1.5">
            <Bot size={12} /> Assigned Agents ({assignedAgents.length})
          </div>
          <div className="space-y-1">
            {assignedAgents.map(a => (
              <div key={a.id} className="px-3 py-1.5 rounded-lg bg-bg-hover text-xs text-text-primary flex items-center gap-2">
                <ComplexityDot complexity={a.complexity} />
                {a.id}
              </div>
            ))}
          </div>
        </div>
      )}

      {assignedCrons.length > 0 && (
        <div>
          <div className="text-xs font-medium text-text-secondary mb-2 flex items-center gap-1.5">
            <Clock size={12} /> Assigned Cron Jobs ({assignedCrons.length})
          </div>
          <div className="space-y-1">
            {assignedCrons.map(c => (
              <div key={c.id} className="px-3 py-1.5 rounded-lg bg-bg-hover text-xs text-text-primary flex items-center gap-2">
                <ComplexityDot complexity={c.complexity} />
                <span className="truncate">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {assignedAgents.length === 0 && assignedCrons.length === 0 && (
        <div className="text-xs text-text-muted text-center py-4">No assignments yet</div>
      )}
    </div>
  );
}

function ComplexityBadge({ complexity }: { complexity: 'heavy' | 'medium' | 'light' }) {
  const cfg = {
    heavy: { color: '#f78166', label: 'Heavy' },
    medium: { color: '#e3b341', label: 'Medium' },
    light: { color: '#3fb950', label: 'Light' },
  }[complexity];
  return (
    <span className="text-xs font-medium" style={{ color: cfg.color }}>
      {cfg.label} complexity
    </span>
  );
}

function ComplexityDot({ complexity }: { complexity: 'heavy' | 'medium' | 'light' }) {
  const colors = { heavy: '#f78166', medium: '#e3b341', light: '#3fb950' };
  return <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: colors[complexity] }} />;
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start gap-3">
      <span className="text-xs text-text-muted flex-shrink-0">{label}</span>
      <span className="text-xs text-text-primary text-right">{value}</span>
    </div>
  );
}
