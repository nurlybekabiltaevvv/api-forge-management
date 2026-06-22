import { useState, useEffect, useCallback } from 'react';
import { Zap, Search, Share2, Settings, Moon, Sun, ChevronDown, User, LogOut, Keyboard } from 'lucide-react';
import { useStore } from '../store';
import type { ViewType } from '../types';

const navItems: { key: ViewType; label: string; badge?: number }[] = [
  { key: 'collections', label: 'Collections' },
  { key: 'history', label: 'History' },
  { key: 'environments', label: 'Environments' },
  { key: 'documentation', label: 'Documentation' },
  { key: 'team', label: 'Team', badge: 3 },
];

export default function TopNav() {
  const { theme, toggleTheme, activeView, setActiveView, showSearch, setShowSearch, searchQuery, setSearchQuery } = useStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);
  const isDark = theme === 'dark';

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setShowSearch(!showSearch);
    }
  }, [showSearch, setShowSearch]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <nav className={`h-[52px] flex items-center px-3 gap-1 border-b select-none shrink-0 ${isDark ? 'bg-[#13161e] border-[#2a2e3e] text-gray-200' : 'bg-white border-gray-200 text-gray-800'}`}>
      {/* Logo */}
      <div className="flex items-center gap-2 mr-2">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
          <Zap className="w-4 h-4 text-white" fill="white" />
        </div>
        <span className={`font-bold text-sm tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
          API Forge
        </span>
      </div>

      {/* Workspace Dropdown */}
      <div className="relative ml-1">
        <button
          onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${isDark ? 'hover:bg-[#1e2233] text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
        >
          <span>My Workspace</span>
          <ChevronDown className="w-3 h-3" />
        </button>
        {showWorkspaceMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowWorkspaceMenu(false)} />
            <div className={`absolute top-full left-0 mt-1 w-56 rounded-lg shadow-xl border z-50 py-1 ${isDark ? 'bg-[#1e2233] border-[#2a2e3e]' : 'bg-white border-gray-200'}`}>
              <div className={`px-3 py-2 text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Workspaces</div>
              {['My Workspace', 'Team Workspace', 'Client Project'].map(ws => (
                <button key={ws} className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${isDark ? 'hover:bg-[#252a3a] text-gray-200' : 'hover:bg-gray-50 text-gray-700'}`}>
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  {ws}
                </button>
              ))}
              <div className={`border-t my-1 ${isDark ? 'border-[#2a2e3e]' : 'border-gray-100'}`} />
              <button className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 text-violet-400 hover:${isDark ? 'bg-[#252a3a]' : 'bg-gray-50'}`}>
                + Create Workspace
              </button>
            </div>
          </>
        )}
      </div>

      {/* Divider */}
      <div className={`w-px h-5 mx-2 ${isDark ? 'bg-[#2a2e3e]' : 'bg-gray-200'}`} />

      {/* Navigation Tabs */}
      <div className="flex items-center gap-0.5">
        {navItems.map(item => (
          <button
            key={item.key}
            onClick={() => setActiveView(item.key)}
            className={`relative px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 ${
              activeView === item.key
                ? isDark
                  ? 'bg-[#252a3a] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-900 shadow-sm'
                : isDark
                  ? 'text-gray-400 hover:text-gray-200 hover:bg-[#1a1e2e]'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {item.label}
              {item.badge && (
                <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-violet-500 text-[9px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </span>
            {activeView === item.key && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-violet-500" />
            )}
          </button>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Search */}
      <div className="relative">
        <button
          onClick={() => setShowSearch(!showSearch)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs border transition-colors ${isDark ? 'bg-[#1a1e2e] border-[#2a2e3e] text-gray-400 hover:border-[#3a3f52]' : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'}`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
          <kbd className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${isDark ? 'bg-[#252a3a] text-gray-500' : 'bg-gray-200 text-gray-400'}`}>
            ⌘K
          </kbd>
        </button>
        {showSearch && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowSearch(false)} />
            <div className={`absolute right-0 top-full mt-2 w-[420px] rounded-xl shadow-2xl border z-50 overflow-hidden ${isDark ? 'bg-[#1a1e2e] border-[#2a2e3e]' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-2 px-4 py-3">
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search requests, collections, environments..."
                  className={`flex-1 bg-transparent text-sm outline-none ${isDark ? 'text-gray-200 placeholder-gray-500' : 'text-gray-800 placeholder-gray-400'}`}
                />
                <Keyboard className="w-3 h-3 text-gray-500" />
              </div>
              <div className={`border-t ${isDark ? 'border-[#2a2e3e]' : 'border-gray-100'}`}>
                <div className={`px-4 py-6 text-center text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  Type to search across all your requests and collections
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Share */}
      <button className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${isDark ? 'border-violet-500/40 text-violet-400 hover:bg-violet-500/10' : 'border-violet-300 text-violet-600 hover:bg-violet-50'}`}>
        <Share2 className="w-3.5 h-3.5" />
        Share
      </button>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className={`p-2 rounded-md transition-colors ${isDark ? 'hover:bg-[#1e2233] text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* Settings */}
      <button className={`p-2 rounded-md transition-colors ${isDark ? 'hover:bg-[#1e2233] text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
        <Settings className="w-4 h-4" />
      </button>

      {/* Avatar */}
      <div className="relative ml-1">
        <button
          onClick={() => setShowUserMenu(!showUserMenu)}
          className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-violet-500/20"
        >
          JD
        </button>
        {showUserMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
            <div className={`absolute right-0 top-full mt-1 w-52 rounded-lg shadow-xl border z-50 py-1 ${isDark ? 'bg-[#1e2233] border-[#2a2e3e]' : 'bg-white border-gray-200'}`}>
              <div className={`px-3 py-2 border-b ${isDark ? 'border-[#2a2e3e]' : 'border-gray-100'}`}>
                <div className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>John Doe</div>
                <div className={`text-[11px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>john@example.com</div>
              </div>
              {['Profile', 'Preferences', 'Keyboard Shortcuts', 'Account Settings'].map(item => (
                <button key={item} className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${isDark ? 'hover:bg-[#252a3a] text-gray-300' : 'hover:bg-gray-50 text-gray-600'}`}>
                  <User className="w-3.5 h-3.5" />
                  {item}
                </button>
              ))}
              <div className={`border-t my-1 ${isDark ? 'border-[#2a2e3e]' : 'border-gray-100'}`} />
              <button className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 text-red-400 hover:${isDark ? 'bg-[#252a3a]' : 'bg-gray-50'}`}>
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
