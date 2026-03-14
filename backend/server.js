const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const dayjs = require('dayjs');

const app = express();
app.use(cors());
app.use(express.json());

// ---------- CONFIG ----------
let OPENCLAW_PATH = process.env.OPENCLAW_PATH || path.join(process.env.HOME || '/root', '.openclaw');

const AUDIT_LOG_FILE = path.join(__dirname, 'audit-log.json');
const CONFIG_FILE = path.join(__dirname, 'app-config.json');

function getInstallPaths() {
  return {
    openclaw: OPENCLAW_PATH,
    config: path.join(OPENCLAW_PATH, 'openclaw.json'),
    cron: path.join(OPENCLAW_PATH, 'cron', 'jobs.json'),
    agents: path.join(OPENCLAW_PATH, 'agents'),
  };
}

// ---------- HELPERS ----------
function readJSON(filePath, fallback = null) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    return fallback;
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function appendAuditLog(entry) {
  const log = readJSON(AUDIT_LOG_FILE, []);
  log.unshift({ ...entry, id: uuidv4(), timestamp: new Date().toISOString() });
  // Keep last 500 entries
  writeJSON(AUDIT_LOG_FILE, log.slice(0, 500));
}

function backupFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const ts = dayjs().format('YYYYMMDD-HHmmss');
  const backupPath = `${filePath}.bak-${ts}`;
  fs.copyFileSync(filePath, backupPath);
  return backupPath;
}

// ---------- COMPLEXITY ANALYSIS ----------
function analyzeCronComplexity(job) {
  let score = 0;
  const msg = (job.payload?.message || '').toLowerCase();
  const name = (job.name || '').toLowerCase();

  // Keyword scoring
  const heavyKeywords = ['analys', 'report', 'summariz', 'research', 'audit', 'review', 'investigat', 'complex', 'deep'];
  const medKeywords = ['check', 'monitor', 'fetch', 'scan', 'update', 'digest'];
  const lightKeywords = ['ping', 'status', 'health', 'notify', 'alert', 'remind'];

  heavyKeywords.forEach(k => { if (msg.includes(k) || name.includes(k)) score += 3; });
  medKeywords.forEach(k => { if (msg.includes(k) || name.includes(k)) score += 1; });
  lightKeywords.forEach(k => { if (msg.includes(k) || name.includes(k)) score -= 1; });

  // Schedule frequency scoring (more frequent = lighter model ok)
  const expr = job.schedule?.expr || '';
  const parts = expr.split(' ');
  if (parts.length >= 5) {
    const minute = parts[0];
    const hour = parts[1];
    if (minute.includes('/') && parseInt(minute.split('/')[1]) <= 5) score -= 2; // every 5 min = light
    if (hour === '*') score -= 1; // every hour = medium
    if (hour.includes(',')) score += 1; // multiple hours = medium+
  }

  // Timeout scoring
  const timeout = job.payload?.timeoutSeconds || job.timeoutSeconds || 0;
  if (timeout > 120) score += 2;
  if (timeout > 300) score += 2;

  // Message length (longer task = more complex)
  if (msg.length > 500) score += 2;
  if (msg.length > 200) score += 1;

  if (score >= 5) return 'heavy';
  if (score >= 2) return 'medium';
  return 'light';
}

function analyzeAgentComplexity(agent) {
  let score = 0;
  const id = (agent.id || '').toLowerCase();
  const role = (agent.role || agent.description || '').toLowerCase();

  const heavyRoles = ['architect', 'planner', 'reviewer', 'investigator', 'analyst', 'opus', 'orquestrador', 'main'];
  const lightRoles = ['setup', 'verifier', 'pr', 'spark', 'qa', 'haiku', 'notify'];

  heavyRoles.forEach(k => { if (id.includes(k) || role.includes(k)) score += 3; });
  lightRoles.forEach(k => { if (id.includes(k) || role.includes(k)) score -= 2; });

  if (score >= 4) return 'heavy';
  if (score >= 1) return 'medium';
  return 'light';
}

// Recommend model based on complexity
function recommendModel(complexity, availableModels) {
  const modelPriority = {
    heavy: ['claude-opus', 'gpt-5.3-codex', 'gpt-5.4', 'gemini-3.1-pro', 'claude-sonnet'],
    medium: ['claude-sonnet', 'gemini-3.1-pro', 'gpt-5.3-codex', 'claude-haiku'],
    light: ['claude-haiku', 'gemini-2.5-flash', 'gpt-5.1-codex-mini', 'claude-sonnet'],
  };
  const priorities = modelPriority[complexity] || modelPriority.medium;
  for (const pref of priorities) {
    const found = availableModels.find(m => m.id.toLowerCase().includes(pref.toLowerCase()));
    if (found) return found.id;
  }
  return availableModels[0]?.id || null;
}

// ---------- DATA LOADING ----------
function loadData(openclawPath = OPENCLAW_PATH) {
  const paths = {
    config: path.join(openclawPath, 'openclaw.json'),
    cron: path.join(openclawPath, 'cron', 'jobs.json'),
    agents: path.join(openclawPath, 'agents'),
  };

  const config = readJSON(paths.config, {});
  const cronData = readJSON(paths.cron, { jobs: [] });
  const agentsList = config?.agents?.list || [];
  const agentDefaults = config?.agents?.defaults || {};

  // Build provider->models map from global config
  const providersMap = {};

  // From defaults model object
  const defaultModel = agentDefaults?.model;
  if (defaultModel && typeof defaultModel === 'object') {
    if (defaultModel.primary) {
      const [provId] = defaultModel.primary.split('/');
      if (!providersMap[provId]) providersMap[provId] = new Set();
      providersMap[provId].add(defaultModel.primary);
    }
    (defaultModel.fallbacks || []).forEach(m => {
      const [provId] = m.split('/');
      if (!providersMap[provId]) providersMap[provId] = new Set();
      providersMap[provId].add(m);
    });
  }

  // From agent models
  agentsList.forEach(agent => {
    const m = agent.model;
    if (m && typeof m === 'string') {
      const [provId] = m.split('/');
      if (!providersMap[provId]) providersMap[provId] = new Set();
      providersMap[provId].add(m);
    }
  });

  // Also scan agent models.json files
  if (fs.existsSync(paths.agents)) {
    const agentDirs = fs.readdirSync(paths.agents);
    agentDirs.forEach(agentDir => {
      const modelsFile = path.join(paths.agents, agentDir, 'agent', 'models.json');
      const mData = readJSON(modelsFile, null);
      if (mData?.providers) {
        Object.entries(mData.providers).forEach(([provId, provData]) => {
          if (!providersMap[provId]) providersMap[provId] = new Set();
          (provData.models || []).forEach(m => {
            if (m.id) providersMap[provId].add(`${provId}/${m.id}`);
          });
        });
      }
    });
  }

  // Build providers array
  const providers = Object.entries(providersMap).map(([id, models]) => ({
    id,
    name: formatProviderName(id),
    models: [...models].map(modelId => ({
      id: modelId,
      name: formatModelName(modelId),
      provider: id,
    })),
  }));

  // Build agents array
  const agents = agentsList.map(agent => {
    const complexity = analyzeAgentComplexity(agent);
    return {
      id: agent.id,
      name: agent.id,
      type: 'agent',
      model: agent.model || agentDefaults?.model?.primary || null,
      complexity,
      recommendedModel: null, // filled after provider models known
    };
  });

  // Build cron jobs array
  const allModels = providers.flatMap(p => p.models);
  const cronJobs = (cronData.jobs || []).map(job => {
    const complexity = analyzeCronComplexity(job);
    return {
      id: job.id,
      name: job.name || 'Unnamed Job',
      type: 'cron',
      agentId: job.agentId,
      schedule: job.schedule?.expr || 'N/A',
      model: job.payload?.model || null,
      complexity,
      enabled: job.enabled !== false,
      recommendedModel: recommendModel(complexity, allModels),
    };
  });

  // Fill recommended for agents
  agents.forEach(agent => {
    agent.recommendedModel = recommendModel(agent.complexity, allModels);
  });

  return { providers, agents, cronJobs };
}

function formatProviderName(id) {
  const names = {
    'anthropic': 'Anthropic',
    'openai-codex': 'OpenAI Codex',
    'openai': 'OpenAI',
    'google-antigravity': 'Google (Gemini)',
    'google-gemini-cli': 'Google Gemini CLI',
    'openrouter': 'OpenRouter',
  };
  return names[id] || id.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function formatModelName(fullId) {
  const parts = fullId.split('/');
  const name = parts[parts.length - 1];
  return name.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

// ---------- ROUTES ----------

// GET /api/config — app config (install path etc)
app.get('/api/config', (req, res) => {
  const cfg = readJSON(CONFIG_FILE, { openclawPath: OPENCLAW_PATH });
  res.json({ openclawPath: cfg.openclawPath || OPENCLAW_PATH });
});

// POST /api/config — update install path
app.post('/api/config', (req, res) => {
  const { openclawPath } = req.body;
  if (!openclawPath || typeof openclawPath !== 'string') {
    return res.status(400).json({ error: 'openclawPath required' });
  }
  if (!fs.existsSync(openclawPath)) {
    return res.status(400).json({ error: 'Path does not exist' });
  }
  OPENCLAW_PATH = openclawPath;
  writeJSON(CONFIG_FILE, { openclawPath });
  appendAuditLog({ action: 'config_update', openclawPath });
  res.json({ ok: true, openclawPath });
});

// GET /api/data — main data (providers, agents, crons)
app.get('/api/data', (req, res) => {
  try {
    const data = loadData(OPENCLAW_PATH);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/assign — assign model to agent or cron
// body: { targetType: 'agent'|'cron', targetId: string, model: string, dryRun?: boolean }
app.post('/api/assign', (req, res) => {
  const { targetType, targetId, model, dryRun = false } = req.body;

  if (!targetType || !targetId || !model) {
    return res.status(400).json({ error: 'targetType, targetId, and model are required' });
  }

  const paths = getInstallPaths();

  try {
    if (targetType === 'agent') {
      const configPath = paths.config;
      const config = readJSON(configPath, {});
      if (!config?.agents?.list) {
        return res.status(400).json({ error: 'No agents list found in openclaw.json' });
      }
      const agentIdx = config.agents.list.findIndex(a => a.id === targetId);
      if (agentIdx === -1) {
        return res.status(404).json({ error: `Agent ${targetId} not found` });
      }
      const previousModel = config.agents.list[agentIdx].model;

      if (dryRun) {
        return res.json({
          dryRun: true,
          preview: { agentId: targetId, previousModel, newModel: model },
        });
      }

      // Backup
      const backupPath = backupFile(configPath);
      // Apply
      config.agents.list[agentIdx].model = model;
      // Validate JSON before writing
      const validated = JSON.parse(JSON.stringify(config));
      writeJSON(configPath, validated);

      appendAuditLog({
        action: 'assign_agent',
        agentId: targetId,
        previousModel,
        newModel: model,
        backupPath,
      });

      return res.json({ ok: true, agentId: targetId, previousModel, newModel: model, backupPath });

    } else if (targetType === 'cron') {
      const cronPath = paths.cron;
      const cronData = readJSON(cronPath, { jobs: [] });
      const jobIdx = cronData.jobs.findIndex(j => j.id === targetId);
      if (jobIdx === -1) {
        return res.status(404).json({ error: `Cron job ${targetId} not found` });
      }
      const job = cronData.jobs[jobIdx];
      const previousModel = job.payload?.model || null;

      if (dryRun) {
        return res.json({
          dryRun: true,
          preview: { jobId: targetId, jobName: job.name, previousModel, newModel: model },
        });
      }

      // Backup
      const backupPath = backupFile(cronPath);
      // Apply
      if (!cronData.jobs[jobIdx].payload) cronData.jobs[jobIdx].payload = {};
      cronData.jobs[jobIdx].payload.model = model;
      const validated = JSON.parse(JSON.stringify(cronData));
      writeJSON(cronPath, validated);

      appendAuditLog({
        action: 'assign_cron',
        jobId: targetId,
        jobName: job.name,
        previousModel,
        newModel: model,
        backupPath,
      });

      return res.json({ ok: true, jobId: targetId, jobName: job.name, previousModel, newModel: model, backupPath });

    } else {
      return res.status(400).json({ error: 'targetType must be agent or cron' });
    }
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// POST /api/auto-route — apply auto-routing to all agents/crons
app.post('/api/auto-route', (req, res) => {
  const { dryRun = true } = req.body;

  try {
    const data = loadData(OPENCLAW_PATH);
    const changes = [];

    data.agents.forEach(agent => {
      if (agent.recommendedModel && agent.recommendedModel !== agent.model) {
        changes.push({ type: 'agent', id: agent.id, currentModel: agent.model, recommendedModel: agent.recommendedModel, complexity: agent.complexity });
      }
    });

    data.cronJobs.forEach(job => {
      if (job.recommendedModel && job.recommendedModel !== job.model) {
        changes.push({ type: 'cron', id: job.id, name: job.name, currentModel: job.model, recommendedModel: job.recommendedModel, complexity: job.complexity });
      }
    });

    if (dryRun) {
      return res.json({ dryRun: true, changes });
    }

    // Apply all changes
    const paths = getInstallPaths();
    const config = readJSON(paths.config, {});
    const cronData = readJSON(paths.cron, { jobs: [] });
    const configBackup = backupFile(paths.config);
    const cronBackup = backupFile(paths.cron);

    const applied = [];
    changes.forEach(change => {
      if (change.type === 'agent') {
        const idx = config.agents.list.findIndex(a => a.id === change.id);
        if (idx !== -1) {
          config.agents.list[idx].model = change.recommendedModel;
          applied.push(change);
        }
      } else if (change.type === 'cron') {
        const idx = cronData.jobs.findIndex(j => j.id === change.id);
        if (idx !== -1) {
          if (!cronData.jobs[idx].payload) cronData.jobs[idx].payload = {};
          cronData.jobs[idx].payload.model = change.recommendedModel;
          applied.push(change);
        }
      }
    });

    writeJSON(paths.config, JSON.parse(JSON.stringify(config)));
    writeJSON(paths.cron, JSON.parse(JSON.stringify(cronData)));

    appendAuditLog({
      action: 'auto_route',
      appliedCount: applied.length,
      changes: applied,
      backups: { config: configBackup, cron: cronBackup },
    });

    return res.json({ ok: true, applied, configBackup, cronBackup });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// GET /api/audit — audit log
app.get('/api/audit', (req, res) => {
  const log = readJSON(AUDIT_LOG_FILE, []);
  res.json(log);
});

// GET /api/health
app.get('/api/health', (req, res) => {
  const paths = getInstallPaths();
  res.json({
    ok: true,
    openclawPath: OPENCLAW_PATH,
    configExists: fs.existsSync(paths.config),
    cronExists: fs.existsSync(paths.cron),
    agentsExists: fs.existsSync(paths.agents),
  });
});

const PORT = process.env.PORT || 3847;
app.listen(PORT, () => {
  console.log(`LLM Mapper backend running on http://localhost:${PORT}`);
  console.log(`OpenClaw path: ${OPENCLAW_PATH}`);
});
