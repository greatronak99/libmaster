
import React, { useState, useEffect } from 'react';
import { Book, Language, Course } from '../types';

interface BookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Book, 'id'>) => void;
  initialData: Book | null;
}

const BookModal: React.FC<BookModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState<Omit<Book, 'id'>>({
    title: '',
    author: '',
    edition: '',
    isbn: '',
    publication: '',
    language: Language.English,
    category: '',
    course: Course.BA,
    volume: '',
    voucherDate: new Date().toISOString().split('T')[0],
    price: 0,
    remark: ''
  });

  useEffect(() => {
    if (initialData && isOpen) {
      // Ensure absolute synchronization with every single field
      setFormData({
        title: initialData.title || '',
        author: initialData.author || '',
        edition: initialData.edition || '',
        isbn: initialData.isbn || '',
        publication: initialData.publication || '',
        language: (initialData.language as Language) || Language.English,
        category: initialData.category || '',
        course: (initialData.course as Course) || Course.BA,
        volume: initialData.volume || '',
        voucherDate: initialData.voucherDate || new Date().toISOString().split('T')[0],
        price: Number(initialData.price) || 0,
        remark: initialData.remark || ''
      });
    } else if (isOpen) {
      // Reset form for fresh entry
      setFormData({
        title: '',
        author: '',
        edition: '',
        isbn: '',
        publication: '',
        language: Language.English,
        category: '',
        course: Course.BA,
        volume: '',
        voucherDate: new Date().toISOString().split('T')[0],
        price: 0,
        remark: ''
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.author || !formData.isbn) {
      alert('Missing required fields: Title, Author, and ISBN are mandatory.');
      return;
    }
    onSubmit(formData);
  };

  const inputClasses = "w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 text-sm";
  const labelClasses = "block text-[11px] font-bold text-slate-500 uppercase mb-1 tracking-wider";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
      
      {/* Modal Content */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] flex flex-col relative animate-in fade-in zoom-in duration-200 overflow-hidden border border-white/20">
        
        {/* Compact Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${initialData ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}>
              <i className={`fas ${initialData ? 'fa-edit' : 'fa-plus'} text-sm`}></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 leading-none">{initialData ? 'Update Record' : 'Create New Entry'}</h2>
              <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold tracking-widest">Digital Catalog System</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
            <i className="fas fa-times text-sm"></i>
          </button>
        </div>

        {/* Optimized Form Body - One Viewport, No Scroller */}
        <form onSubmit={handleSubmit} className="flex-1 p-6 bg-white overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
            
            {/* Row 1 */}
            <div className="md:col-span-2">
              <label className={labelClasses}>Book Title *</label>
              <input 
                type="text" 
                required
                className={inputClasses}
                placeholder="Full title of the book"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>
            <div>
              <label className={labelClasses}>Author Name *</label>
              <input 
                type="text" 
                required
                className={inputClasses}
                placeholder="Primary author"
                value={formData.author}
                onChange={(e) => setFormData({...formData, author: e.target.value})}
              />
            </div>

            {/* Row 2 */}
            <div>
              <label className={labelClasses}>ISBN / ID *</label>
              <input 
                type="text" 
                required
                className={inputClasses}
                placeholder="ISBN-13 or Identifier"
                value={formData.isbn}
                onChange={(e) => setFormData({...formData, isbn: e.target.value})}
              />
            </div>
            <div>
              <label className={labelClasses}>Edition</label>
              <input 
                type="text" 
                className={inputClasses}
                placeholder="e.g. 1st, 2024"
                value={formData.edition}
                onChange={(e) => setFormData({...formData, edition: e.target.value})}
              />
            </div>
            <div>
              <label className={labelClasses}>Publication</label>
              <input 
                type="text" 
                className={inputClasses}
                placeholder="Publisher name"
                value={formData.publication}
                onChange={(e) => setFormData({...formData, publication: e.target.value})}
              />
            </div>

            {/* Row 3 */}
            <div>
              <label className={labelClasses}>Language</label>
              <select 
                className={inputClasses}
                value={formData.language}
                onChange={(e) => setFormData({...formData, language: e.target.value as Language})}
              >
                <option value={Language.English}>English</option>
                <option value={Language.Hindi}>Hindi</option>
              </select>
            </div>
            <div>
              <label className={labelClasses}>Course</label>
              <select 
                className={inputClasses}
                value={formData.course}
                onChange={(e) => setFormData({...formData, course: e.target.value as Course})}
              >
                <option value={Course.BA}>BA</option>
                <option value={Course.BSc}>BSc</option>
                <option value={Course.EDU}>EDU</option>
              </select>
            </div>
            <div>
              <label className={labelClasses}>Category</label>
              <input 
                type="text" 
                className={inputClasses}
                placeholder="Subject category"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              />
            </div>

            {/* Row 4 */}
            <div>
              <label className={labelClasses}>Volume</label>
              <input 
                type="text" 
                className={inputClasses}
                placeholder="Vol Number"
                value={formData.volume}
                onChange={(e) => setFormData({...formData, volume: e.target.value})}
              />
            </div>
            <div>
              <label className={labelClasses}>Voucher Date</label>
              <input 
                type="date" 
                className={inputClasses}
                value={formData.voucherDate}
                onChange={(e) => setFormData({...formData, voucherDate: e.target.value})}
              />
            </div>
            <div>
              <label className={labelClasses}>Price (₹)</label>
              <input 
                type="number" 
                className={inputClasses}
                value={formData.price}
                onFocus={(e) => e.target.select()} // Instant clear on focus
                onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
              />
            </div>

            {/* Row 5 */}
            <div className="md:col-span-3">
              <label className={labelClasses}>Remarks</label>
              <textarea 
                className={`${inputClasses} h-12 resize-none`}
                placeholder="Additional notes..."
                value={formData.remark}
                onChange={(e) => setFormData({...formData, remark: e.target.value})}
              ></textarea>
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-4 flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button 
              type="button" 
              onClick={onClose}
              className="px-5 py-2 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-100 transition-colors uppercase tracking-widest"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className={`${initialData ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white px-10 py-2 rounded-lg text-xs font-bold shadow-lg transition-all transform active:scale-95 uppercase tracking-widest`}
            >
              {initialData ? 'Update Book' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookModal;
