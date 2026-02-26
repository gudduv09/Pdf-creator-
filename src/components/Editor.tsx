import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, 
  Save, 
  Sparkles, 
  Layout, 
  Type, 
  Image as ImageIcon, 
  Download,
  Plus,
  Trash2,
  GripVertical,
  Eye,
  FileText
} from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { motion, AnimatePresence } from 'motion/react';
import { cn, type Book, type Page } from '../types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface EditorProps {
  bookId: string;
  onBack: () => void;
}

export default function Editor({ bookId, onBack }: EditorProps) {
  const [book, setBook] = useState<Book | null>(null);
  const [currentPage, setCurrentPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const editorRef = useRef<any>(null);

  useEffect(() => {
    fetchBook();
  }, [bookId]);

  const fetchBook = async () => {
    const res = await fetch(`/api/books/${bookId}`);
    const data = await res.json();
    setBook(data);
    if (data.pages && data.pages.length > 0) {
      setCurrentPage(data.pages[0]);
    } else {
      // Create first page if none exists
      handleCreatePage();
    }
    setLoading(false);
  };

  const handleCreatePage = async () => {
    const res = await fetch('/api/pages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        book_id: bookId,
        title: 'New Chapter',
        content: '',
        order_index: book?.pages?.length || 0
      })
    });
    const data = await res.json();
    fetchBook();
  };

  const handleSave = async () => {
    if (!currentPage) return;
    setSaving(true);
    await fetch(`/api/pages/${currentPage.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: currentPage.title,
        content: currentPage.content
      })
    });
    setSaving(false);
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt || !book) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/chapter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: book.title,
          chapterTitle: currentPage?.title || 'New Chapter',
          context: aiPrompt
        })
      });
      const data = await res.json();
      if (currentPage) {
        setCurrentPage({ ...currentPage, content: data.content });
      }
      setShowAiPanel(false);
      setAiPrompt('');
    } catch (error) {
      console.error(error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleExportPdf = async () => {
    if (!book) return;
    const doc = new jsPDF();
    
    // Cover Page
    doc.setFontSize(40);
    doc.text(book.title, 105, 100, { align: 'center' });
    doc.setFontSize(20);
    doc.text(`By ${book.author}`, 105, 120, { align: 'center' });
    
    // Pages
    for (const page of book.pages || []) {
      doc.addPage();
      doc.setFontSize(24);
      doc.text(page.title, 20, 30);
      doc.setFontSize(12);
      const splitText = doc.splitTextToSize(page.content.replace(/<[^>]*>/g, ''), 170);
      doc.text(splitText, 20, 50);
    }
    
    doc.save(`${book.title}.pdf`);
  };

  if (loading) return <div className="flex items-center justify-center h-full">Loading Editor...</div>;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Top Bar */}
      <header className="px-4 py-3 border-b border-neutral-100 flex items-center justify-between sticky top-0 bg-white z-30">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 text-neutral-600 hover:bg-neutral-100 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <div>
            <h2 className="text-sm font-bold text-neutral-900 line-clamp-1">{book?.title}</h2>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
              {saving ? 'Saving...' : 'All changes saved'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setPreviewMode(!previewMode)}
            className={cn(
              "p-2 rounded-full transition-colors",
              previewMode ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100"
            )}
          >
            <Eye size={20} />
          </button>
          <button 
            onClick={handleExportPdf}
            className="p-2 text-neutral-600 hover:bg-neutral-100 rounded-full"
          >
            <Download size={20} />
          </button>
          <button 
            onClick={handleSave}
            className="ml-2 px-4 py-2 bg-neutral-900 text-white text-xs font-bold rounded-full hover:bg-neutral-800 transition-all"
          >
            Save
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Page List (Mobile Hidden by default, but we'll show it as a drawer or side) */}
        {!previewMode && (
          <aside className="w-16 md:w-64 border-r border-neutral-100 flex flex-col bg-neutral-50/50">
            <div className="p-4 border-b border-neutral-100 flex items-center justify-between hidden md:flex">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Chapters</span>
              <button onClick={handleCreatePage} className="p-1 hover:bg-neutral-200 rounded text-neutral-600">
                <Plus size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 md:p-4 space-y-2">
              {book?.pages?.map((page, idx) => (
                <button
                  key={page.id}
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left",
                    currentPage?.id === page.id 
                      ? "bg-white shadow-sm border border-neutral-200 text-neutral-900" 
                      : "text-neutral-500 hover:bg-neutral-100"
                  )}
                >
                  <span className="text-[10px] font-bold text-neutral-300 w-4">{idx + 1}</span>
                  <span className="text-sm font-medium truncate hidden md:block">{page.title}</span>
                  <FileText size={16} className="md:hidden mx-auto" />
                </button>
              ))}
            </div>
          </aside>
        )}

        {/* Main Editor Area */}
        <main className="flex-1 overflow-y-auto bg-neutral-50/30 p-4 md:p-8">
          <div className={cn(
            "max-w-3xl mx-auto bg-white min-h-full shadow-sm border border-neutral-100 rounded-2xl p-6 md:p-12 transition-all",
            previewMode && "shadow-xl border-neutral-200"
          )}>
            {currentPage && (
              <>
                <input 
                  type="text"
                  value={currentPage.title}
                  onChange={(e) => setCurrentPage({ ...currentPage, title: e.target.value })}
                  placeholder="Chapter Title"
                  disabled={previewMode}
                  className="w-full text-3xl md:text-4xl font-serif font-bold border-none focus:ring-0 p-0 mb-8 placeholder:text-neutral-200"
                />
                {previewMode ? (
                  <div 
                    className="prose prose-neutral max-w-none text-lg leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: currentPage.content }}
                  />
                ) : (
                  <ReactQuill 
                    theme="snow"
                    value={currentPage.content}
                    onChange={(content) => setCurrentPage({ ...currentPage, content })}
                    modules={{
                      toolbar: [
                        [{ 'header': [1, 2, false] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        ['clean']
                      ],
                    }}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* AI Floating Button */}
      {!previewMode && (
        <button 
          onClick={() => setShowAiPanel(true)}
          className="fixed bottom-8 right-8 w-14 h-14 bg-emerald-600 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-40"
        >
          <Sparkles size={24} />
        </button>
      )}

      {/* AI Panel Modal */}
      <AnimatePresence>
        {showAiPanel && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4"
          >
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-neutral-100 flex items-center justify-between bg-emerald-50/50">
                <div className="flex items-center gap-2 text-emerald-700">
                  <Sparkles size={20} />
                  <h3 className="font-bold">AI Writing Assistant</h3>
                </div>
                <button onClick={() => setShowAiPanel(false)} className="text-neutral-400 hover:text-neutral-600">
                  <ChevronLeft className="rotate-270" size={24} />
                </button>
              </div>
              <div className="p-6">
                <p className="text-sm text-neutral-500 mb-4">
                  Describe what you want this chapter to be about. Lumina AI will generate a professional draft for you.
                </p>
                <textarea 
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. Write an introduction about the history of digital marketing and why it matters today..."
                  className="w-full h-32 p-4 bg-neutral-100 border-none rounded-2xl text-sm focus:ring-2 focus:ring-emerald-200 resize-none"
                />
                <button 
                  onClick={handleAiGenerate}
                  disabled={aiLoading || !aiPrompt}
                  className="w-full mt-6 py-4 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {aiLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Generating Magic...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      <span>Generate Content</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
