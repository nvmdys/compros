/**
 * Widget Chatbot AI — floating chat di pojok kanan bawah.
 * Frontend → Supabase Edge Function (chat-ai) → GROQ API (Llama 3.1).
 * API key aman di server, frontend hanya panggil Edge Function.
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'init-1', sender: 'bot', text: 'Halo! Saya asisten AI Garuda Farm. Ada yang bisa saya bantu?' },
  ]);

  // Auto-scroll ke pesan terbaru
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Kirim pesan ke Edge Function + tampilkan balasan AI
  async function sendMessage() {
    if (!input.trim() || isLoading) return;
    const pesanUser = input.trim();

    setMessages((prev) => [...prev, { id: Date.now().toString(), sender: 'user', text: pesanUser }]);
    setInput('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('chat-ai', {
        body: {
          messages: [
            ...messages.map((msg) => ({ role: msg.sender === 'user' ? 'user' : 'assistant', content: msg.text })),
            { role: 'user', content: pesanUser },
          ],
        },
      });
      if (error) throw error;

      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), sender: 'bot', text: data?.reply || 'Maaf, saya tidak memiliki jawaban.' },
      ]);
    } catch (err) {
      console.error('[ChatBot] Error:', err);
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), sender: 'bot', text: 'Terjadi kesalahan. Silakan coba lagi nanti.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {/* Panel Chat */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed bottom-24 right-4 sm:right-6 w-[420px] max-w-[calc(100vw-2rem)] bg-white rounded-apple-lg shadow-2xl border border-gray-200 overflow-hidden z-50 flex flex-col"
            style={{ height: '520px' }}
          >
            {/* Header */}
            <div className="bg-accent text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  <Bot size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">Garuda Farm</p>
                  <p className="text-white/70 text-xs">Asisten AI</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white transition-colors" aria-label="Tutup chat">
                <X size={20} />
              </button>
            </div>

            {/* Pesan */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.sender === 'bot' && (
                    <div className="w-7 h-7 bg-red-50 rounded-full flex items-center justify-center shrink-0">
                      <Bot size={14} className="text-accent" />
                    </div>
                  )}
                  <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === 'user' ? 'bg-accent text-white rounded-br-md' : 'bg-gray-100 text-gray-700 rounded-bl-md'
                  }`}>
                    {msg.text}
                  </div>
                  {msg.sender === 'user' && (
                    <div className="w-7 h-7 bg-accent rounded-full flex items-center justify-center shrink-0">
                      <User size={14} className="text-white" />
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-2 justify-start">
                  <div className="w-7 h-7 bg-red-50 rounded-full flex items-center justify-center shrink-0">
                    <Bot size={14} className="text-accent" />
                  </div>
                  <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-gray-400">Mengetik...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-gray-100 p-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Ketik pesan..."
                  disabled={isLoading}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:border-accent focus:ring-1 focus:ring-accent/20 outline-none text-sm disabled:opacity-50"
                />
                <button
                  onClick={sendMessage}
                  disabled={isLoading || !input.trim()}
                  className="w-10 h-10 bg-accent text-white rounded-xl flex items-center justify-center hover:bg-accent-hover transition-colors shrink-0 disabled:opacity-50"
                  aria-label="Kirim pesan"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-4 sm:right-6 w-14 h-14 bg-accent text-white rounded-full shadow-lg shadow-red-300/50 flex items-center justify-center hover:bg-accent-hover transition-colors z-50"
        aria-label={isOpen ? 'Tutup chat' : 'Buka chat AI'}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>
    </>
  );
}
