import { create } from 'zustand';
import type { Collection, Environment, HistoryEntry, Tab, ViewType, ThemeMode, RequestItem, KeyValue, ResponseData } from '../types';
import { genId } from '../utils';

const uid = genId;
const kv = (key: string, value: string, enabled = true): KeyValue => ({ id: uid(), key, value, enabled, description: '' });

const mkRequest = (name: string, method: RequestItem['method'], url: string, collectionId: string, extra?: Partial<RequestItem>): RequestItem => ({
  id: uid(),
  name,
  method,
  url,
  headers: [kv('Content-Type', 'application/json'), kv('Accept', 'application/json')],
  params: [],
  body: { type: method === 'GET' ? 'none' : 'json', content: method === 'GET' ? '' : '{\n  \n}', rawLanguage: 'json' },
  auth: { type: 'none', bearerToken: '', basicUsername: '', basicPassword: '', apikeyKey: '', apikeyValue: '', apikeyAddTo: 'header' },
  tests: '',
  preRequest: '',
  collectionId,
  saved: true,
  ...extra,
});

const c1id = uid();
const c2id = uid();
const c3id = uid();

const initialCollections: Collection[] = [
  {
    id: c1id,
    name: 'User Management API',
    description: 'Endpoints for managing users in the system',
    color: '#7c3aed',
    collapsed: false,
    folders: [],
    requests: [
      mkRequest('List All Users', 'GET', 'https://api.example.com/v1/users', c1id, {
        params: [kv('page', '1'), kv('limit', '20'), kv('sort', 'created_at')],
      }),
      mkRequest('Get User by ID', 'GET', 'https://api.example.com/v1/users/{{userId}}', c1id, {
        params: [kv('include', 'profile,settings')],
      }),
      mkRequest('Create User', 'POST', 'https://api.example.com/v1/users', c1id, {
        body: { type: 'json', content: '{\n  "email": "user@example.com",\n  "name": "John Doe",\n  "role": "user",\n  "password": "securePassword123"\n}', rawLanguage: 'json' },
      }),
      mkRequest('Update User', 'PUT', 'https://api.example.com/v1/users/{{userId}}', c1id, {
        body: { type: 'json', content: '{\n  "name": "Jane Doe",\n  "role": "admin"\n}', rawLanguage: 'json' },
      }),
      mkRequest('Delete User', 'DELETE', 'https://api.example.com/v1/users/{{userId}}', c1id),
      mkRequest('Partial Update', 'PATCH', 'https://api.example.com/v1/users/{{userId}}', c1id, {
        body: { type: 'json', content: '{\n  "role": "moderator"\n}', rawLanguage: 'json' },
      }),
    ],
  },
  {
    id: c2id,
    name: 'Authentication Service',
    description: 'OAuth2 and JWT authentication endpoints',
    color: '#2563eb',
    collapsed: false,
    folders: [],
    requests: [
      mkRequest('Login', 'POST', 'https://api.example.com/auth/login', c2id, {
        body: { type: 'json', content: '{\n  "email": "user@example.com",\n  "password": "password123"\n}', rawLanguage: 'json' },
        auth: { type: 'none', bearerToken: '', basicUsername: '', basicPassword: '', apikeyKey: '', apikeyValue: '', apikeyAddTo: 'header' },
      }),
      mkRequest('Refresh Token', 'POST', 'https://api.example.com/auth/refresh', c2id, {
        body: { type: 'json', content: '{\n  "refresh_token": "{{refreshToken}}"\n}', rawLanguage: 'json' },
      }),
      mkRequest('Logout', 'POST', 'https://api.example.com/auth/logout', c2id, {
        auth: { type: 'bearer', bearerToken: '{{token}}', basicUsername: '', basicPassword: '', apikeyKey: '', apikeyValue: '', apikeyAddTo: 'header' },
        body: { type: 'none', content: '', rawLanguage: 'json' },
      }),
      mkRequest('Verify Token', 'GET', 'https://api.example.com/auth/verify', c2id, {
        auth: { type: 'bearer', bearerToken: '{{token}}', basicUsername: '', basicPassword: '', apikeyKey: '', apikeyValue: '', apikeyAddTo: 'header' },
      }),
    ],
  },
  {
    id: c3id,
    name: 'Products API',
    description: 'E-commerce product management',
    color: '#059669',
    collapsed: true,
    folders: [],
    requests: [
      mkRequest('List Products', 'GET', 'https://api.example.com/v1/products', c3id, {
        params: [kv('category', 'electronics'), kv('min_price', '10'), kv('max_price', '1000')],
      }),
      mkRequest('Create Product', 'POST', 'https://api.example.com/v1/products', c3id, {
        body: { type: 'json', content: '{\n  "name": "Wireless Headphones",\n  "price": 79.99,\n  "category": "electronics",\n  "stock": 150\n}', rawLanguage: 'json' },
      }),
      mkRequest('WebSocket Feed', 'WS', 'wss://api.example.com/ws/products', c3id),
      mkRequest('GraphQL Query', 'GQL', 'https://api.example.com/graphql', c3id, {
        body: { type: 'json', content: '{\n  "query": "query { products { id name price } }"\n}', rawLanguage: 'json' },
      }),
    ],
  },
];

const initialEnvironments: Environment[] = [
  {
    id: uid(),
    name: 'Development',
    active: true,
    variables: [
      kv('baseUrl', 'https://dev-api.example.com'),
      kv('token', 'dev-token-abc123'),
      kv('userId', 'usr_dev_001'),
      kv('refreshToken', 'dev-refresh-xyz789'),
    ],
  },
  {
    id: uid(),
    name: 'Staging',
    active: false,
    variables: [
      kv('baseUrl', 'https://staging-api.example.com'),
      kv('token', 'staging-token-def456'),
      kv('userId', 'usr_stg_002'),
      kv('refreshToken', 'staging-refresh-uvw123'),
    ],
  },
  {
    id: uid(),
    name: 'Production',
    active: false,
    variables: [
      kv('baseUrl', 'https://api.example.com'),
      kv('token', ''),
      kv('userId', ''),
      kv('refreshToken', ''),
    ],
  },
];

const mkHistoryEntry = (method: RequestItem['method'], url: string, status: number, statusText: string, time: number, body: string): HistoryEntry => ({
  id: uid(),
  method,
  url,
  response: {
    status,
    statusText,
    time,
    size: new TextEncoder().encode(body).length,
    headers: { 'content-type': 'application/json', 'x-request-id': uid(), 'x-response-time': `${time}ms` },
    body,
    contentType: 'application/json',
  },
  timestamp: Date.now() - Math.floor(Math.random() * 86400000),
});

const initialHistory: HistoryEntry[] = [
  mkHistoryEntry('GET', 'https://api.example.com/v1/users?page=1&limit=20', 200, 'OK', 142, '{\n  "data": [\n    {\n      "id": "usr_001",\n      "email": "john@example.com",\n      "name": "John Doe",\n      "role": "admin",\n      "created_at": "2024-01-15T10:30:00Z"\n    },\n    {\n      "id": "usr_002",\n      "email": "jane@example.com",\n      "name": "Jane Smith",\n      "role": "user",\n      "created_at": "2024-02-20T14:45:00Z"\n    }\n  ],\n  "meta": {\n    "page": 1,\n    "limit": 20,\n    "total": 156,\n    "pages": 8\n  }\n}'),
  mkHistoryEntry('POST', 'https://api.example.com/v1/users', 201, 'Created', 234, '{\n  "data": {\n    "id": "usr_003",\n    "email": "newuser@example.com",\n    "name": "New User",\n    "role": "user",\n    "created_at": "2024-03-10T08:00:00Z"\n  }\n}'),
  mkHistoryEntry('GET', 'https://api.example.com/v1/users/usr_001', 200, 'OK', 89, '{\n  "data": {\n    "id": "usr_001",\n    "email": "john@example.com",\n    "name": "John Doe",\n    "role": "admin",\n    "profile": {\n      "avatar": "https://cdn.example.com/avatars/usr_001.jpg",\n      "bio": "System administrator"\n    },\n    "created_at": "2024-01-15T10:30:00Z"\n  }\n}'),
  mkHistoryEntry('DELETE', 'https://api.example.com/v1/users/usr_005', 204, 'No Content', 67, ''),
  mkHistoryEntry('GET', 'https://api.example.com/v1/products?category=electronics', 200, 'OK', 312, '{\n  "data": [\n    {\n      "id": "prod_001",\n      "name": "Wireless Headphones",\n      "price": 79.99,\n      "category": "electronics",\n      "stock": 150\n    }\n  ],\n  "meta": {\n    "total": 42,\n    "page": 1\n  }\n}'),
  mkHistoryEntry('POST', 'https://api.example.com/auth/login', 200, 'OK', 198, '{\n  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",\n  "refresh_token": "rf_abc123def456",\n  "expires_in": 3600,\n  "token_type": "Bearer"\n}'),
  mkHistoryEntry('GET', 'https://api.example.com/v1/users', 401, 'Unauthorized', 45, '{\n  "error": {\n    "code": "UNAUTHORIZED",\n    "message": "Invalid or expired authentication token"\n  }\n}'),
  mkHistoryEntry('PUT', 'https://api.example.com/v1/users/usr_002', 200, 'OK', 156, '{\n  "data": {\n    "id": "usr_002",\n    "email": "jane@example.com",\n    "name": "Jane Smith-Updated",\n    "role": "moderator",\n    "updated_at": "2024-03-10T09:15:00Z"\n  }\n}'),
];

interface AppState {
  theme: ThemeMode;
  activeView: ViewType;
  collections: Collection[];
  openTabs: Tab[];
  activeTabId: string | null;
  environments: Environment[];
  activeEnvironmentId: string | null;
  history: HistoryEntry[];
  currentResponse: ResponseData | null;
  isLoading: boolean;
  sidebarCollapsed: boolean;
  requestTab: import('../types').RequestTab;
  responseTab: import('../types').ResponseTab;
  searchQuery: string;
  showSearch: boolean;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveView: (view: ViewType) => void;
  setCollections: (collections: Collection[]) => void;
  addCollection: (name: string, description?: string) => void;
  updateCollection: (id: string, updates: Partial<Collection>) => void;
  deleteCollection: (id: string) => void;
  toggleCollectionCollapse: (id: string) => void;
  addRequest: (collectionId: string, request?: Partial<RequestItem>) => void;
  updateRequest: (collectionId: string, requestId: string, updates: Partial<RequestItem>) => void;
  deleteRequest: (collectionId: string, requestId: string) => void;
  duplicateRequest: (collectionId: string, requestId: string) => void;
  openTab: (requestId: string, name: string, method: RequestItem['method']) => void;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  closeOtherTabs: (tabId: string) => void;
  closeAllTabs: () => void;
  markTabUnsaved: (tabId: string) => void;
  markTabSaved: (tabId: string) => void;
  setEnvironments: (envs: Environment[]) => void;
  addEnvironment: (name: string) => void;
  updateEnvironment: (id: string, updates: Partial<Environment>) => void;
  deleteEnvironment: (id: string) => void;
  setActiveEnvironment: (id: string) => void;
  addHistoryEntry: (entry: HistoryEntry) => void;
  clearHistory: () => void;
  setCurrentResponse: (response: ResponseData | null) => void;
  setIsLoading: (loading: boolean) => void;
  toggleSidebar: () => void;
  setRequestTab: (tab: import('../types').RequestTab) => void;
  setResponseTab: (tab: import('../types').ResponseTab) => void;
  setSearchQuery: (query: string) => void;
  setShowSearch: (show: boolean) => void;
  getActiveRequest: () => RequestItem | null;
  getActiveEnvironmentVariables: () => Record<string, string>;
}

export const useStore = create<AppState>((set, get) => ({
  theme: 'dark',
  activeView: 'collections',
  collections: initialCollections,
  openTabs: [],
  activeTabId: null,
  environments: initialEnvironments,
  activeEnvironmentId: initialEnvironments[0]?.id || null,
  history: initialHistory,
  currentResponse: null,
  isLoading: false,
  sidebarCollapsed: false,
  requestTab: 'params',
  responseTab: 'body',
  searchQuery: '',
  showSearch: false,

  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
  setActiveView: (view) => set({ activeView: view }),

  setCollections: (collections) => set({ collections }),

  addCollection: (name, description = '') => set(s => ({
    collections: [...s.collections, {
      id: uid(),
      name,
      description,
      color: ['#7c3aed', '#2563eb', '#059669', '#dc2626', '#d97706', '#0891b2'][Math.floor(Math.random() * 6)],
      requests: [],
      folders: [],
      collapsed: false,
    }],
  })),

  updateCollection: (id, updates) => set(s => ({
    collections: s.collections.map(c => c.id === id ? { ...c, ...updates } : c),
  })),

  deleteCollection: (id) => set(s => ({
    collections: s.collections.filter(c => c.id !== id),
    openTabs: s.openTabs.filter(t => {
      const req = s.collections.flatMap(c => c.requests).find(r => r.id === t.requestId);
      return req?.collectionId !== id;
    }),
  })),

  toggleCollectionCollapse: (id) => set(s => ({
    collections: s.collections.map(c => c.id === id ? { ...c, collapsed: !c.collapsed } : c),
  })),

  addRequest: (collectionId, request?) => {
    const id = uid();
    const method = request?.method || 'GET';
    const newRequest: RequestItem = mkRequest(request?.name || 'New Request', method, request?.url || 'https://', collectionId, {
      id,
      saved: false,
      ...request,
    });
    set(s => ({
      collections: s.collections.map(c => c.id === collectionId ? { ...c, requests: [...c.requests, newRequest] } : c),
    }));
    get().openTab(id, newRequest.name, newRequest.method);
  },

  updateRequest: (collectionId, requestId, updates) => set(s => ({
    collections: s.collections.map(c => c.id === collectionId ? {
      ...c,
      requests: c.requests.map(r => r.id === requestId ? { ...r, ...updates } : r),
    } : c),
    openTabs: s.openTabs.map(t => t.requestId === requestId ? {
      ...t,
      name: updates.name || t.name,
      method: updates.method || t.method,
      unsaved: true,
    } : t),
  })),

  deleteRequest: (collectionId, requestId) => set(s => ({
    collections: s.collections.map(c => c.id === collectionId ? {
      ...c,
      requests: c.requests.filter(r => r.id !== requestId),
    } : c),
    openTabs: s.openTabs.filter(t => t.requestId !== requestId),
    activeTabId: s.activeTabId && s.openTabs.find(t => t.id === s.activeTabId)?.requestId === requestId
      ? (s.openTabs.filter(t => t.requestId !== requestId)[0]?.id || null)
      : s.activeTabId,
  })),

  duplicateRequest: (collectionId, requestId) => {
    const state = get();
    const collection = state.collections.find(c => c.id === collectionId);
    const request = collection?.requests.find(r => r.id === requestId);
    if (!request || !collection) return;
    const newId = uid();
    const dup: RequestItem = { ...request, id: newId, name: `${request.name} (Copy)`, saved: false };
    set(s => ({
      collections: s.collections.map(c => c.id === collectionId ? {
        ...c,
        requests: [...c.requests, dup],
      } : c),
    }));
    get().openTab(newId, dup.name, dup.method);
  },

  openTab: (requestId, name, method) => set(s => {
    const existing = s.openTabs.find(t => t.requestId === requestId);
    if (existing) return { activeTabId: existing.id };
    const tab: Tab = { id: uid(), requestId, name, method, unsaved: false };
    return { openTabs: [...s.openTabs, tab], activeTabId: tab.id };
  }),

  closeTab: (tabId) => set(s => {
    const idx = s.openTabs.findIndex(t => t.id === tabId);
    const newTabs = s.openTabs.filter(t => t.id !== tabId);
    let newActive = s.activeTabId;
    if (s.activeTabId === tabId) {
      if (newTabs.length === 0) {
        newActive = null;
      } else if (idx >= newTabs.length) {
        newActive = newTabs[newTabs.length - 1].id;
      } else {
        newActive = newTabs[Math.min(idx, newTabs.length - 1)].id;
      }
    }
    return { openTabs: newTabs, activeTabId: newActive };
  }),

  setActiveTab: (tabId) => set({ activeTabId: tabId }),

  closeOtherTabs: (tabId) => set(s => ({
    openTabs: s.openTabs.filter(t => t.id === tabId),
    activeTabId: tabId,
  })),

  closeAllTabs: () => set({ openTabs: [], activeTabId: null }),

  markTabUnsaved: (tabId) => set(s => ({
    openTabs: s.openTabs.map(t => t.id === tabId ? { ...t, unsaved: true } : t),
  })),

  markTabSaved: (tabId) => set(s => ({
    openTabs: s.openTabs.map(t => t.id === tabId ? { ...t, unsaved: false } : t),
  })),

  setEnvironments: (envs) => set({ environments: envs }),

  addEnvironment: (name) => set(s => ({
    environments: [...s.environments, {
      id: uid(),
      name,
      variables: [],
      active: false,
    }],
  })),

  updateEnvironment: (id, updates) => set(s => ({
    environments: s.environments.map(e => e.id === id ? { ...e, ...updates } : e),
  })),

  deleteEnvironment: (id) => set(s => ({
    environments: s.environments.filter(e => e.id !== id),
    activeEnvironmentId: s.activeEnvironmentId === id ? (s.environments.find(e => e.id !== id)?.id || null) : s.activeEnvironmentId,
  })),

  setActiveEnvironment: (id) => set(s => ({
    environments: s.environments.map(e => ({ ...e, active: e.id === id })),
    activeEnvironmentId: id,
  })),

  addHistoryEntry: (entry) => set(s => ({
    history: [entry, ...s.history].slice(0, 100),
  })),

  clearHistory: () => set({ history: [] }),

  setCurrentResponse: (response) => set({ currentResponse: response }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  setRequestTab: (tab) => set({ requestTab: tab }),
  setResponseTab: (tab) => set({ responseTab: tab }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setShowSearch: (show) => set({ showSearch: show }),

  getActiveRequest: () => {
    const state = get();
    const activeTab = state.openTabs.find(t => t.id === state.activeTabId);
    if (!activeTab) return null;
    for (const collection of state.collections) {
      const req = collection.requests.find(r => r.id === activeTab.requestId);
      if (req) return req;
    }
    return null;
  },

  getActiveEnvironmentVariables: () => {
    const state = get();
    const env = state.environments.find(e => e.id === state.activeEnvironmentId);
    if (!env) return {};
    const vars: Record<string, string> = {};
    env.variables.forEach(v => {
      if (v.enabled && v.key) vars[v.key] = v.value;
    });
    return vars;
  },
}));
