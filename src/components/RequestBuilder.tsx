import { useState } from 'react';
import { Send, ChevronDown, Lock, Code, FileJson, FileText, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../store';
import { genId, methodBgColor, substituteVariables, buildUrlWithParams } from '../utils';
import type { HttpMethod, RequestTab, BodyType, AuthType, AuthConfig, KeyValue, RequestItem } from '../types';

const methods: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS', 'WS', 'GQL'];
const requestTabs: { key: RequestTab; label: string }[] = [
  { key: 'params', label: 'Params' },
  { key: 'headers', label: 'Headers' },
  { key: 'body', label: 'Body' },
  { key: 'auth', label: 'Auth' },
  { key: 'tests', label: 'Tests' },
  { key: 'pre-request', label: 'Pre-req' },
];

const bodyTypes: { key: BodyType; label: string }[] = [
  { key: 'none', label: 'None' },
  { key: 'json', label: 'JSON' },
  { key: 'xml', label: 'XML' },
  { key: 'form', label: 'Form URL Encoded' },
  { key: 'formData', label: 'Multipart Form' },
  { key: 'raw', label: 'Raw' },
  { key: 'binary', label: 'Binary' },
];

const authTypes: { key: AuthType; label: string }[] = [
  { key: 'none', label: 'No Auth' },
  { key: 'bearer', label: 'Bearer Token' },
  { key: 'basic', label: 'Basic Auth' },
  { key: 'apikey', label: 'API Key' },
  { key: 'oauth2', label: 'OAuth 2.0' },
];

const defaultAuth: AuthConfig = {
  type: 'none',
  bearerToken: '',
  basicUsername: '',
  basicPassword: '',
  apikeyKey: '',
  apikeyValue: '',
  apikeyAddTo: 'header',
};

export default function RequestBuilder() {
  const {
    theme, requestTab, setRequestTab, getActiveRequest, getActiveEnvironmentVariables,
    updateRequest, setCurrentResponse, addHistoryEntry, setIsLoading, isLoading,
    markTabUnsaved, activeTabId,
  } = useStore();

  const isDark = theme === 'dark';
  const request = getActiveRequest();
  const [showMethodDropdown, setShowMethodDropdown] = useState(false);

  if (!request) {
    return (
      <div className={`flex-1 flex items-center justify-center ${isDark ? 'bg-[#0d1017]' : 'bg-white'}`}>
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center mx-auto mb-6 border border-violet-500/10">
            <Send className="w-9 h-9 text-violet-400" />
          </div>
          <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            API Forge
          </h3>
          <p className={`text-sm mb-6 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            Select a request from the sidebar or create a new one to start testing your APIs
          </p>
          <div className="grid grid-cols-2 gap-3 text-left">
            {[
              { shortcut: '⌘K', desc: 'Search requests' },
              { shortcut: '⌘N', desc: 'New request' },
              { shortcut: '⌘Enter', desc: 'Send request' },
              { shortcut: '⌘S', desc: 'Save request' },
            ].map(item => (
              <div key={item.shortcut} className={`flex items-center gap-2 px-3 py-2 rounded-lg ${isDark ? 'bg-[#13161e]' : 'bg-gray-50'}`}>
                <kbd className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium ${isDark ? 'bg-[#1e2233] text-gray-300 border border-[#2a2e3e]' : 'bg-white text-gray-600 border border-gray-200'}`}>
                  {item.shortcut}
                </kbd>
                <span className={`text-[11px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{item.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const envVars = getActiveEnvironmentVariables();

  const handleSend = async () => {
    if (request.method === 'WS' || request.method === 'GQL') {
      const mockResponse = {
        status: 200,
        statusText: 'OK',
        time: Math.floor(Math.random() * 200) + 50,
        size: 256,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: `${request.method} connection established`, data: [] }, null, 2),
        contentType: 'application/json',
      };
      setCurrentResponse(mockResponse);
      addHistoryEntry({
        id: genId(),
        method: request.method,
        url: substituteVariables(request.url, envVars),
        response: mockResponse,
        timestamp: Date.now(),
      });
      toast.success(`${request.method} connection simulated`, { icon: '🔌' });
      return;
    }

    setIsLoading(true);
    const startTime = Date.now();

    try {
      const url = buildUrlWithParams(substituteVariables(request.url, envVars), request.params);
      const headers: Record<string, string> = {};
      request.headers.filter(h => h.enabled && h.key).forEach(h => {
        headers[substituteVariables(h.key, envVars)] = substituteVariables(h.value, envVars);
      });

      if (request.auth.type === 'bearer' && request.auth.bearerToken) {
        headers['Authorization'] = `Bearer ${substituteVariables(request.auth.bearerToken, envVars)}`;
      } else if (request.auth.type === 'basic' && request.auth.basicUsername) {
        const encoded = btoa(`${request.auth.basicUsername}:${request.auth.basicPassword}`);
        headers['Authorization'] = `Basic ${encoded}`;
      } else if (request.auth.type === 'apikey' && request.auth.apikeyKey) {
        if (request.auth.apikeyAddTo === 'header') {
          headers[request.auth.apikeyKey] = substituteVariables(request.auth.apikeyValue, envVars);
        }
      }

      const fetchOptions: RequestInit = {
        method: request.method,
        headers,
      };

      if (['POST', 'PUT', 'PATCH'].includes(request.method) && request.body.type !== 'none') {
        fetchOptions.body = substituteVariables(request.body.content, envVars);
        if (request.body.type === 'json' && !headers['Content-Type']) {
          headers['Content-Type'] = 'application/json';
        }
      }

      const response = await fetch(url, fetchOptions);
      const endTime = Date.now();
      const responseBody = await response.text();
      const responseHeaders: Record<string, string> = {};
      response.headers.forEach((v, k) => { responseHeaders[k] = v; });

      const responseData = {
        status: response.status,
        statusText: response.statusText,
        time: endTime - startTime,
        size: new TextEncoder().encode(responseBody).length,
        headers: responseHeaders,
        body: responseBody,
        contentType: response.headers.get('content-type') || 'text/plain',
      };

      setCurrentResponse(responseData);
      addHistoryEntry({
        id: genId(),
        method: request.method,
        url,
        response: responseData,
        timestamp: Date.now(),
      });
      if (response.status >= 200 && response.status < 300) {
        toast.success(`${response.status} ${response.statusText} — ${endTime - startTime}ms`, { icon: '✅' });
      } else {
        toast.error(`${response.status} ${response.statusText}`, { icon: '⚠️' });
      }
    } catch (err) {
      const endTime = Date.now();
      const errorData = {
        status: 0,
        statusText: 'Error',
        time: endTime - startTime,
        size: 0,
        headers: {},
        body: JSON.stringify({
          error: true,
          message: err instanceof Error ? err.message : 'Request failed',
          hint: 'This could be a CORS error. Try using a CORS proxy or test with a local server.',
        }, null, 2),
        contentType: 'application/json',
      };
      setCurrentResponse(errorData);
      addHistoryEntry({
        id: genId(),
        method: request.method,
        url: substituteVariables(request.url, envVars),
        response: errorData,
        timestamp: Date.now(),
      });
      toast.error(err instanceof Error ? err.message : 'Request failed', { icon: '❌' });
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = <K extends keyof RequestItem>(key: K, value: RequestItem[K]) => {
    if (!request.collectionId) return;
    updateRequest(request.collectionId, request.id, { [key]: value });
    if (activeTabId) markTabUnsaved(activeTabId);
  };

  const countEnabled = (items: KeyValue[]) => items.filter(i => i.enabled && i.key).length;

  return (
    <div className={`flex flex-col h-full ${isDark ? 'bg-[#0d1017]' : 'bg-white'}`}>
      {/* URL Bar */}
      <div className={`flex items-center gap-2 px-4 py-2.5 border-b ${isDark ? 'border-[#1e2233]' : 'border-gray-100'}`}>
        <div className="relative">
          <button
            onClick={() => setShowMethodDropdown(!showMethodDropdown)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${methodBgColor(request.method)} min-w-[90px] justify-between`}
          >
            <span>{request.method}</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          {showMethodDropdown && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowMethodDropdown(false)} />
              <div className={`absolute top-full left-0 mt-1 w-36 rounded-lg shadow-xl border z-50 py-1 overflow-hidden ${isDark ? 'bg-[#1e2233] border-[#2a2e3e]' : 'bg-white border-gray-200'}`}>
                {methods.map(m => (
                  <button
                    key={m}
                    onClick={() => {
                      updateField('method', m);
                      setShowMethodDropdown(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs font-bold transition-colors ${methodBgColor(m)} ${request.method === m ? (isDark ? 'bg-[#252a3a]' : 'bg-gray-50') : ''}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${isDark ? 'bg-[#13161e] border-[#2a2e3e] focus-within:border-violet-500/50' : 'bg-gray-50 border-gray-200 focus-within:border-violet-300'}`}>
          <input
            value={request.url}
            onChange={e => updateField('url', e.target.value)}
            placeholder="Enter request URL"
            className={`flex-1 bg-transparent text-sm outline-none font-mono ${isDark ? 'text-gray-200 placeholder-gray-500' : 'text-gray-800 placeholder-gray-400'}`}
          />
          {request.url && (
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isDark ? 'bg-[#1e2233] text-gray-500' : 'bg-gray-200 text-gray-400'}`}>
              {substituteVariables(request.url, envVars).substring(0, 30)}...
            </span>
          )}
        </div>

        <button
          onClick={handleSend}
          disabled={isLoading}
          className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-violet-500/20 hover:from-violet-500 hover:to-indigo-500 transition-all disabled:opacity-50"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
          Send
        </button>

        <button className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-[#1e2233] text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
          <Code className="w-4 h-4" />
        </button>
      </div>

      {/* Request Tabs */}
      <div className={`flex items-center gap-0 px-4 border-b ${isDark ? 'border-[#1e2233]' : 'border-gray-100'}`}>
        {requestTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setRequestTab(tab.key)}
            className={`relative px-3 py-2 text-xs font-medium transition-colors ${
              requestTab === tab.key
                ? isDark ? 'text-violet-400' : 'text-violet-600'
                : isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {tab.label}
              {tab.key === 'params' && countEnabled(request.params) > 0 && (
                <span className="min-w-[16px] h-4 px-1 rounded-full bg-violet-500/20 text-violet-400 text-[9px] font-bold flex items-center justify-center">
                  {countEnabled(request.params)}
                </span>
              )}
              {tab.key === 'headers' && countEnabled(request.headers) > 0 && (
                <span className="min-w-[16px] h-4 px-1 rounded-full bg-violet-500/20 text-violet-400 text-[9px] font-bold flex items-center justify-center">
                  {countEnabled(request.headers)}
                </span>
              )}
              {tab.key === 'auth' && request.auth.type !== 'none' && (
                <Lock className="w-3 h-3" />
              )}
            </span>
            {requestTab === tab.key && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-500" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {requestTab === 'params' && (
          <KeyValueEditor
            items={request.params}
            onChange={items => updateField('params', items)}
            isDark={isDark}
            keyPlaceholder="Parameter name"
            valuePlaceholder="Value"
          />
        )}
        {requestTab === 'headers' && (
          <KeyValueEditor
            items={request.headers}
            onChange={items => updateField('headers', items)}
            isDark={isDark}
            keyPlaceholder="Header name"
            valuePlaceholder="Value"
          />
        )}
        {requestTab === 'body' && (
          <BodyEditor
            request={request}
            onUpdate={updateField}
            isDark={isDark}
          />
        )}
        {requestTab === 'auth' && (
          <AuthEditor
            auth={request.auth}
            onChange={auth => updateField('auth', auth)}
            isDark={isDark}
          />
        )}
        {requestTab === 'tests' && (
          <CodeEditor
            value={request.tests}
            onChange={v => updateField('tests', v)}
            placeholder="// Write test scripts here\n// Example: pm.test('Status is 200', () => {\n//   pm.response.to.have.status(200);\n// });"
            isDark={isDark}
            language="javascript"
          />
        )}
        {requestTab === 'pre-request' && (
          <CodeEditor
            value={request.preRequest}
            onChange={v => updateField('preRequest', v)}
            placeholder="// Write pre-request scripts here\n// Example: pm.environment.set('timestamp', new Date().toISOString());"
            isDark={isDark}
            language="javascript"
          />
        )}
      </div>
    </div>
  );
}

function KeyValueEditor({ items, onChange, isDark, keyPlaceholder, valuePlaceholder }: {
  items: KeyValue[];
  onChange: (items: KeyValue[]) => void;
  isDark: boolean;
  keyPlaceholder: string;
  valuePlaceholder: string;
}) {
  const addRow = () => {
    onChange([...items, { id: genId(), key: '', value: '', enabled: true, description: '' }]);
  };

  const updateRow = (id: string, updates: Partial<KeyValue>) => {
    onChange(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeRow = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  return (
    <div>
      <div className="grid grid-cols-[24px_1fr_1fr_1fr_32px] gap-2 mb-2 px-1">
        <div />
        <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Key</span>
        <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Value</span>
        <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Description</span>
        <div />
      </div>

      {items.map(item => (
        <div key={item.id} className="grid grid-cols-[24px_1fr_1fr_1fr_32px] gap-2 mb-1.5 group">
          <div className="flex items-center justify-center">
            <input
              type="checkbox"
              checked={item.enabled}
              onChange={e => updateRow(item.id, { enabled: e.target.checked })}
              className="w-3.5 h-3.5 rounded accent-violet-500"
            />
          </div>
          <input
            value={item.key}
            onChange={e => updateRow(item.id, { key: e.target.value })}
            placeholder={keyPlaceholder}
            className={`px-2 py-1.5 rounded-md text-xs font-mono border outline-none transition-colors ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
          />
          <input
            value={item.value}
            onChange={e => updateRow(item.id, { value: e.target.value })}
            placeholder={valuePlaceholder}
            className={`px-2 py-1.5 rounded-md text-xs font-mono border outline-none transition-colors ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
          />
          <input
            value={item.description}
            onChange={e => updateRow(item.id, { description: e.target.value })}
            placeholder="Description"
            className={`px-2 py-1.5 rounded-md text-xs border outline-none transition-colors ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
          />
          <button
            onClick={() => removeRow(item.id)}
            className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${isDark ? 'hover:bg-[#1e2233] text-gray-500' : 'hover:bg-gray-100 text-gray-400'}`}
          >
            ×
          </button>
        </div>
      ))}

      <button
        onClick={addRow}
        className={`mt-2 px-3 py-1.5 rounded-md text-xs font-medium border border-dashed transition-colors ${isDark ? 'border-[#2a2e3e] text-gray-500 hover:text-gray-300 hover:border-[#3a3f52]' : 'border-gray-300 text-gray-400 hover:text-gray-600 hover:border-gray-400'}`}
      >
        + Add Row
      </button>
    </div>
  );
}

function BodyEditor({ request, onUpdate, isDark }: { request: RequestItem; onUpdate: <K extends keyof RequestItem>(key: K, value: RequestItem[K]) => void; isDark: boolean }) {
  const bodyType = request.body.type;
  const content = request.body.content;

  if (bodyType === 'none') {
    return (
      <div className={`text-center py-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
        <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-xs">This request does not have a body</p>
      </div>
    );
  }

  if (bodyType === 'binary') {
    return (
      <div className={`flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg ${isDark ? 'border-[#2a2e3e]' : 'border-gray-200'}`}>
        <Upload className="w-8 h-8 mb-3 text-gray-400" />
        <p className={`text-sm mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Select a file to upload</p>
        <button className="px-4 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-medium hover:bg-violet-500">
          Choose File
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-1 mb-3 flex-wrap">
        {bodyTypes.filter(b => b.key !== 'none' && b.key !== 'binary').map(bt => (
          <button
            key={bt.key}
            onClick={() => onUpdate('body', { ...request.body, type: bt.key })}
            className={`px-2.5 py-1 rounded-md text-[10px] font-medium transition-colors ${
              bodyType === bt.key
                ? isDark ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30' : 'bg-violet-50 text-violet-600 border border-violet-200'
                : isDark ? 'text-gray-400 hover:text-gray-200 border border-transparent' : 'text-gray-500 hover:text-gray-700 border border-transparent'
            }`}
          >
            {bt.label}
          </button>
        ))}
      </div>

      {(bodyType === 'form' || bodyType === 'formData') ? (
        <FormEditor content={content} onChange={c => onUpdate('body', { ...request.body, content: c })} isDark={isDark} />
      ) : (
        <div className={`rounded-lg border overflow-hidden ${isDark ? 'border-[#2a2e3e]' : 'border-gray-200'}`}>
          <textarea
            value={content}
            onChange={e => onUpdate('body', { ...request.body, content: e.target.value })}
            placeholder={bodyType === 'json' ? '{\n  "key": "value"\n}' : bodyType === 'xml' ? '<root>\n  <element>value</element>\n</root>' : 'Enter body content...'}
            spellCheck={false}
            className={`w-full h-[300px] p-3 text-xs font-mono outline-none resize-none ${isDark ? 'bg-[#13161e] text-gray-200 placeholder-gray-600' : 'bg-gray-50 text-gray-800 placeholder-gray-400'}`}
          />
        </div>
      )}

      <div className={`mt-2 flex items-center gap-3 text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
        <span className="flex items-center gap-1">
          <FileJson className="w-3 h-3" />
          {bodyType.toUpperCase()}
        </span>
        <span>{content.length} chars</span>
        <span>{new TextEncoder().encode(content).length} bytes</span>
      </div>
    </div>
  );
}

function FormEditor({ content, onChange, isDark }: { content: string; onChange: (s: string) => void; isDark: boolean }) {
  const [rows, setRows] = useState(() => {
    try {
      const parsed = JSON.parse(content);
      return Array.isArray(parsed)
        ? parsed.map((p: Record<string, string | boolean>) => ({ key: String(p.key || ''), value: String(p.value || ''), enabled: p.enabled !== false }))
        : Object.entries(parsed).map(([key, value]) => ({ key, value: String(value), enabled: true }));
    } catch {
      return [{ key: '', value: '', enabled: true }];
    }
  });

  const updateRows = (newRows: { key: string; value: string; enabled: boolean }[]) => {
    setRows(newRows);
    const obj: Record<string, string> = {};
    newRows.filter(r => r.enabled && r.key).forEach(r => { obj[r.key] = r.value; });
    onChange(JSON.stringify(obj, null, 2));
  };

  return (
    <div>
      {rows.map((row, idx) => (
        <div key={idx} className="grid grid-cols-[24px_1fr_1fr_32px] gap-2 mb-1.5 group">
          <div className="flex items-center justify-center">
            <input
              type="checkbox"
              checked={row.enabled}
              onChange={e => {
                const newRows = [...rows];
                newRows[idx] = { ...newRows[idx], enabled: e.target.checked };
                updateRows(newRows);
              }}
              className="w-3.5 h-3.5 rounded accent-violet-500"
            />
          </div>
          <input
            value={row.key}
            onChange={e => {
              const newRows = [...rows];
              newRows[idx] = { ...newRows[idx], key: e.target.value };
              updateRows(newRows);
            }}
            placeholder="Key"
            className={`px-2 py-1.5 rounded-md text-xs font-mono border outline-none ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
          />
          <input
            value={row.value}
            onChange={e => {
              const newRows = [...rows];
              newRows[idx] = { ...newRows[idx], value: e.target.value };
              updateRows(newRows);
            }}
            placeholder="Value"
            className={`px-2 py-1.5 rounded-md text-xs font-mono border outline-none ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
          />
          <button
            onClick={() => updateRows(rows.filter((_, i) => i !== idx))}
            className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${isDark ? 'hover:bg-[#1e2233] text-gray-500' : 'hover:bg-gray-100 text-gray-400'}`}
          >
            ×
          </button>
        </div>
      ))}
      <button
        onClick={() => updateRows([...rows, { key: '', value: '', enabled: true }])}
        className={`mt-2 px-3 py-1.5 rounded-md text-xs font-medium border border-dashed ${isDark ? 'border-[#2a2e3e] text-gray-500 hover:text-gray-300' : 'border-gray-300 text-gray-400 hover:text-gray-600'}`}
      >
        + Add Field
      </button>
    </div>
  );
}

function AuthEditor({ auth, onChange, isDark }: { auth: AuthConfig; onChange: (a: AuthConfig) => void; isDark: boolean }) {
  const updateAuth = (updates: Partial<AuthConfig>) => {
    onChange({ ...defaultAuth, ...auth, ...updates });
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        {authTypes.map(at => (
          <button
            key={at.key}
            onClick={() => updateAuth({ type: at.key })}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              auth.type === at.key
                ? isDark ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30' : 'bg-violet-50 text-violet-600 border border-violet-200'
                : isDark ? 'text-gray-400 hover:text-gray-200 border border-transparent' : 'text-gray-500 hover:text-gray-700 border border-transparent'
            }`}
          >
            {at.label}
          </button>
        ))}
      </div>

      {auth.type === 'none' && (
        <div className={`text-center py-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          <Lock className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-xs">No authentication configured for this request</p>
        </div>
      )}

      {auth.type === 'bearer' && (
        <div className="space-y-3">
          <div>
            <label className={`block text-[10px] font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Token</label>
            <input
              value={auth.bearerToken}
              onChange={e => updateAuth({ bearerToken: e.target.value })}
              placeholder="Enter Bearer token or {{variable}}"
              className={`w-full px-3 py-2 rounded-lg text-xs font-mono border outline-none ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
            />
          </div>
          <div className={`px-3 py-2 rounded-lg text-[11px] ${isDark ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-amber-50 text-amber-600 border border-amber-200'}`}>
            💡 Tip: Use <code className="font-mono">{'{{token}}'}</code> to reference environment variables
          </div>
        </div>
      )}

      {auth.type === 'basic' && (
        <div className="space-y-3">
          <div>
            <label className={`block text-[10px] font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Username</label>
            <input
              value={auth.basicUsername}
              onChange={e => updateAuth({ basicUsername: e.target.value })}
              placeholder="Username"
              className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
            />
          </div>
          <div>
            <label className={`block text-[10px] font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Password</label>
            <input
              type="password"
              value={auth.basicPassword}
              onChange={e => updateAuth({ basicPassword: e.target.value })}
              placeholder="Password"
              className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
            />
          </div>
        </div>
      )}

      {auth.type === 'apikey' && (
        <div className="space-y-3">
          <div>
            <label className={`block text-[10px] font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Key</label>
            <input
              value={auth.apikeyKey}
              onChange={e => updateAuth({ apikeyKey: e.target.value })}
              placeholder="X-API-Key"
              className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
            />
          </div>
          <div>
            <label className={`block text-[10px] font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Value</label>
            <input
              value={auth.apikeyValue}
              onChange={e => updateAuth({ apikeyValue: e.target.value })}
              placeholder="API key value or {{variable}}"
              className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200 placeholder-gray-600 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
            />
          </div>
          <div>
            <label className={`block text-[10px] font-semibold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Add to</label>
            <div className="flex gap-2">
              {(['header', 'query'] as const).map(addTo => (
                <button
                  key={addTo}
                  onClick={() => updateAuth({ apikeyAddTo: addTo })}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    auth.apikeyAddTo === addTo
                      ? isDark ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30' : 'bg-violet-50 text-violet-600 border border-violet-200'
                      : isDark ? 'text-gray-400 border border-[#2a2e3e]' : 'text-gray-500 border border-gray-200'
                  }`}
                >
                  {addTo === 'header' ? 'Header' : 'Query Params'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {auth.type === 'oauth2' && (
        <div className={`text-center py-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          <Lock className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-xs">OAuth 2.0 configuration</p>
          <p className="text-[11px] mt-1">Configure your OAuth 2.0 flow and tokens</p>
          <button className="mt-3 px-4 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-medium hover:bg-violet-500">
            Configure OAuth 2.0
          </button>
        </div>
      )}
    </div>
  );
}

function CodeEditor({ value, onChange, placeholder, isDark, language }: { value: string; onChange: (v: string) => void; placeholder: string; isDark: boolean; language: string }) {
  return (
    <div>
      <div className={`flex items-center gap-2 mb-3 px-2 py-1.5 rounded-md ${isDark ? 'bg-[#13161e]' : 'bg-gray-50'}`}>
        <Code className="w-3.5 h-3.5 text-gray-400" />
        <span className={`text-[10px] font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          {language === 'javascript' ? 'JavaScript' : language}
        </span>
      </div>
      <div className={`rounded-lg border overflow-hidden ${isDark ? 'border-[#2a2e3e]' : 'border-gray-200'}`}>
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          spellCheck={false}
          className={`w-full h-[300px] p-3 text-xs font-mono outline-none resize-none ${isDark ? 'bg-[#13161e] text-gray-200 placeholder-gray-600' : 'bg-gray-50 text-gray-800 placeholder-gray-400'}`}
        />
      </div>
    </div>
  );
}
