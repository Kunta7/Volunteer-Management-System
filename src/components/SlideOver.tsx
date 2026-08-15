import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface SlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function SlideOver({
  isOpen,
  onClose,
  title,
  children
}: SlideOverProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Blur Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
          />

          {/* Sliding Sheet Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="relative w-full max-w-lg bg-white border-l border-gray-150 shadow-2xl flex flex-col h-screen z-10 overflow-hidden"
          >
            {/* Elegant Header with Subtle Top Border Accent */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 backdrop-blur-sm shrink-0">
              <div>
                <h3 className="font-extrabold text-[#2E7D32] text-md uppercase tracking-wider font-sans">
                  {title}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-gray-500 hover:text-gray-900 font-bold border border-gray-200 hover:bg-gray-100 rounded-xl cursor-pointer transition-all shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Form Content */}
            <div className="flex-1 overflow-y-auto p-6 text-left bg-white font-sans">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
