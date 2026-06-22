import { useEffect, useRef, useState, useCallback } from 'react';
import { Toaster } from 'react-hot-toast';
import { useStore } from './store';
import TopNav from './components/TopNav';
import Sidebar from './components/Sidebar';
import TabsBar from './components/TabsBar';
import RequestBuilder from './components/RequestBuilder';
import ResponsePanel from './components/ResponsePanel';
import DocumentationView from './components/DocumentationView';
import TeamView from './components/TeamView';

function ResizableLayout({
  sidebar,
  main,
}: {
  sidebar: React.ReactNode;
  main: React.ReactNode;
}) {
  const { theme, sidebarCollapsed, toggleSidebar } = useStore();
  const isDark = theme === 'dark';
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const newWidth = e.clientX - containerRect.left;
      setSidebarWidth(Math.max(200, Math.min(400, newWidth)));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = isResizing ? 'col-resize' : '';
    document.body.style.userSelect = isResizing ? 'none' : '';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  return (
    <div ref={containerRef} className="flex flex-1 overflow-hidden">
      {/* Sidebar */}
      <div
        style={{ width: sidebarCollapsed ? 48 : sidebarWidth, minWidth: sidebarCollapsed ? 48 : 200, maxWidth: sidebarCollapsed ? 48 : 400 }}
        className="shrink-0 transition-[width] duration-150"
      >
        {sidebar}
      </div>

      {/* Resize Handle */}
      {!sidebarCollapsed && (
        <div
          onMouseDown={handleMouseDown}
          className={`w-[3px] shrink-0 cursor-col-resize transition-colors hover:bg-violet-500/50 active:bg-violet-500 ${isDark ? 'bg-[#2a2e3e]' : 'bg-gray-200'}`}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 overflow-hidden">
        {main}
      </div>

      {/* Collapse Toggle */}
      {sidebarCollapsed && (
        <div className="absolute" style={{ left: 48 }}>
          <button onClick={toggleSidebar} className="hidden" />
        </div>
      )}
    </div>
  );
}

function VerticalResizable({ top, bottom }: { top: React.ReactNode; bottom: React.ReactNode }) {
  const { theme } = useStore();
  const isDark = theme === 'dark';
  const [topHeight, setTopHeight] = useState(50);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const percentage = ((e.clientY - containerRect.top) / containerRect.height) * 100;
      setTopHeight(Math.max(15, Math.min(85, percentage)));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = isResizing ? 'row-resize' : '';
    document.body.style.userSelect = isResizing ? 'none' : '';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  return (
    <div ref={containerRef} className="flex flex-col flex-1 overflow-hidden">
      <div style={{ height: `${topHeight}%` }} className="overflow-hidden min-h-[100px]">
        {top}
      </div>
      <div
        onMouseDown={handleMouseDown}
        className={`h-[3px] shrink-0 cursor-row-resize transition-colors hover:bg-violet-500/50 active:bg-violet-500 ${isDark ? 'bg-[#2a2e3e]' : 'bg-gray-200'}`}
      />
      <div style={{ height: `${100 - topHeight}%` }} className="overflow-hidden min-h-[80px]">
        {bottom}
      </div>
    </div>
  );
}

export default function App() {
  const { theme, activeView, activeTabId } = useStore();
  const isDark = theme === 'dark';

  useEffect(() => {
    document.documentElement.className = isDark ? 'dark' : '';
    document.body.style.backgroundColor = isDark ? '#0d1017' : '#f8f9fb';
    document.body.style.color = isDark ? '#e4e7ef' : '#1a1d27';
  }, [isDark]);

  const isMainView = activeView === 'collections' || activeView === 'history' || activeView === 'environments';

  return (
    <div className={`h-screen flex flex-col overflow-hidden ${isDark ? 'bg-[#0d1017] text-gray-200' : 'bg-[#f8f9fb] text-gray-800'}`}>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: isDark ? '#1e2233' : '#ffffff',
            color: isDark ? '#e4e7ef' : '#1a1d27',
            border: isDark ? '1px solid #2a2e3e' : '1px solid #e2e5ed',
            borderRadius: '12px',
            fontSize: '13px',
          },
        }}
      />

      <TopNav />

      <div className="flex-1 flex overflow-hidden">
        {isMainView ? (
          <ResizableLayout
            sidebar={<Sidebar />}
            main={
              <div className="flex flex-col h-full">
                <TabsBar />
                {activeTabId ? (
                  <VerticalResizable
                    top={<RequestBuilder />}
                    bottom={<ResponsePanel />}
                  />
                ) : (
                  <RequestBuilder />
                )}
              </div>
            }
          />
        ) : activeView === 'documentation' ? (
          <DocumentationView />
        ) : activeView === 'team' ? (
          <TeamView />
        ) : null}
      </div>

      {/* Status Bar */}
      <div className={`h-6 flex items-center px-3 border-t text-[10px] shrink-0 ${isDark ? 'bg-[#0a0c12] border-[#1e2233] text-gray-500' : 'bg-white border-gray-200 text-gray-400'}`}>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Ready</span>
        </div>
        <div className={`w-px h-3 mx-2 ${isDark ? 'bg-[#2a2e3e]' : 'bg-gray-200'}`} />
        <span>HTTP</span>
        <div className={`w-px h-3 mx-2 ${isDark ? 'bg-[#2a2e3e]' : 'bg-gray-200'}`} />
        <span>API Forge v1.0.0</span>
        <div className="flex-1" />
        <span>Ln 1, Col 1</span>
        <div className={`w-px h-3 mx-2 ${isDark ? 'bg-[#2a2e3e]' : 'bg-gray-200'}`} />
        <span>UTF-8</span>
        <div className={`w-px h-3 mx-2 ${isDark ? 'bg-[#2a2e3e]' : 'bg-gray-200'}`} />
        <span>JSON</span>
      </div>
    </div>
  );
}
