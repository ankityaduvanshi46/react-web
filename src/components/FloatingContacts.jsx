import React, { useState } from 'react';
import { Phone, Mail, MessageCircle, ChevronUp, ChevronDown } from 'lucide-react';

export const FloatingContacts = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-40 flex flex-col items-end gap-2.5 select-none">
      {expanded && (
        <div className="flex flex-col items-end gap-2.5 animate-slideUp">
          <a
            href="mailto:vashudharar@gmail.com"
            className="flex items-center gap-2.5 py-2 px-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-lg transition-transform hover:scale-105 group"
            title="Email Resort"
          >
            <span className="text-xs font-semibold hidden sm:inline">vashudharar@gmail.com</span>
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <Mail className="w-4 h-4 text-white" />
            </div>
          </a>

          <a
            href="tel:+917310166562"
            className="flex items-center gap-2.5 py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg transition-transform hover:scale-105 group"
            title="Call Resort"
          >
            <span className="text-xs font-semibold hidden sm:inline">+91 7310166562</span>
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <Phone className="w-4 h-4 text-white" />
            </div>
          </a>

          <a
            href="https://wa.me/917310166562"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 py-2 px-3.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-full shadow-lg transition-transform hover:scale-105 group"
            title="Chat on WhatsApp"
          >
            <span className="text-xs font-semibold hidden sm:inline">WhatsApp Us</span>
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-white" />
            </div>
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 p-3.5 sm:px-4 sm:py-3 bg-resort-600 hover:bg-resort-700 text-white rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95 border-2 border-white/80"
        aria-label="Contact quick options"
      >
        <div className="flex items-center gap-1.5">
          <MessageCircle className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">
            Quick Contact
          </span>
        </div>
        {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
      </button>
    </div>
  );
};
