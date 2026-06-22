import { useState } from 'react';
import { Plus, FolderOpen, ChevronRight, ChevronDown, MoreHorizontal, Trash2, Copy, FileText, Share2, BookOpen, Download, Globe, Radio, MessageSquare, Search, X } from 'lucide-react';
import { useStore } from '../store';
import { methodBgColor } from '../utils';
import type { HttpMethod } from '../types';

const requestTypeFilters: { key: HttpMethod | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'GET', label: 'GET' },
  { key: 'POST', label: 'POST' },
  { key: 'PUT', label: 'PUT' },
  { key: 'DELETE', label: 'DEL' },
];

export default function Sidebar() {
  const {
    theme, collections, activeView, sidebarCollapsed, toggleSidebar,
    addCollection, addRequest, toggleCollectionCollapse,
    openTab, deleteRequest, duplicateRequest, deleteCollection,
  } = useStore();

  const isDark = theme === 'dark';
  const [hoveredRequest, setHoveredRequest] = useState<string | null>(null);
  const [hoveredCollection, setHoveredCollection] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; type: 'request' | 'collection'; id: string; collectionId: string } | null>(null);
  const [filter, setFilter] = useState<HttpMethod | 'all'>('all');
  const [showNewMenu, setShowNewMenu] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [isAddingCollection, setIsAddingCollection] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  const activeTab = useStore(s => s.openTabs.find(t => t.id === s.activeTabId));
  const activeRequestId = activeTab?.requestId;

  const filteredCollections = collections.map(c => ({
    ...c,
    requests: c.requests.filter(r => {
      if (filter !== 'all' && r.method !== filter) return false;
      if (searchFilter && !r.name.toLowerCase().includes(searchFilter.toLowerCase()) && !r.url.toLowerCase().includes(searchFilter.toLowerCase())) return false;
      return true;
    }),
  }));

  const handleContextMenu = (e: React.MouseEvent, type: 'request' | 'collection', id: string, collectionId: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, type, id, collectionId });
  };

  const handleAddCollection = () => {
    if (newCollectionName.trim()) {
      addCollection(newCollectionName.trim());
      setNewCollectionName('');
      setIsAddingCollection(false);
    }
  };

  if (sidebarCollapsed) {
    return (
      <div className={`w-12 flex flex-col items-center py-3 border-r ${isDark ? 'bg-[#13161e] border-[#2a2e3e]' : 'bg-white border-gray-200'}`}>
        <button onClick={toggleSidebar} className={`p-2 rounded-md ${isDark ? 'hover:bg-[#1e2233] text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
          <ChevronRight className="w-4 h-4" />
        </button>
        <button onClick={() => addRequest(collections[0]?.id || '')} className="p-2 mt-2 rounded-md text-violet-400 hover:bg-violet-500/10">
          <Plus className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const renderSidebarContent = () => {
    switch (activeView) {
      case 'history':
        return <HistorySidebar />;
      case 'environments':
        return <EnvironmentsSidebar />;
      default:
        return (
          <>
            {/* Sidebar Header */}
            <div className={`flex items-center justify-between px-3 pt-2 pb-1 ${isDark ? '' : ''}`}>
              <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                Explorer
              </span>
              <button
                onClick={toggleSidebar}
                className={`p-1 rounded transition-colors ${isDark ? 'hover:bg-[#1e2233] text-gray-500' : 'hover:bg-gray-200 text-gray-400'}`}
              >
                <ChevronRight className="w-3.5 h-3.5 rotate-180" />
              </button>
            </div>

            {/* New Request Button */}
            <div className="px-3 pt-3 pb-1 space-y-1.5">
              <div className="relative">
                <button
                  onClick={() => setShowNewMenu(!showNewMenu)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-medium shadow-lg shadow-violet-500/20 hover:from-violet-500 hover:to-indigo-500 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Request
                </button>
                {showNewMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowNewMenu(false)} />
                    <div className={`absolute top-full left-0 right-0 mt-1 rounded-lg shadow-xl border z-50 py-1 overflow-hidden ${isDark ? 'bg-[#1e2233] border-[#2a2e3e]' : 'bg-white border-gray-200'}`}>
                      {[
                        { icon: <Globe className="w-3.5 h-3.5" />, label: 'HTTP Request', method: 'GET' as HttpMethod },
                        { icon: <Radio className="w-3.5 h-3.5" />, label: 'WebSocket Connection', method: 'WS' as HttpMethod },
                        { icon: <MessageSquare className="w-3.5 h-3.5" />, label: 'GraphQL Query', method: 'GQL' as HttpMethod },
                      ].map(item => (
                        <button
                          key={item.label}
                          onClick={() => {
                            const targetCol = collections[0];
                            if (targetCol) addRequest(targetCol.id, { method: item.method, name: item.label });
                            setShowNewMenu(false);
                          }}
                          className={`w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors ${isDark ? 'hover:bg-[#252a3a] text-gray-300' : 'hover:bg-gray-50 text-gray-600'}`}
                        >
                          {item.icon}
                          {item.label}
                        </button>
                      ))}
                      <div className={`border-t my-1 ${isDark ? 'border-[#2a2e3e]' : 'border-gray-100'}`} />
                      <button className={`w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors ${isDark ? 'hover:bg-[#252a3a] text-gray-300' : 'hover:bg-gray-50 text-gray-600'}`}>
                        <Download className="w-3.5 h-3.5" />
                        Import (cURL, OpenAPI, Postman)
                      </button>
                    </div>
                  </>
                )}
              </div>

              {isAddingCollection ? (
                <div className="flex gap-1">
                  <input
                    autoFocus
                    value={newCollectionName}
                    onChange={e => setNewCollectionName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddCollection(); if (e.key === 'Escape') setIsAddingCollection(false); }}
                    placeholder="Collection name..."
                    className={`flex-1 px-2 py-1.5 rounded-md text-xs border outline-none ${isDark ? 'bg-[#1a1e2e] border-[#2a2e3e] text-gray-200 placeholder-gray-500 focus:border-violet-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-violet-300'}`}
                  />
                  <button onClick={handleAddCollection} className="p-1.5 rounded-md bg-violet-600 text-white">
                    <Plus className="w-3 h-3" />
                  </button>
                  <button onClick={() => setIsAddingCollection(false)} className={`p-1.5 rounded-md ${isDark ? 'hover:bg-[#252a3a] text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsAddingCollection(true)}
                  className={`w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border border-dashed transition-colors ${isDark ? 'border-[#2a2e3e] text-gray-400 hover:text-gray-200 hover:border-[#3a3f52] hover:bg-[#1a1e2e]' : 'border-gray-300 text-gray-500 hover:text-gray-700 hover:border-gray-400 hover:bg-gray-50'}`}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  New Collection
                </button>
              )}
            </div>

            {/* Search & Filter */}
            <div className="px-3 py-2 space-y-2">
              <div className={`flex items-center gap-2 px-2 py-1.5 rounded-md border ${isDark ? 'bg-[#1a1e2e] border-[#2a2e3e]' : 'bg-gray-50 border-gray-200'}`}>
                <Search className="w-3 h-3 text-gray-400 shrink-0" />
                <input
                  value={searchFilter}
                  onChange={e => setSearchFilter(e.target.value)}
                  placeholder="Filter requests..."
                  className={`flex-1 bg-transparent text-xs outline-none ${isDark ? 'text-gray-200 placeholder-gray-500' : 'text-gray-700 placeholder-gray-400'}`}
                />
                {searchFilter && (
                  <button onClick={() => setSearchFilter('')}>
                    <X className="w-3 h-3 text-gray-400" />
                  </button>
                )}
              </div>
              <div className="flex gap-1 flex-wrap">
                {requestTypeFilters.map(f => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                      filter === f.key
                        ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                        : isDark
                          ? 'text-gray-500 hover:text-gray-300 border border-transparent'
                          : 'text-gray-400 hover:text-gray-600 border border-transparent'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Collections Tree */}
            <div className="flex-1 overflow-y-auto px-2 pb-3">
              {filteredCollections.map(collection => (
                <div key={collection.id} className="mb-1">
                  {/* Collection Header */}
                  <div
                    onContextMenu={e => handleContextMenu(e, 'collection', collection.id, collection.id)}
                    onMouseEnter={() => setHoveredCollection(collection.id)}
                    onMouseLeave={() => setHoveredCollection(null)}
                    className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${isDark ? 'hover:bg-[#1e2233]' : 'hover:bg-gray-100'}`}
                  >
                    <button onClick={() => toggleCollectionCollapse(collection.id)} className="shrink-0">
                      {collection.collapsed
                        ? <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                        : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                      }
                    </button>
                    <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: collection.color }} />
                    <span className={`text-xs font-medium truncate flex-1 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                      {collection.name}
                    </span>
                    <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                      {collection.requests.length}
                    </span>
                    {hoveredCollection === collection.id && (
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={(e) => { e.stopPropagation(); addRequest(collection.id); }}
                          className={`p-1 rounded transition-colors ${isDark ? 'hover:bg-[#252a3a] text-gray-400' : 'hover:bg-gray-200 text-gray-500'}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleContextMenu(e, 'collection', collection.id, collection.id); }}
                          className={`p-1 rounded transition-colors ${isDark ? 'hover:bg-[#252a3a] text-gray-400' : 'hover:bg-gray-200 text-gray-500'}`}
                        >
                          <MoreHorizontal className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Requests */}
                  {!collection.collapsed && (
                    <div className="ml-3">
                      {collection.requests.map(request => (
                        <div
                          key={request.id}
                          onContextMenu={e => handleContextMenu(e, 'request', request.id, collection.id)}
                          onMouseEnter={() => setHoveredRequest(request.id)}
                          onMouseLeave={() => setHoveredRequest(null)}
                          onClick={() => openTab(request.id, request.name, request.method)}
                          className={`group flex items-center gap-2 px-2 py-1 rounded-md cursor-pointer transition-all ${
                            activeRequestId === request.id
                              ? isDark ? 'bg-violet-500/15 border border-violet-500/20' : 'bg-violet-50 border border-violet-200'
                              : isDark ? 'hover:bg-[#1e2233] border border-transparent' : 'hover:bg-gray-100 border border-transparent'
                          }`}
                        >
                          <span className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded border ${methodBgColor(request.method)}`}>
                            {request.method}
                          </span>
                          <span className={`text-xs truncate flex-1 ${isDark ? 'text-gray-300' : 'text-gray-600'} ${!request.saved ? 'italic' : ''}`}>
                            {request.name}
                          </span>
                          {!request.saved && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                          )}
                          {hoveredRequest === request.id && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleContextMenu(e, 'request', request.id, collection.id); }}
                              className={`p-0.5 rounded transition-colors ${isDark ? 'hover:bg-[#252a3a] text-gray-400' : 'hover:bg-gray-200 text-gray-500'}`}
                            >
                              <MoreHorizontal className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      ))}
                      {collection.requests.length === 0 && (
                        <div className={`px-2 py-3 text-[11px] text-center ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                          No requests yet
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {collections.length === 0 && (
                <div className={`px-4 py-8 text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">No collections yet</p>
                  <p className="text-[11px] mt-1">Create a collection to get started</p>
                </div>
              )}
            </div>
          </>
        );
    }
  };

  return (
    <>
      <div className={`w-[280px] min-w-[200px] max-w-[400px] flex flex-col border-r ${isDark ? 'bg-[#13161e] border-[#2a2e3e]' : 'bg-gray-50 border-gray-200'}`}>
        {renderSidebarContent()}

        {/* Footer */}
        <div className={`px-3 py-2 border-t space-y-2 ${isDark ? 'border-[#2a2e3e]' : 'border-gray-200'}`}>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/30" />
            <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>All changes synced</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`flex-1 h-1 rounded-full overflow-hidden ${isDark ? 'bg-[#1a1e2e]' : 'bg-gray-200'}`}>
              <div className="h-full w-[35%] rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />
            </div>
            <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>3.5 MB</span>
          </div>
          <div className="flex gap-2">
            <button className={`flex-1 py-1 rounded text-[10px] font-medium transition-colors ${isDark ? 'text-gray-400 hover:text-gray-200 hover:bg-[#1e2233]' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}>
              Import
            </button>
            <button className={`flex-1 py-1 rounded text-[10px] font-medium transition-colors ${isDark ? 'text-gray-400 hover:text-gray-200 hover:bg-[#1e2233]' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}>
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setContextMenu(null)} />
          <div
            className={`fixed z-50 w-48 rounded-lg shadow-xl border py-1 ${isDark ? 'bg-[#1e2233] border-[#2a2e3e]' : 'bg-white border-gray-200'}`}
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            {contextMenu.type === 'request' ? (
              <>
                <ContextMenuButton icon={<FileText className="w-3.5 h-3.5" />} label="Rename" isDark={isDark} />
                <ContextMenuButton icon={<Copy className="w-3.5 h-3.5" />} label="Duplicate" isDark={isDark} onClick={() => { duplicateRequest(contextMenu.collectionId, contextMenu.id); setContextMenu(null); }} />
                <ContextMenuButton icon={<Share2 className="w-3.5 h-3.5" />} label="Share" isDark={isDark} />
                <ContextMenuButton icon={<BookOpen className="w-3.5 h-3.5" />} label="Add to Documentation" isDark={isDark} />
                <ContextMenuButton icon={<Download className="w-3.5 h-3.5" />} label="Export as..." isDark={isDark} />
                <div className={`border-t my-1 ${isDark ? 'border-[#2a2e3e]' : 'border-gray-100'}`} />
                <ContextMenuButton icon={<Trash2 className="w-3.5 h-3.5" />} label="Delete" isDark={isDark} danger onClick={() => { deleteRequest(contextMenu.collectionId, contextMenu.id); setContextMenu(null); }} />
              </>
            ) : (
              <>
                <ContextMenuButton icon={<FileText className="w-3.5 h-3.5" />} label="Rename" isDark={isDark} />
                <ContextMenuButton icon={<Share2 className="w-3.5 h-3.5" />} label="Share Collection" isDark={isDark} />
                <ContextMenuButton icon={<Download className="w-3.5 h-3.5" />} label="Export" isDark={isDark} />
                <div className={`border-t my-1 ${isDark ? 'border-[#2a2e3e]' : 'border-gray-100'}`} />
                <ContextMenuButton icon={<Trash2 className="w-3.5 h-3.5" />} label="Delete" isDark={isDark} danger onClick={() => { deleteCollection(contextMenu.id); setContextMenu(null); }} />
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}

function ContextMenuButton({ icon, label, isDark, danger, onClick }: { icon: React.ReactNode; label: string; isDark: boolean; danger?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs transition-colors ${
        danger
          ? 'text-red-400 hover:bg-red-500/10'
          : isDark ? 'hover:bg-[#252a3a] text-gray-300' : 'hover:bg-gray-50 text-gray-600'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function HistorySidebar() {
  const { theme, history, clearHistory } = useStore();
  const isDark = theme === 'dark';

  return (
    <div className="flex-1 overflow-y-auto px-2 pt-3">
      <div className="flex items-center justify-between px-2 mb-2">
        <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          Recent Requests
        </span>
        <button
          onClick={clearHistory}
          className={`text-[10px] ${isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}
        >
          Clear All
        </button>
      </div>
      {history.map(entry => (
        <div
          key={entry.id}
          className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${isDark ? 'hover:bg-[#1e2233]' : 'hover:bg-gray-100'}`}
        >
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${methodBgColor(entry.method)}`}>
            {entry.method}
          </span>
          <div className="flex-1 min-w-0">
            <div className={`text-xs truncate ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {entry.url.replace(/^https?:\/\/[^/]+/, '')}
            </div>
            <div className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              {entry.response.status} · {entry.response.time}ms · {new Date(entry.timestamp).toLocaleTimeString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EnvironmentsSidebar() {
  const { theme, environments, activeEnvironmentId, setActiveEnvironment, addEnvironment, updateEnvironment, deleteEnvironment } = useStore();
  const isDark = theme === 'dark';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVarId, setEditVarId] = useState<string | null>(null);

  return (
    <div className="flex-1 overflow-y-auto px-2 pt-3">
      <div className="flex items-center justify-between px-2 mb-2">
        <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          Environments
        </span>
        <button
          onClick={() => addEnvironment('New Environment')}
          className={`text-xs flex items-center gap-1 ${isDark ? 'text-violet-400 hover:text-violet-300' : 'text-violet-600 hover:text-violet-500'}`}
        >
          <Plus className="w-3 h-3" /> Add
        </button>
      </div>

      {environments.map(env => (
        <div key={env.id} className={`mb-2 rounded-lg border overflow-hidden ${isDark ? 'border-[#2a2e3e]' : 'border-gray-200'}`}>
          <div
            onClick={() => setActiveEnvironment(env.id)}
            className={`flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors ${
              env.id === activeEnvironmentId
                ? isDark ? 'bg-violet-500/10 border-l-2 border-l-violet-500' : 'bg-violet-50 border-l-2 border-l-violet-500'
                : isDark ? 'hover:bg-[#1e2233]' : 'hover:bg-gray-50'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${env.id === activeEnvironmentId ? 'bg-emerald-400' : isDark ? 'bg-gray-600' : 'bg-gray-300'}`} />
            <span className={`text-xs font-medium flex-1 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
              {env.name}
            </span>
            <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              {env.variables.length} vars
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); deleteEnvironment(env.id); }}
              className={`p-1 rounded ${isDark ? 'hover:bg-[#252a3a] text-gray-500' : 'hover:bg-gray-200 text-gray-400'}`}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

          {env.id === activeEnvironmentId && (
            <div className={`px-3 py-2 border-t ${isDark ? 'border-[#2a2e3e] bg-[#0d1017]/50' : 'border-gray-100 bg-gray-50/50'}`}>
              {env.variables.map(v => (
                <div key={v.id} className="flex items-center gap-1 mb-1 last:mb-0">
                  {editingId === env.id && editVarId === v.id ? (
                    <>
                      <input
                        autoFocus
                        defaultValue={v.key}
                        onBlur={e => updateEnvironment(env.id, { variables: env.variables.map(vv => vv.id === v.id ? { ...vv, key: e.target.value } : vv) })}
                        className={`flex-1 px-1.5 py-1 rounded text-[11px] border outline-none font-mono ${isDark ? 'bg-[#1a1e2e] border-[#2a2e3e] text-gray-200' : 'bg-white border-gray-200 text-gray-800'}`}
                      />
                      <input
                        defaultValue={v.value}
                        onBlur={e => updateEnvironment(env.id, { variables: env.variables.map(vv => vv.id === v.id ? { ...vv, value: e.target.value } : vv) })}
                        className={`flex-1 px-1.5 py-1 rounded text-[11px] border outline-none font-mono ${isDark ? 'bg-[#1a1e2e] border-[#2a2e3e] text-gray-200' : 'bg-white border-gray-200 text-gray-800'}`}
                      />
                    </>
                  ) : (
                    <div
                      onClick={() => { setEditingId(env.id); setEditVarId(v.id); }}
                      className="flex items-center gap-1 w-full cursor-pointer"
                    >
                      <span className={`text-[11px] font-mono px-1 ${isDark ? 'text-violet-400' : 'text-violet-600'}`}>{v.key}</span>
                      <span className={`text-[11px] ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>=</span>
                      <span className={`text-[11px] font-mono px-1 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{v.value}</span>
                    </div>
                  )}
                </div>
              ))}
              <button
                onClick={() => updateEnvironment(env.id, { variables: [...env.variables, { id: Math.random().toString(36).substring(2, 11), key: 'NEW_VAR', value: '', enabled: true, description: '' }] })}
                className={`w-full mt-1 py-1 rounded text-[10px] font-medium border border-dashed transition-colors ${isDark ? 'border-[#2a2e3e] text-gray-500 hover:text-gray-300 hover:border-[#3a3f52]' : 'border-gray-300 text-gray-400 hover:text-gray-600 hover:border-gray-400'}`}
              >
                + Add Variable
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
