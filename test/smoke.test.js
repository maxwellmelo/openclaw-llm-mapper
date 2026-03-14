/**
 * Smoke test for LLM Mapper backend
 * Starts the server, runs assertions, then stops it.
 */

const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

const PORT = 3848; // Use a different port to avoid conflicts
const BASE = `http://localhost:${PORT}`;

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

function post(url, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const options = new URL(url);
    const req = http.request({
      hostname: options.hostname,
      port: options.port,
      path: options.pathname,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': data.length },
    }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(d) });
        } catch (e) {
          resolve({ status: res.statusCode, body: d });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✗ FAIL: ${message}`);
    process.exitCode = 1;
  } else {
    console.log(`  ✓ PASS: ${message}`);
  }
}

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function runTests() {
  const server = spawn('node', [path.join(__dirname, '../backend/server.js')], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await sleep(1500);

  console.log('\n=== LLM Mapper Smoke Tests ===\n');

  try {
    // Test: health
    console.log('[1] GET /api/health');
    const health = await get(`${BASE}/api/health`);
    assert(health.status === 200, 'Health returns 200');
    assert(health.body.ok === true, 'Health ok=true');
    assert(typeof health.body.openclawPath === 'string', 'Health has openclawPath');

    // Test: config
    console.log('\n[2] GET /api/config');
    const config = await get(`${BASE}/api/config`);
    assert(config.status === 200, 'Config returns 200');
    assert(typeof config.body.openclawPath === 'string', 'Config has openclawPath');

    // Test: data
    console.log('\n[3] GET /api/data');
    const data = await get(`${BASE}/api/data`);
    assert(data.status === 200, 'Data returns 200');
    assert(Array.isArray(data.body.providers), 'Data has providers array');
    assert(Array.isArray(data.body.agents), 'Data has agents array');
    assert(Array.isArray(data.body.cronJobs), 'Data has cronJobs array');
    assert(data.body.providers.length > 0, `Found ${data.body.providers.length} providers`);
    assert(data.body.agents.length > 0, `Found ${data.body.agents.length} agents`);
    assert(data.body.cronJobs.length > 0, `Found ${data.body.cronJobs.length} cron jobs`);

    // Test: data structure
    console.log('\n[4] Data structure validation');
    const firstAgent = data.body.agents[0];
    assert(typeof firstAgent.id === 'string', 'Agent has id');
    assert(typeof firstAgent.complexity === 'string', 'Agent has complexity');
    assert(['heavy', 'medium', 'light'].includes(firstAgent.complexity), 'Agent complexity is valid');

    const firstCron = data.body.cronJobs[0];
    assert(typeof firstCron.id === 'string', 'Cron has id');
    assert(typeof firstCron.name === 'string', 'Cron has name');
    assert(typeof firstCron.schedule === 'string', 'Cron has schedule');

    // Test: dry-run assign (non-destructive)
    console.log('\n[5] POST /api/assign (dry-run)');
    const agent = data.body.agents[0];
    const model = data.body.providers[0]?.models[0]?.id;
    if (agent && model) {
      const assign = await post(`${BASE}/api/assign`, {
        targetType: 'agent',
        targetId: agent.id,
        model,
        dryRun: true,
      });
      assert(assign.status === 200, 'Dry-run assign returns 200');
      assert(assign.body.dryRun === true, 'Dry-run flag in response');
      assert(assign.body.preview?.newModel === model, 'Dry-run preview has correct model');
    }

    // Test: auto-route dry-run
    console.log('\n[6] POST /api/auto-route (dry-run)');
    const autoRoute = await post(`${BASE}/api/auto-route`, { dryRun: true });
    assert(autoRoute.status === 200, 'Auto-route dry-run returns 200');
    assert(Array.isArray(autoRoute.body.changes), 'Auto-route has changes array');
    assert(autoRoute.body.dryRun === true, 'Auto-route dry-run flag');

    // Test: audit log
    console.log('\n[7] GET /api/audit');
    const audit = await get(`${BASE}/api/audit`);
    assert(audit.status === 200, 'Audit returns 200');
    assert(Array.isArray(audit.body), 'Audit is array');

    // Test: bad input validation
    console.log('\n[8] Validation tests');
    const badAssign = await post(`${BASE}/api/assign`, { targetType: 'agent' });
    assert(badAssign.status === 400, 'Missing model returns 400');

    const badConfig = await post(`${BASE}/api/config`, { openclawPath: '/nonexistent/path/xyz' });
    assert(badConfig.status === 400, 'Bad path returns 400');

    console.log('\n=== All tests complete ===\n');

  } catch (e) {
    console.error('Test error:', e.message);
    process.exitCode = 1;
  } finally {
    server.kill();
    process.exit(process.exitCode || 0);
  }
}

runTests();
