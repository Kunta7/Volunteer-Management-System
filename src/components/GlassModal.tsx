import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface GlassModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string; // e.g., 'max-w-md', 'max-w-lg', 'max-w-2xl'
}

export default function GlassModal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg'
}: GlassModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop option overlay with blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-md"
          />

          {/* Modal content container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.2 }}
            className={`w-full ${maxWidth} relative glass-panel rounded-3xl shadow-2xl border border-white/60 overflow-hidden z-10 flex flex-col`}
          >
            {/* Elegant Header with Inner Border Glow */}
            <div className="p-6 border-b border-white/40 flex items-center justify-between bg-white/30 backdrop-blur-sm">
              <h3 className="font-extrabold text-[#2E7D32] text-lg tracking-tight font-sans">
                {title}
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 text-gray-500 hover:text-gray-900 font-bold border border-white/60 hover:border-white/90 rounded-xl cursor-pointer bg-white/50 backdrop-blur-sm transition-all shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content body wrapped in glass-card for consistent nesting design */}
            <div className="p-6 overflow-y-auto max-h-[80vh] text-left bg-white/10">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
