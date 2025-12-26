
import React, { useState } from 'react';

interface ScriptPreviewProps {
  webAppUrl: string;
  onUrlChange: (url: string) => void;
  onRefresh: () => Promise<void>;
}

const ScriptPreview: React.FC<ScriptPreviewProps> = ({ webAppUrl, onUrlChange, onRefresh }) => {
  const [copied, setCopied] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{ text: string, type: 'success' | 'error' | null }>({ text: '', type: null });

  const gasCode = `/**
 * LibMaster Pro - Google Sheets Database Script
 * 1. Open your sheet -> Extensions -> Apps Script
 * 2. Paste this code and save.
 * 3. Deploy -> New Deployment -> Web App (Execute as: Me, Access: Anyone)
 * 4. Copy the Web App URL and paste it in the dashboard.
 */

const SHEET_NAME = 'LibraryData';

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  // Check if headers already exist (Row 2)
  const headerCheck = sheet.getRange(2, 1).getValue();
  
  if (!headerCheck) {
    // Only set header row if empty to prevent overwriting
    sheet.getRange("A1:L1").merge().setValue("LIBRARY MANAGEMENT SYSTEM")
      .setFontSize(16).setFontWeight("bold").setHorizontalAlignment("center")
      .setBackground("#312e81").setFontColor("white");

    const headers = ['Book Title', 'Author Name', 'Edition', 'ISBN', 'Publication', 'Language', 'Category', 'Course', 'Volume', 'Voucher Date', 'Price', 'Remark'];
    sheet.getRange(2, 1, 1, headers.length).setValues([headers])
      .setFontWeight("bold").setBackground("#4f46e5").setFontColor("white").setHorizontalAlignment("center");
    
    sheet.setFrozenRows(2);
    sheet.setRowHeight(1, 40);
    
    // Validations & Formats (Applied only once)
    sheet.getRange("F3:F1000").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Hindi', 'English']).build());
    sheet.getRange("H3:H1000").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['BA', 'BSc', 'EDU']).build());
    sheet.getRange("J3:J1000").setNumberFormat("dd/mm/yyyy");
    sheet.getRange("K3:K1000").setNumberFormat('"₹" #,##0.00');
    
    sheet.getRange("A3:L1000").applyRowBanding(SpreadsheetApp.BandingTheme.INDIGO, true, false);
    sheet.autoResizeColumns(1, 12);
  }
}

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) return ContentService.createTextOutput(JSON.stringify([])).setMimeType(ContentService.MimeType.JSON);
  
  const data = sheet.getDataRange().getValues();
  if (data.length < 3) return ContentService.createTextOutput(JSON.stringify([])).setMimeType(ContentService.MimeType.JSON);
  
  const headers = data[1]; // Row 2
  const rows = data.slice(2); // From Row 3 onwards
  
  const result = rows.map((row, i) => {
    // Ensure we skip empty rows
    if (!row[0] && !row[1]) return null;
    
    let obj = { id: i + 3 }; 
    headers.forEach((h, j) => {
      const key = h.toString().replace(/\\s+/g, '');
      if (key) obj[key] = row[j];
    });
    return obj;
  }).filter(r => r !== null);
  
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const p = JSON.parse(e.postData.contents);
  
  if (p.action === 'INITIALIZE') {
    setupSheet();
    return ContentService.createTextOutput(JSON.stringify({status: "success", message: "Database Ready"})).setMimeType(ContentService.MimeType.JSON);
  }

  const sheet = ss.getSheetByName(SHEET_NAME);
  const rowData = [p.title, p.author, p.edition, p.isbn, p.publication, p.language, p.category, p.course, p.volume, p.voucherDate, p.price, p.remark];

  if (p.action === 'CREATE') {
    sheet.appendRow(rowData);
  } else if (p.action === 'UPDATE') {
    sheet.getRange(p.id, 1, 1, rowData.length).setValues([rowData]);
  } else if (p.action === 'DELETE') {
    sheet.deleteRow(p.id);
  }

  return ContentService.createTextOutput(JSON.stringify({status: "ok"})).setMimeType(ContentService.MimeType.JSON);
}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(gasCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSyncCloud = async () => {
    if (!webAppUrl) {
      setSyncMessage({ text: 'Please enter a valid Web App URL first.', type: 'error' });
      return;
    }

    setIsSyncing(true);
    setSyncMessage({ text: '', type: null });

    try {
      await fetch(webAppUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ action: 'INITIALIZE' }),
      });

      // After initialization, give Google a moment then refresh data
      setTimeout(async () => {
        await onRefresh();
        setIsSyncing(false);
        setSyncMessage({ text: 'Connected! Existing data imported successfully.', type: 'success' });
      }, 2000);

    } catch (error) {
      setIsSyncing(false);
      setSyncMessage({ text: 'Connection failed. Check your URL.', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
          <i className="fas fa-link text-indigo-500 mr-2"></i>
          Connect Database
        </h2>
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Google Apps Script Web App URL</label>
              <input 
                type="text"
                placeholder="https://script.google.com/macros/s/..."
                className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-900 text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm placeholder:text-slate-500 shadow-inner"
                value={webAppUrl}
                onChange={(e) => onUrlChange(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <div className={`px-4 py-3 rounded-xl text-sm font-bold flex items-center space-x-2 transition-all ${webAppUrl ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100' : 'bg-slate-100 text-slate-400 border border-slate-200'}`}>
                <i className={`fas ${webAppUrl ? 'fa-check-circle' : 'fa-circle-notch animate-spin'}`}></i>
                <span>{webAppUrl ? 'URL Entered' : 'Waiting for URL'}</span>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button 
              onClick={handleSyncCloud}
              disabled={!webAppUrl || isSyncing}
              className={`flex items-center space-x-2 px-8 py-3 rounded-xl font-bold transition-all transform active:scale-95 shadow-lg ${
                !webAppUrl || isSyncing 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
              }`}
            >
              {isSyncing ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <i className="fas fa-cloud-upload-alt"></i>
              )}
              <span>{isSyncing ? 'Connecting...' : 'Sync to Google Cloud'}</span>
            </button>
            
            {syncMessage.text && (
              <div className={`mt-4 flex items-center space-x-2 text-sm font-medium animate-in fade-in slide-in-from-top-2 ${
                syncMessage.type === 'success' ? 'text-emerald-600' : 'text-rose-600'
              }`}>
                <i className={`fas ${syncMessage.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                <span>{syncMessage.text}</span>
              </div>
            )}
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-sm text-indigo-800 flex items-start space-x-3">
            <i className="fas fa-shield-alt mt-0.5 text-indigo-500"></i>
            <p>
              <strong>Data Protection Active:</strong> Syncing will not delete any existing data in your sheet. It only sets up the columns if they are missing and imports your records into this dashboard.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8 border-b border-slate-200 flex justify-between items-center bg-white">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Apps Script Code</h2>
            <p className="text-sm text-slate-500 mt-1">Copy this code to your Google Sheet editor.</p>
          </div>
          <button 
            onClick={handleCopy}
            className={`px-6 py-2.5 rounded-xl font-bold transition-all transform active:scale-95 shadow-md ${copied ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'}`}
          >
            <i className={`fas ${copied ? 'fa-check' : 'fa-copy'} mr-2`}></i>
            {copied ? 'Copied' : 'Copy Script'}
          </button>
        </div>
        <div className="p-8 bg-slate-900 overflow-x-auto relative group">
          <div className="absolute top-4 right-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest opacity-40 group-hover:opacity-100 transition-opacity">javascript (apps script)</div>
          <pre className="text-white font-mono text-xs leading-relaxed selection:bg-indigo-500/30">
            {gasCode}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default ScriptPreview;
