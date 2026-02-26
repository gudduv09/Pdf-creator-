import React, { useState, useEffect } from 'react';
import { 
  Book as BookIcon, 
  Plus, 
  Settings, 
  Search, 
  MoreVertical, 
  FileText, 
  Sparkles,
  ChevronRight,
  Clock,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, type Book, type User } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface DashboardProps {
  user: User;
  onSelectBook: (bookId: string) => void;
  onCreateBook: () => void;
  onLogout: () => void;
}

export default function Dashboard({ user, onSelectBook, onCreateBook, onLogout }: DashboardProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetch(`/api/books?userId=${user.id}`)
      .then(res => res.json())
      .then(data => {
        setBooks(data);
        setLoading(false);
      });
  }, [user.id]);

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-neutral-50 pb-20">
      {/* Header */}
      <header className="px-6 pt-8 pb-4 bg-white border-b border-neutral-100 sticky top-0 z-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">LuminaPress</h1>
            <p className="text-sm text-neutral-500">Welcome back, {user.name.split(' ')[0]}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">Credits</span>
              <div className="flex items-center gap-1 text-emerald-600 font-bold">
                <Sparkles size={14} />
                <span>{user.ai_credits}</span>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-colors"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
          <input 
            type="text"
            placeholder="Search your library..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-neutral-100 border-none rounded-2xl text-sm focus:ring-2 focus:ring-neutral-200 transition-all"
          />
        </div>
      </header>

      <main className="flex-1 px-6 pt-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-neutral-800">My Library</h2>
          <span className="text-sm text-neutral-500">{filteredBooks.length} books</span>
        </div>

        {loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-neutral-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredBooks.map((book) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => onSelectBook(book.id)}
                className="group relative bg-white p-4 rounded-2xl border border-neutral-100 shadow-sm hover:shadow-md transition-all cursor-pointer flex gap-4"
              >
                <div className="w-20 h-28 bg-neutral-100 rounded-lg flex items-center justify-center overflow-hidden border border-neutral-200 shrink-0">
                  {book.cover_image ? (
                    <img src={book.cover_image} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookIcon className="text-neutral-300" size={32} />
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <h3 className="font-bold text-neutral-900 group-hover:text-neutral-700 transition-colors line-clamp-1">
                      {book.title}
                    </h3>
                    <p className="text-sm text-neutral-500 italic">{book.author}</p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-neutral-400 font-medium">
                    <div className="flex items-center gap-1">
                      <Clock size={12} />
                      <span>{formatDistanceToNow(new Date(book.updated_at))} ago</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText size={12} />
                      <span>Draft</span>
                    </div>
                  </div>
                </div>
                <button className="p-2 text-neutral-400 hover:text-neutral-600">
                  <MoreVertical size={18} />
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
              <BookIcon className="text-neutral-300" size={40} />
            </div>
            <h3 className="text-lg font-semibold text-neutral-800">No books yet</h3>
            <p className="text-sm text-neutral-500 max-w-[200px] mt-2">
              Start your journey by creating your first professional eBook.
            </p>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <button 
        onClick={onCreateBook}
        className="fixed bottom-24 right-6 w-14 h-14 bg-neutral-900 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-30"
      >
        <Plus size={28} />
      </button>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-100 px-8 py-4 flex justify-between items-center z-30">
        <button className="flex flex-col items-center gap-1 text-neutral-900">
          <BookIcon size={24} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Library</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-neutral-400 hover:text-neutral-600 transition-colors">
          <Sparkles size={24} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">AI Lab</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-neutral-400 hover:text-neutral-600 transition-colors">
          <Settings size={24} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Settings</span>
        </button>
      </nav>
    </div>
  );
}
