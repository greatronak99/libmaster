
import React from 'react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onAddClick: () => void;
  onExportPDF: () => void;
  onRefresh: () => void;
  isUrlSet: boolean;
}

const Header: React.FC<HeaderProps> = ({ searchQuery, setSearchQuery, onAddClick, onExportPDF, onRefresh, isUrlSet }) => {
  return (
    <header className="bg-white h-16 border-b border-slate-200 px-4 md:px-8 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center bg-slate-100 rounded-lg px-3 py-1.5 w-full max-w-md group focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
        <i className="fas fa-search text-slate-400 group-focus-within:text-indigo-500 mr-2"></i>
        <input 
          type="text" 
          placeholder="Search by title, author, or ISBN..."
          className="bg-transparent border-none focus:outline-none w-full text-sm placeholder:text-slate-400 text-slate-900"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="flex items-center space-x-3">
        <button 
          onClick={onRefresh}
          disabled={!isUrlSet}
          title={isUrlSet ? "Refresh from Google Sheets" : "Connect URL in Script tab first"}
          className={`flex items-center justify-center w-10 h-10 rounded-lg transition-all border ${
            isUrlSet 
              ? 'text-indigo-600 bg-white border-slate-200 hover:bg-slate-50 hover:border-indigo-300' 
              : 'text-slate-300 bg-slate-50 border-slate-100 cursor-not-allowed'
          }`}
        >
          <i className="fas fa-sync-alt"></i>
        </button>

        <button 
          onClick={onExportPDF}
          className="hidden md:flex items-center space-x-2 text-indigo-600 hover:text-indigo-700 font-bold text-sm bg-indigo-50 px-3 py-2 rounded-lg transition-colors border border-indigo-100"
        >
          <i className="fas fa-file-pdf"></i>
          <span>Export PDF</span>
        </button>

        <button 
          onClick={onAddClick}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center space-x-2 shadow-md hover:shadow-lg transition-all transform active:scale-95"
        >
          <i className="fas fa-plus"></i>
          <span className="hidden sm:inline">Add New Book</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
