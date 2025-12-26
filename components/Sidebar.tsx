
import React from 'react';

interface SidebarProps {
  activeTab: 'dashboard' | 'inventory' | 'script';
  setActiveTab: (tab: 'dashboard' | 'inventory' | 'script') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
    { id: 'inventory', label: 'Book Inventory', icon: 'fa-book' },
    { id: 'script', label: 'Google Script Code', icon: 'fa-code' },
  ];

  return (
    <aside className="w-64 bg-indigo-900 text-white flex-shrink-0 hidden lg:flex flex-col h-full shadow-xl overflow-hidden">
      <div className="p-6 border-b border-indigo-800 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
            <i className="fas fa-university text-xl"></i>
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">LibMaster</h1>
            <p className="text-xs text-indigo-300">Management System</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto scrollbar-hide">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as any)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === item.id 
                ? 'bg-indigo-700 text-white shadow-lg font-bold' 
                : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
            }`}
          >
            <i className={`fas ${item.icon} w-5`}></i>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-indigo-800 flex-shrink-0">
        <div className="bg-indigo-800/50 rounded-xl p-4">
          <p className="text-xs text-indigo-300 mb-2">Logged in as</p>
          <div className="flex items-center space-x-3">
            <img src="https://picsum.photos/40/40" className="w-8 h-8 rounded-full border border-indigo-400" alt="Admin" />
            <span className="font-semibold text-sm">Librarian Admin</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
