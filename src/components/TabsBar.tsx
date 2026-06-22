import { X, Plus } from 'lucide-react';
import { useStore } from '../store';
import { methodBgColor } from '../utils';

export default function TabsBar() {
  const { theme, openTabs, activeTabId, setActiveTab, closeTab, collections } = useStore();
  const isDark = theme === 'dark';

  const handleMiddleClick = (e: React.MouseEvent, tabId: string) => {
    if (e.button === 1) {
      e.preventDefault();
      closeTab(tabId);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, _tabId: string) => {
    e.preventDefault();
    // Context menu for tabs - could be expanded
  };

  return (
    <div className={`flex items-center h-9 border-b overflow-x-auto ${isDark ? 'bg-[#13161e] border-[#2a2e3e]' : 'bg-gray-50 border-gray-200'}`}>
      <div className="flex items-center min-w-0 flex-1">
        {openTabs.map(tab => {
          return (
            <div
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              onMouseDown={e => handleMiddleClick(e, tab.id)}
              onContextMenu={e => handleContextMenu(e, tab.id)}
              className={`group flex items-center gap-2 px-3 h-full border-r cursor-pointer transition-colors min-w-0 max-w-[180px] ${
                activeTabId === tab.id
                  ? isDark ? 'bg-[#1a1e2e] border-[#2a2e3e] text-gray-200' : 'bg-white border-gray-200 text-gray-800'
                  : isDark ? 'hover:bg-[#161a26] border-[#2a2e3e] text-gray-400' : 'hover:bg-gray-100 border-gray-200 text-gray-500'
              }`}
            >
              <span className={`text-[9px] font-bold px-1 py-0.5 rounded shrink-0 ${methodBgColor(tab.method)}`}>
                {tab.method}
              </span>
              <span className="text-xs truncate flex-1">{tab.name}</span>
              {tab.unsaved && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
              )}
              <button
                onClick={e => { e.stopPropagation(); closeTab(tab.id); }}
                className={`p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ${isDark ? 'hover:bg-[#252a3a] text-gray-400' : 'hover:bg-gray-200 text-gray-500'}`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
      {collections.length > 0 && (
        <button
          onClick={() => {
            const col = collections[0];
            if (col) {
              const store = useStore.getState();
              store.addRequest(col.id);
            }
          }}
          className={`p-2 shrink-0 transition-colors ${isDark ? 'hover:bg-[#1e2233] text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
