
import React, { useState, useEffect, useMemo } from 'react';
import { Book, Language, Course } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import BookList from './components/BookList';
import Dashboard from './components/Dashboard';
import BookModal from './components/BookModal';
import ScriptPreview from './components/ScriptPreview';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'script'>('dashboard');
  const [books, setBooks] = useState<Book[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [webAppUrl, setWebAppUrl] = useState<string>(localStorage.getItem('lib_web_app_url') || '');
  const [isLoading, setIsLoading] = useState(false);

  // Robust mapping from Google Sheet format to App format
  const fetchBooks = async () => {
    if (!webAppUrl) return;
    setIsLoading(true);
    try {
      const response = await fetch(webAppUrl);
      const data = await response.json();
      if (Array.isArray(data)) {
        setBooks(data.map(item => ({
          id: String(item.id),
          title: item.BookTitle || item.title || '',
          author: item.AuthorName || item.author || '',
          edition: item.Edition || item.edition || '',
          isbn: item.ISBN || item.isbn || '',
          publication: item.Publication || item.publication || '',
          language: (item.Language || item.language) as Language,
          category: item.Category || item.category || '',
          course: (item.Course || item.course) as Course,
          volume: item.Volume || item.volume || '',
          voucherDate: (item.VoucherDate || item.voucherDate) ? new Date(item.VoucherDate || item.voucherDate).toISOString().split('T')[0] : '',
          price: Number(item.Price || item.price) || 0,
          remark: item.Remark || item.remark || ''
        })));
      }
    } catch (error) {
      console.error('Failed to fetch from Google Sheets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (webAppUrl) {
      fetchBooks();
    } else {
      // Mock data for initial view
      setBooks([
        { id: '1', title: 'Calculus Basics', author: 'R.K. Sharma', edition: '5th', isbn: '978-3-16', publication: 'Oxford', language: Language.English, category: 'Mathematics', course: Course.BSc, volume: '1', voucherDate: '2023-10-15', price: 450, remark: 'Reference copy' }
      ]);
    }
  }, [webAppUrl]);

  const filteredBooks = useMemo(() => {
    return books.filter(book => 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn.includes(searchQuery)
    );
  }, [books, searchQuery]);

  const handleAddBook = async (newBookData: Omit<Book, 'id'>) => {
    // Optimistic UI ID prediction
    const tempId = editingBook ? editingBook.id : String(books.length + 3); 
    const optimisticBook: Book = { ...newBookData, id: tempId };

    setIsModalOpen(false);
    const previousBooks = [...books];

    if (editingBook) {
      setBooks(prev => prev.map(b => b.id === editingBook.id ? optimisticBook : b));
    } else {
      setBooks(prev => [optimisticBook, ...prev]);
    }

    if (webAppUrl) {
      setIsLoading(true);
      try {
        const payload = {
          action: editingBook ? 'UPDATE' : 'CREATE',
          id: tempId,
          ...newBookData
        };

        fetch(webAppUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify(payload)
        }).then(() => {
          setIsLoading(false);
          // Silent refresh after background save
          setTimeout(fetchBooks, 2000);
        }).catch(() => {
          setIsLoading(false);
          setBooks(previousBooks);
          alert('Sync failed. Please check your internet connection.');
        });

      } catch (error) {
        setBooks(previousBooks);
        alert('Cloud sync operation failed.');
        setIsLoading(false);
      }
    }
    setEditingBook(null);
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this book?')) return;
    
    const previousBooks = [...books];
    setBooks(prev => prev.filter(b => b.id !== id));

    if (webAppUrl) {
      setIsLoading(true);
      try {
        fetch(webAppUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({ action: 'DELETE', id })
        }).then(() => {
          setIsLoading(false);
        }).catch(() => {
          setBooks(previousBooks);
          setIsLoading(false);
          alert('Delete failed on server.');
        });
      } catch (error) {
        setBooks(previousBooks);
        setIsLoading(false);
      }
    }
  };

  const handleExportPDF = () => {
    if (books.length === 0) {
      alert("No data available to export.");
      return;
    }

    const doc: any = new jsPDF('l', 'mm', 'a4');
    
    doc.setFontSize(22);
    doc.setTextColor(49, 46, 129);
    doc.text("LIBRARY INVENTORY REPORT", 148.5, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Total Records: ${books.length}`, 14, 28);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 283, 28, { align: 'right' });

    const tableColumn = [
      "Title", "Author", "ISBN", "Edition", "Pub.", "Lang", "Cat", "Course", "Price"
    ];
    
    const tableRows = books.map(book => [
      book.title,
      book.author,
      book.isbn,
      book.edition,
      book.publication,
      book.language,
      book.category,
      book.course,
      `INR ${book.price}`
    ]);

    doc.autoTable({
      startY: 32,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: { 
        fillColor: [79, 70, 229],
        textColor: 255, 
        fontSize: 10, 
        fontStyle: 'bold',
        halign: 'center'
      },
      styles: { 
        fontSize: 8, 
        cellPadding: 3,
        overflow: 'linebreak',
        font: 'helvetica'
      },
      columnStyles: {
        0: { cellWidth: 50 },
        1: { cellWidth: 40 },
        2: { cellWidth: 35 },
        8: { halign: 'right' }
      },
      margin: { top: 32, left: 14, right: 14, bottom: 20 },
      didDrawPage: (data: any) => {
        const str = "Page " + doc.internal.getNumberOfPages();
        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text(str, data.settings.margin.left, doc.internal.pageSize.height - 10);
        doc.text("LibMaster Pro", 283, doc.internal.pageSize.height - 10, { align: 'right' });
      }
    });

    doc.save(`Library_Data_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col min-w-0 h-screen">
        <Header 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
          onAddClick={() => { setEditingBook(null); setIsModalOpen(true); }}
          onExportPDF={handleExportPDF}
          onRefresh={fetchBooks}
          isUrlSet={!!webAppUrl}
        />
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          {isLoading && (
            <div className="fixed top-20 right-8 z-50 bg-indigo-600 text-white px-4 py-2 rounded-full text-xs font-bold animate-pulse shadow-lg flex items-center space-x-2">
              <i className="fas fa-sync-alt fa-spin"></i>
              <span>Cloud Sync Active...</span>
            </div>
          )}
          {activeTab === 'dashboard' && <Dashboard books={books} />}
          {activeTab === 'inventory' && (
            <BookList 
              books={filteredBooks} 
              onEdit={handleEdit} 
              onDelete={handleDelete} 
            />
          )}
          {activeTab === 'script' && (
            <ScriptPreview 
              webAppUrl={webAppUrl} 
              onUrlChange={(url) => {
                setWebAppUrl(url);
                localStorage.setItem('lib_web_app_url', url);
              }} 
              onRefresh={fetchBooks}
            />
          )}
        </div>
      </main>

      <BookModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingBook(null); }}
        onSubmit={handleAddBook}
        initialData={editingBook}
      />
    </div>
  );
};

export default App;
