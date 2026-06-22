import { useState } from 'react';
import { BookOpen, FileText, Plus, Clock, ChevronRight, Edit3, Eye, Code, Search } from 'lucide-react';
import { useStore } from '../store';

export default function DocumentationView() {
  const { theme, collections } = useStore();
  const isDark = theme === 'dark';
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'edit'>('preview');
  const [searchDoc, setSearchDoc] = useState('');



  const docs = collections.map(c => ({
    id: c.id,
    title: c.name,
    description: c.description,
    color: c.color,
    endpoints: c.requests.length,
    lastUpdated: Date.now() - Math.floor(Math.random() * 604800000),
  }));

  return (
    <div className={`flex h-full ${isDark ? 'bg-[#0d1017]' : 'bg-white'}`}>
      {/* Doc Sidebar */}
      <div className={`w-[280px] border-r flex flex-col ${isDark ? 'bg-[#13161e] border-[#2a2e3e]' : 'bg-gray-50 border-gray-200'}`}>
        <div className="p-3 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className={`text-xs font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>Documentation</h3>
            <button className="p-1 rounded bg-violet-600 text-white">
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <div className={`flex items-center gap-2 px-2 py-1.5 rounded-md border ${isDark ? 'bg-[#0d1017] border-[#2a2e3e]' : 'bg-white border-gray-200'}`}>
            <Search className="w-3 h-3 text-gray-400" />
            <input
              value={searchDoc}
              onChange={e => setSearchDoc(e.target.value)}
              placeholder="Search docs..."
              className={`flex-1 bg-transparent text-xs outline-none ${isDark ? 'text-gray-200 placeholder-gray-500' : 'text-gray-700 placeholder-gray-400'}`}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2">
          {docs.map(doc => (
            <div key={doc.id}>
              <button
                onClick={() => setSelectedDoc(doc.id === selectedDoc ? null : doc.id)}
                className={`w-full flex items-center gap-2 px-2 py-2 rounded-md transition-colors ${selectedDoc === doc.id ? (isDark ? 'bg-violet-500/10' : 'bg-violet-50') : isDark ? 'hover:bg-[#1a1e2e]' : 'hover:bg-gray-100'}`}
              >
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: doc.color }} />
                <div className="flex-1 text-left min-w-0">
                  <div className={`text-xs font-medium truncate ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>{doc.title}</div>
                  <div className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{doc.endpoints} endpoints</div>
                </div>
                <ChevronRight className={`w-3 h-3 transition-transform ${selectedDoc === doc.id ? 'rotate-90' : ''} ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
              </button>

              {selectedDoc === doc.id && (
                <div className="ml-4 mb-2">
                  {collections.find(c => c.id === doc.id)?.requests.map(r => (
                    <div
                      key={r.id}
                      className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs cursor-pointer transition-colors ${isDark ? 'hover:bg-[#1a1e2e] text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
                    >
                      <span className={`text-[9px] font-bold px-1 py-0.5 rounded ${
                        r.method === 'GET' ? 'bg-emerald-500/10 text-emerald-400' :
                        r.method === 'POST' ? 'bg-blue-500/10 text-blue-400' :
                        r.method === 'PUT' ? 'bg-amber-500/10 text-amber-400' :
                        r.method === 'DELETE' ? 'bg-red-500/10 text-red-400' :
                        'bg-purple-500/10 text-purple-400'
                      }`}>{r.method}</span>
                      <span className="truncate">{r.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Doc Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-8">
          {selectedDoc ? (
            <>
              {(() => {
                const collection = collections.find(c => c.id === selectedDoc);
                if (!collection) return null;
                return (
                  <>
                    {/* Header */}
                    <div className="mb-8">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-3 h-3 rounded" style={{ backgroundColor: collection.color }} />
                        <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{collection.name}</h1>
                      </div>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{collection.description}</p>
                      <div className={`flex items-center gap-4 mt-3 text-[11px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Updated recently</span>
                        <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> {collection.requests.length} endpoints</span>
                        <span className="flex items-center gap-1"><Code className="w-3 h-3" /> REST API</span>
                      </div>
                    </div>

                    {/* View Toggle */}
                    <div className="flex items-center gap-2 mb-6">
                      <button
                        onClick={() => setViewMode('preview')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${viewMode === 'preview' ? (isDark ? 'bg-violet-500/20 text-violet-400' : 'bg-violet-50 text-violet-600') : isDark ? 'text-gray-400' : 'text-gray-500'}`}
                      >
                        <Eye className="w-3.5 h-3.5" /> Preview
                      </button>
                      <button
                        onClick={() => setViewMode('edit')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${viewMode === 'edit' ? (isDark ? 'bg-violet-500/20 text-violet-400' : 'bg-violet-50 text-violet-600') : isDark ? 'text-gray-400' : 'text-gray-500'}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                    </div>

                    {/* Base URL */}
                    <div className={`mb-8 p-4 rounded-lg border ${isDark ? 'bg-[#13161e] border-[#2a2e3e]' : 'bg-gray-50 border-gray-200'}`}>
                      <div className={`text-[10px] font-semibold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Base URL</div>
                      <code className={`text-sm font-mono ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>https://api.example.com/v1</code>
                    </div>

                    {/* Auth Section */}
                    <div className={`mb-8 p-4 rounded-lg border ${isDark ? 'bg-[#13161e] border-[#2a2e3e]' : 'bg-gray-50 border-gray-200'}`}>
                      <div className={`text-[10px] font-semibold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Authentication</div>
                      <p className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                        This API uses Bearer Token authentication. Include the token in the Authorization header:
                      </p>
                      <code className={`block mt-2 px-3 py-2 rounded text-xs font-mono ${isDark ? 'bg-[#0d1017] text-gray-300' : 'bg-white text-gray-700'}`}>
                        Authorization: Bearer {'{{token}}'}
                      </code>
                    </div>

                    {/* Endpoints */}
                    <div className="space-y-6">
                      <h2 className={`text-lg font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>Endpoints</h2>
                      {collection.requests.map(req => (
                        <div key={req.id} className={`rounded-lg border overflow-hidden ${isDark ? 'border-[#2a2e3e]' : 'border-gray-200'}`}>
                          <div className={`flex items-center gap-3 px-4 py-3 ${isDark ? 'bg-[#13161e]' : 'bg-gray-50'}`}>
                            <span className={`text-[10px] font-bold px-2 py-1 rounded ${
                              req.method === 'GET' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                              req.method === 'POST' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' :
                              req.method === 'PUT' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                              req.method === 'DELETE' ? 'bg-red-500/10 text-red-400 border border-red-500/30' :
                              'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                            }`}>{req.method}</span>
                            <span className={`text-xs font-mono ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{req.url.replace(/^https?:\/\/[^/]+/, '')}</span>
                            <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{req.name}</span>
                          </div>
                          <div className={`px-4 py-3 ${isDark ? 'bg-[#0d1017]' : 'bg-white'}`}>
                            {req.params.length > 0 && (
                              <div className="mb-3">
                                <div className={`text-[10px] font-semibold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Query Parameters</div>
                                <div className="space-y-1">
                                  {req.params.filter(p => p.key).map(p => (
                                    <div key={p.id} className="flex gap-2 text-xs">
                                      <code className={`font-mono ${isDark ? 'text-violet-400' : 'text-violet-600'}`}>{p.key}</code>
                                      <span className={isDark ? 'text-gray-600' : 'text-gray-300'}>=</span>
                                      <code className={`font-mono ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{p.value}</code>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            {req.body.content && req.body.type !== 'none' && (
                              <div className="mb-3">
                                <div className={`text-[10px] font-semibold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Request Body</div>
                                <pre className={`px-3 py-2 rounded text-xs font-mono overflow-x-auto ${isDark ? 'bg-[#13161e] text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
                                  {req.body.content}
                                </pre>
                              </div>
                            )}
                            <div>
                              <div className={`text-[10px] font-semibold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Example Response</div>
                              <pre className={`px-3 py-2 rounded text-xs font-mono overflow-x-auto ${isDark ? 'bg-[#13161e] text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
                                {`{
  "status": "success",
  "data": { ... }
}`}
                              </pre>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </>
          ) : (
            <div className={`text-center py-20 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>API Documentation</h3>
              <p className="text-sm max-w-md mx-auto">Select a collection from the sidebar to view its auto-generated documentation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
