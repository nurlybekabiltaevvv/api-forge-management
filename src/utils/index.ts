export const genId = (): string => Math.random().toString(36).substring(2, 11) + Date.now().toString(36);

export const methodColor = (method: string): string => {
  const colors: Record<string, string> = {
    GET: 'text-emerald-400',
    POST: 'text-blue-400',
    PUT: 'text-amber-400',
    DELETE: 'text-red-400',
    PATCH: 'text-purple-400',
    HEAD: 'text-gray-400',
    OPTIONS: 'text-gray-400',
    WS: 'text-fuchsia-400',
    GQL: 'text-pink-400',
  };
  return colors[method] || 'text-gray-400';
};

export const methodBgColor = (method: string): string => {
  const colors: Record<string, string> = {
    GET: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    POST: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    PUT: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    DELETE: 'bg-red-500/10 border-red-500/30 text-red-400',
    PATCH: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
    HEAD: 'bg-gray-500/10 border-gray-500/30 text-gray-400',
    OPTIONS: 'bg-gray-500/10 border-gray-500/30 text-gray-400',
    WS: 'bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-400',
    GQL: 'bg-pink-500/10 border-pink-500/30 text-pink-400',
  };
  return colors[method] || 'bg-gray-500/10 border-gray-500/30 text-gray-400';
};

export const statusColor = (status: number): string => {
  if (status >= 200 && status < 300) return 'text-emerald-400';
  if (status >= 300 && status < 400) return 'text-blue-400';
  if (status >= 400 && status < 500) return 'text-amber-400';
  if (status >= 500) return 'text-red-400';
  return 'text-gray-400';
};

export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export const formatTime = (ms: number): string => {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

export const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatJson = (str: string): string => {
  try {
    return JSON.stringify(JSON.parse(str), null, 2);
  } catch {
    return str;
  }
};

export const substituteVariables = (str: string, variables: Record<string, string>): string => {
  return str.replace(/\{\{(\w+)\}\}/g, (_, key) => variables[key] || `{{${key}}}`);
};

export const buildUrlWithParams = (url: string, params: { key: string; value: string; enabled: boolean }[]): string => {
  try {
    const parsed = new URL(url);
    params.forEach(p => {
      if (p.enabled && p.key) {
        parsed.searchParams.set(p.key, p.value);
      }
    });
    return parsed.toString();
  } catch {
    const enabledParams = params.filter(p => p.enabled && p.key);
    if (enabledParams.length === 0) return url;
    const queryString = enabledParams.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&');
    return `${url}${url.includes('?') ? '&' : '?'}${queryString}`;
  }
};

export const defaultHeaders = [
  { id: genId(), key: 'Content-Type', value: 'application/json', enabled: true, description: '' },
  { id: genId(), key: 'Accept', value: 'application/json', enabled: true, description: '' },
];
