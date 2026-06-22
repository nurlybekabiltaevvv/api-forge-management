import { useState } from 'react';
import { Clock, HardDrive, Copy, Download, Maximize2, Minimize2, Check, AlertCircle } from 'lucide-react';
import { useStore } from '../store';
import { statusColor, formatBytes, formatTime } from '../utils';
import type { ResponseTab } from '../types';

const responseTabs: { key: ResponseTab; label: string }[] = [
  { key: 'body', label: 'Body' },
  { key: 'headers', label: 'Headers' },
  { key: 'cookies', label: 'Cookies' },
  { key: 'tests', label: 'Tests' },
  { key: 'timeline', label: 'Timeline' },
];

export default function ResponsePanel() {
  const { theme, currentResponse, responseTab, setResponseTab, isLoading } = useStore();
  const isDark = theme === 'dark';
  const [bodyView, setBodyView] = useState<'pretty' | 'raw' | 'preview'>('pretty');
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleCopy = () => {
    if (currentResponse) {
      navigator.clipboard.writeText(currentResponse.body).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatBody = (body: string, contentType: string): string => {
    if (contentType.includes('json')) {
      try {
        return JSON.stringify(JSON.parse(body), null, 2);
      } catch {
        return body;
      }
    }
    return body;
  };

  if (isLoading) {
    return (
      <div className={`flex flex-col items-center justify-center h-full ${isDark ? 'bg-[#0d1017]' : 'bg-white'}`}>
        <div className="relative w-12 h-12 mb-4">
          <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 animate-spin" />
        </div>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Sending request...</p>
      </div>
    );
  }

  if (!currentResponse) {
    return (
      <div className={`flex flex-col items-center justify-center h-full ${isDark ? 'bg-[#0d1017]' : 'bg-white'}`}>
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${isDark ? 'bg-[#1a1e2e]' : 'bg-gray-100'}`}>
          <svg className={`w-8 h-8 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17h6M9 17v4m6-4v4M5 3h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />
          </svg>
        </div>
        <p className={`text-sm font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>No response yet</p>
        <p className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>Hit Send to get a response</p>
      </div>
    );
  }

  const res = currentResponse;
  const formattedBody = formatBody(res.body, res.contentType);
  const headerEntries = Object.entries(res.headers);

  return (
    <div className={`flex flex-col h-full ${isDark ? 'bg-[#0d1017]' : 'bg-white'}`}>
      {/* Status Bar */}
      <div className={`flex items-center gap-3 px-4 py-2.5 border-b ${isDark ? 'border-[#1e2233]' : 'border-gray-100'}`}>
        <span className={`text-sm font-bold ${statusColor(res.status)}`}>
          {res.status}
        </span>
        <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          {res.statusText}
        </span>
        <div className={`w-px h-4 ${isDark ? 'bg-[#2a2e3e]' : 'bg-gray-200'}`} />
        <span className={`text-xs flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          <Clock className="w-3 h-3" />
          {formatTime(res.time)}
        </span>
        <span className={`text-xs flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          <HardDrive className="w-3 h-3" />
          {formatBytes(res.size)}
        </span>
        {res.status === 0 && (
          <span className="flex items-center gap-1 text-xs text-amber-400">
            <AlertCircle className="w-3 h-3" />
            Network Error
          </span>
        )}
        <div className="flex-1" />
        <button
          onClick={() => setExpanded(!expanded)}
          className={`p-1.5 rounded-md transition-colors ${isDark ? 'hover:bg-[#1e2233] text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
        >
          {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Response Tabs */}
      <div className={`flex items-center gap-0 px-4 border-b ${isDark ? 'border-[#1e2233]' : 'border-gray-100'}`}>
        {responseTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setResponseTab(tab.key)}
            className={`relative px-3 py-2 text-xs font-medium transition-colors ${
              responseTab === tab.key
                ? isDark ? 'text-violet-400' : 'text-violet-600'
                : isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
            {responseTab === tab.key && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-500" />
            )}
          </button>
        ))}
        <div className="flex-1" />
        {responseTab === 'body' && (
          <div className="flex items-center gap-1">
            {(['pretty', 'raw', 'preview'] as const).map(view => (
              <button
                key={view}
                onClick={() => setBodyView(view)}
                className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
                  bodyView === view
                    ? isDark ? 'bg-violet-500/20 text-violet-400' : 'bg-violet-50 text-violet-600'
                    : isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {view.charAt(0).toUpperCase() + view.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Response Content */}
      <div className="flex-1 overflow-auto">
        {responseTab === 'body' && (
          <div className="relative">
            {/* Toolbar */}
            <div className={`sticky top-0 flex items-center gap-2 px-4 py-1.5 border-b z-10 ${isDark ? 'bg-[#0d1017]/95 border-[#1e2233]' : 'bg-white/95 border-gray-100'}`}>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-medium transition-colors ${isDark ? 'hover:bg-[#1e2233] text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-medium transition-colors ${isDark ? 'hover:bg-[#1e2233] text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                <Download className="w-3 h-3" />
                Save
              </button>
            </div>

            {bodyView === 'pretty' ? (
              <pre className={`p-4 text-xs font-mono leading-relaxed ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                <code>
                  <SyntaxHighlight content={formattedBody} isDark={isDark} />
                </code>
              </pre>
            ) : bodyView === 'raw' ? (
              <pre className={`p-4 text-xs font-mono whitespace-pre-wrap break-all ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                {res.body}
              </pre>
            ) : (
              <div className={`p-4 ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                {res.contentType.includes('json') ? (
                  <JsonPreview content={formattedBody} isDark={isDark} />
                ) : (
                  <pre className="text-xs font-mono whitespace-pre-wrap">{res.body}</pre>
                )}
              </div>
            )}
          </div>
        )}

        {responseTab === 'headers' && (
          <div className="p-4">
            {headerEntries.map(([key, value]) => (
              <div key={key} className={`flex items-center gap-3 py-2 border-b last:border-0 ${isDark ? 'border-[#1e2233]' : 'border-gray-100'}`}>
                <span className={`text-xs font-medium min-w-[200px] ${isDark ? 'text-violet-400' : 'text-violet-600'}`}>{key}</span>
                <span className={`text-xs font-mono ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{value}</span>
              </div>
            ))}
            {headerEntries.length === 0 && (
              <div className={`text-center py-8 text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                No headers in response
              </div>
            )}
          </div>
        )}

        {responseTab === 'cookies' && (
          <div className={`text-center py-12 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <p className="text-xs">No cookies in response</p>
          </div>
        )}

        {responseTab === 'tests' && (
          <div className={`text-center py-12 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <p className="text-xs">No test results</p>
            <p className="text-[11px] mt-1">Add tests in the request Tests tab</p>
          </div>
        )}

        {responseTab === 'timeline' && (
          <div className={`p-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            <div className="space-y-1 text-xs font-mono">
              <div className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>
                → Request sent at {new Date().toLocaleTimeString()}
              </div>
              <div className={isDark ? 'text-blue-400' : 'text-blue-600'}>
                ← Response received ({res.time}ms)
              </div>
              <div className={isDark ? 'text-gray-500' : 'text-gray-400'}>
                Status: {res.status} {res.statusText}
              </div>
              <div className={isDark ? 'text-gray-500' : 'text-gray-400'}>
                Size: {formatBytes(res.size)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SyntaxHighlight({ content, isDark }: { content: string; isDark: boolean }) {
  const lines = content.split('\n');
  return (
    <div>
      {lines.map((line, i) => (
        <div key={i} className="flex">
          <span className={`inline-block w-8 text-right mr-4 select-none ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>
            {i + 1}
          </span>
          <span>
            <HighlightedLine line={line} isDark={isDark} />
          </span>
        </div>
      ))}
    </div>
  );
}

function HighlightedLine({ line, isDark }: { line: string; isDark: boolean }) {
  // Simple JSON syntax highlighting
  const parts: React.ReactNode[] = [];
  let remaining = line;
  let key = 0;

  while (remaining.length > 0) {
    // Match JSON key (before colon)
    const keyMatch = remaining.match(/^(\s*)"([^"]+)":\s*/);
    if (keyMatch) {
      parts.push(<span key={key++}>{keyMatch[1]}</span>);
      parts.push(<span key={key++} className={isDark ? 'text-violet-400' : 'text-violet-600'}>"{keyMatch[2]}"</span>);
      parts.push(<span key={key++}>{keyMatch[0].slice(keyMatch[1].length + keyMatch[2].length + 4)}</span>);
      remaining = remaining.slice(keyMatch[0].length);
      continue;
    }

    // Match string values
    const strMatch = remaining.match(/^"([^"]*)"(,?)/);
    if (strMatch) {
      parts.push(<span key={key++} className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>"{strMatch[1]}"</span>);
      if (strMatch[2]) parts.push(<span key={key++}>{strMatch[2]}</span>);
      remaining = remaining.slice(strMatch[0].length);
      continue;
    }

    // Match numbers
    const numMatch = remaining.match(/^(-?\d+\.?\d*)(,?)/);
    if (numMatch) {
      parts.push(<span key={key++} className={isDark ? 'text-amber-400' : 'text-amber-600'}>{numMatch[1]}</span>);
      if (numMatch[2]) parts.push(<span key={key++}>{numMatch[2]}</span>);
      remaining = remaining.slice(numMatch[0].length);
      continue;
    }

    // Match booleans and null
    const boolMatch = remaining.match(/^(true|false|null)(,?)/);
    if (boolMatch) {
      parts.push(<span key={key++} className={isDark ? 'text-blue-400' : 'text-blue-600'}>{boolMatch[1]}</span>);
      if (boolMatch[2]) parts.push(<span key={key++}>{boolMatch[2]}</span>);
      remaining = remaining.slice(boolMatch[0].length);
      continue;
    }

    // Default: take one character
    parts.push(<span key={key++}>{remaining[0]}</span>);
    remaining = remaining.slice(1);
  }

  return <>{parts}</>;
}

function JsonPreview({ content, isDark }: { content: string; isDark: boolean }) {
  try {
    const parsed = JSON.parse(content);
    return <JsonTree data={parsed} isDark={isDark} depth={0} />;
  } catch {
    return <pre className="text-xs font-mono whitespace-pre-wrap">{content}</pre>;
  }
}

function JsonTree({ data, isDark, depth }: { data: unknown; isDark: boolean; depth: number }) {
  if (data === null) return <span className={isDark ? 'text-blue-400' : 'text-blue-600'}>null</span>;
  if (typeof data === 'boolean') return <span className={isDark ? 'text-blue-400' : 'text-blue-600'}>{String(data)}</span>;
  if (typeof data === 'number') return <span className={isDark ? 'text-amber-400' : 'text-amber-600'}>{String(data)}</span>;
  if (typeof data === 'string') return <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>"{data}"</span>;

  if (Array.isArray(data)) {
    if (data.length === 0) return <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>[]</span>;
    return (
      <div style={{ paddingLeft: depth > 0 ? '16px' : '0' }}>
        {data.map((item, i) => (
          <div key={i} className="flex items-start gap-1">
            <span className={isDark ? 'text-gray-600' : 'text-gray-300'}>{i}:</span>
            <JsonTree data={item} isDark={isDark} depth={depth + 1} />
            {i < data.length - 1 && <span>,</span>}
          </div>
        ))}
      </div>
    );
  }

  if (typeof data === 'object') {
    const entries = Object.entries(data as Record<string, unknown>);
    if (entries.length === 0) return <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>{'{}'}</span>;
    return (
      <div style={{ paddingLeft: depth > 0 ? '16px' : '0' }}>
        {entries.map(([key, value], i) => (
          <div key={key} className="flex items-start gap-1 flex-wrap">
            <span className={isDark ? 'text-violet-400' : 'text-violet-600'}>"{key}"</span>
            <span>: </span>
            <JsonTree data={value} isDark={isDark} depth={depth + 1} />
            {i < entries.length - 1 && <span>,</span>}
          </div>
        ))}
      </div>
    );
  }

  return <span>{String(data)}</span>;
}
