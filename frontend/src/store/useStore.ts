import { create } from 'zustand';
import type { AppData, AuditEntry, PanelTab } from '../types';
import { api } from '../utils/api';

interface StoreState {
  data: AppData | null;
  audit: AuditEntry[];
  loading: boolean;
  error: string | null;
  openclawPath: string;
  activeTab: PanelTab;
  selectedNodeId: string | null;
  notification: { type: 'success' | 'error' | 'info'; message: string } | null;
  showAutoRoutePreview: boolean;
  autoRouteChanges: unknown[];
  showSettings: boolean;

  // Actions
  loadData: () => Promise<void>;
  loadAudit: () => Promise<void>;
  setOpenclawPath: (p: string) => Promise<void>;
  setActiveTab: (t: PanelTab) => void;
  setSelectedNode: (id: string | null) => void;
  assignModel: (targetType: 'agent' | 'cron', targetId: string, model: string, dryRun?: boolean) => Promise<void>;
  triggerAutoRoute: (dryRun: boolean) => Promise<void>;
  setNotification: (n: StoreState['notification']) => void;
  clearNotification: () => void;
  setShowSettings: (v: boolean) => void;
  setShowAutoRoutePreview: (v: boolean) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  data: null,
  audit: [],
  loading: false,
  error: null,
  openclawPath: '',
  activeTab: 'graph',
  selectedNodeId: null,
  notification: null,
  showAutoRoutePreview: false,
  autoRouteChanges: [],
  showSettings: false,

  loadData: async () => {
    set({ loading: true, error: null });
    try {
      const [data, cfg] = await Promise.all([api.getData(), api.getConfig()]);
      set({ data, openclawPath: cfg.openclawPath, loading: false });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      set({ error: `Failed to load data: ${msg}`, loading: false });
    }
  },

  loadAudit: async () => {
    try {
      const audit = await api.getAudit();
      set({ audit });
    } catch {
      // non-critical
    }
  },

  setOpenclawPath: async (openclawPath: string) => {
    try {
      await api.setConfig(openclawPath);
      set({ openclawPath });
      await get().loadData();
      get().setNotification({ type: 'success', message: 'Install path updated!' });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      get().setNotification({ type: 'error', message: `Failed to update path: ${msg}` });
    }
  },

  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedNode: (selectedNodeId) => set({ selectedNodeId }),
  setShowSettings: (showSettings) => set({ showSettings }),
  setShowAutoRoutePreview: (showAutoRoutePreview) => set({ showAutoRoutePreview }),

  assignModel: async (targetType, targetId, model, dryRun = false) => {
    try {
      await api.assign({ targetType, targetId, model, dryRun });
      if (dryRun) {
        get().setNotification({ type: 'info', message: `Dry-run: Would assign ${model} to ${targetId}` });
      } else {
        get().setNotification({ type: 'success', message: `✅ Assigned ${model} to ${targetId}` });
        await get().loadData();
        await get().loadAudit();
      }
      return;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      get().setNotification({ type: 'error', message: `Failed: ${msg}` });
      throw e;
    }
  },

  triggerAutoRoute: async (dryRun) => {
    try {
      const result = await api.autoRoute(dryRun) as { changes?: unknown[]; applied?: unknown[] };
      if (dryRun) {
        set({ autoRouteChanges: result.changes || [], showAutoRoutePreview: true });
      } else {
        const count = (result.applied as unknown[] | undefined)?.length || 0;
        get().setNotification({ type: 'success', message: `✅ Auto-routed ${count} assignments` });
        await get().loadData();
        await get().loadAudit();
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      get().setNotification({ type: 'error', message: `Auto-route failed: ${msg}` });
    }
  },

  setNotification: (notification) => {
    set({ notification });
    if (notification) {
      setTimeout(() => get().clearNotification(), 4000);
    }
  },

  clearNotification: () => set({ notification: null }),
}));
