import axios from 'axios';
import type { AppData, AuditEntry, AssignResult } from '../types';

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3847');

export const api = {
  getData: () => axios.get<AppData>(`${BASE}/api/data`).then(r => r.data),

  getConfig: () => axios.get<{ openclawPath: string }>(`${BASE}/api/config`).then(r => r.data),

  setConfig: (openclawPath: string) =>
    axios.post(`${BASE}/api/config`, { openclawPath }).then(r => r.data),

  getHealth: () => axios.get(`${BASE}/api/health`).then(r => r.data),

  assign: (params: {
    targetType: 'agent' | 'cron';
    targetId: string;
    model: string;
    dryRun?: boolean;
  }) => axios.post<AssignResult>(`${BASE}/api/assign`, params).then(r => r.data),

  autoRoute: (dryRun = true) =>
    axios.post(`${BASE}/api/auto-route`, { dryRun }).then(r => r.data),

  getAudit: () => axios.get<AuditEntry[]>(`${BASE}/api/audit`).then(r => r.data),
};
