import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Sparkles, Book as BookIcon, ChevronRight } from 'lucide-react';
import { cn } from '../types';

interface CreateBookModalProps {
  userId: string;
  onClose: () => void;
  onCreated: (bookId: string) => void;
}

export default function CreateBookModal({ userId, onClose, onCreated }: CreateBookModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [useAi, setUseAi] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Create the book
      const bookRes = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, title, author })
      });
      const { id: bookId } = await bookRes.json();

      // 2. If AI is enabled, generate outline and pages
      if (useAi) {
        const outlineRes = await fetch('/api/ai/outline', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, niche })
        });
        const outline = await outlineRes.json();

        // Create pages from outline
        for (let i = 0; i < outline.chapters.length; i++) {
          const chapter = outline.chapters[i];
          await fetch('/api/pages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              book_id: bookId,
              title: chapter.title,
              content: `<p><em>Outline: ${chapter.description}</em></p>`,
              order_index: i
            })
          });
        }
      } else {
        // Create one empty page
        await fetch('/api/pages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            book_id: bookId,
            title: 'Introduction',
            content: '',
            order_index: 0
          })
        });
      }

      onCreated(bookId);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-lg rounded-[32px] overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-neutral-900">New Project</h2>
            <p className="text-sm text-neutral-500">Define your masterpiece</p>
          </div>
          <button onClick={onClose} className="p-2 bg-neutral-100 rounded-full text-neutral-500 hover:text-neutral-900 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleCreate} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 ml-1">Book Title</label>
              <input 
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Future of AI"
                className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:ring-2 focus:ring-neutral-200 outline-none transition-all"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 ml-1">Author Name</label>
              <input 
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your Name"
                className="w-full px-5 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:ring-2 focus:ring-neutral-200 outline-none transition-all"
                required
              />
            </div>

            <div 
              onClick={() => setUseAi(!useAi)}
              className={cn(
                "p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-4",
                useAi ? "border-emerald-500 bg-emerald-50/30" : "border-neutral-100 bg-neutral-50/50"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                useAi ? "bg-emerald-600 text-white" : "bg-neutral-200 text-neutral-400"
              )}>
                <Sparkles size={20} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className={cn("font-bold", useAi ? "text-emerald-900" : "text-neutral-700")}>AI Architect Mode</h3>
                  <div className={cn(
                    "w-10 h-5 rounded-full relative transition-all",
                    useAi ? "bg-emerald-600" : "bg-neutral-300"
                  )}>
                    <div className={cn(
                      "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                      useAi ? "right-1" : "left-1"
                    )} />
                  </div>
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  Gemini will automatically generate a professional outline and chapter structures based on your title.
                </p>
              </div>
            </div>

            {useAi && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="space-y-1"
              >
                <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 ml-1">Niche / Category</label>
                <input 
                  type="text"
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  placeholder="e.g. Self-help, Technology, Fiction"
                  className="w-full px-5 py-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  required
                />
              </motion.div>
            )}
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-neutral-900 text-white font-bold rounded-2xl shadow-xl hover:bg-neutral-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>{useAi ? 'AI is architecting...' : 'Creating...'}</span>
              </div>
            ) : (
              <>
                <span>Launch Project</span>
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
