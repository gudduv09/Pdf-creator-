import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Editor from './components/Editor';
import CreateBookModal from './components/CreateBookModal';
import { type User } from './types';
import { motion, AnimatePresence } from 'motion/react';

type View = 'auth' | 'dashboard' | 'editor';

export default function App() {
  const [view, setView] = useState<View>('auth');
  const [user, setUser] = useState<User | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Persistence check
  useEffect(() => {
    const savedUser = localStorage.getItem('lp_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setView('dashboard');
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('lp_user', JSON.stringify(userData));
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('lp_user');
    setView('auth');
  };

  const handleSelectBook = (bookId: string) => {
    setSelectedBookId(bookId);
    setView('editor');
  };

  const handleBookCreated = (bookId: string) => {
    setShowCreateModal(false);
    setSelectedBookId(bookId);
    setView('editor');
  };

  return (
    <div className="h-screen w-full max-w-md mx-auto bg-white shadow-2xl relative overflow-hidden flex flex-col border-x border-neutral-100">
      <AnimatePresence mode="wait">
        {view === 'auth' && (
          <motion.div 
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full"
          >
            <Auth onLogin={handleLogin} />
          </motion.div>
        )}

        {view === 'dashboard' && user && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="h-full"
          >
            <Dashboard 
              user={user} 
              onSelectBook={handleSelectBook} 
              onCreateBook={() => setShowCreateModal(true)}
              onLogout={handleLogout}
            />
          </motion.div>
        )}

        {view === 'editor' && selectedBookId && (
          <motion.div 
            key="editor"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="h-full"
          >
            <Editor 
              bookId={selectedBookId} 
              onBack={() => setView('dashboard')} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {showCreateModal && user && (
        <CreateBookModal 
          userId={user.id} 
          onClose={() => setShowCreateModal(false)} 
          onCreated={handleBookCreated}
        />
      )}

      {/* Mobile Frame Decoration (Optional for web preview) */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-neutral-900/5 z-50 pointer-events-none" />
    </div>
  );
}
