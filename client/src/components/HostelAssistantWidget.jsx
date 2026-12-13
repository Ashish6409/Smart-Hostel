import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  RotateCcw,
  MessageSquare
} from 'lucide-react';
import api from '../services/api';

export default function HostelAssistantWidget({ currentUser }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (currentUser) {
      setMessages([
        {
          id: 'welcome',
          sender: 'assistant',
          text: `Hello **${currentUser.name || 'Resident'}**. Ask about your room assignment, mess schedule, fee ledger, active complaints, or gate pass rules.`,
          source: 'Campus Desk',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [currentUser]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages]);

  const quickPrompts = [
    { label: 'Curfew hours', text: 'What are the hostel curfew and quiet hours?' },
    { label: 'My room', text: 'Who are my roommates and what is my room number?' },
    { label: 'Mess timings', text: 'What are the daily mess timings and leave policies?' },
    { label: 'Fee dues', text: 'Do I have any pending fee invoices or dues?' },
    { label: 'Complaints', text: 'How do I submit an urgent maintenance complaint?' },
    { label: 'Visitor passes', text: 'What is the visitor policy and how do digital passes work?' }
  ];

  const handleSend = async (textToSend) => {
    const text = (textToSend || inputValue).trim();
    if (!text || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      const history = messages.slice(-5).map((m) => ({
        sender: m.sender,
        text: m.text
      }));

      const res = await api.post('/assistant/chat', {
        message: text,
        history
      });

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: res.data.reply,
        source: res.data.source || 'Campus Desk',
        model: res.data.model,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: 'Unable to reach the campus desk service. Try again shortly.',
          source: 'Connection error',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'assistant',
        text: `Session reset for **${currentUser?.name || 'Resident'}**. What do you need to look up?`,
        source: 'Campus Desk',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const renderFormattedText = (rawText) => {
    const paragraphs = rawText.split('\n\n');
    return paragraphs.map((para, pIdx) => {
      const lines = para.split('\n');
      return (
        <div key={pIdx} className="space-y-1 mb-2 last:mb-0">
          {lines.map((line, lIdx) => {
            const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('• ');
            const cleanLine = isBullet ? line.replace(/^[-•]\s*/, '') : line;

            const parts = cleanLine.split(/(\*\*.*?\*\*)/g);
            const formattedContent = parts.map((part, i) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={i} className="font-semibold text-[#ededed]">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              return part;
            });

            if (isBullet) {
              return (
                <div key={lIdx} className="flex items-start gap-2 pl-1">
                  <span className="text-[#e5a93c] mt-0.5">·</span>
                  <span className="flex-1 leading-relaxed">{formattedContent}</span>
                </div>
              );
            }

            return (
              <p key={lIdx} className="leading-relaxed">
                {formattedContent}
              </p>
            );
          })}
        </div>
      );
    });
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 bg-[#191b1f] hover:bg-[#22252a] text-[#ededed] px-4 py-2.5 rounded-xl border border-[#ededed]/[0.12] shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-colors duration-150 cursor-pointer"
          title="Open Campus Desk"
        >
          <MessageSquare className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
          <span className="text-sm font-medium hidden sm:inline">Campus desk</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50 w-96 max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100dvh-4rem)] bg-[#191b1f] border border-[#ededed]/[0.12] rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden animate-enter">
          <div className="bg-[#0f1012] border-b border-[#ededed]/[0.08] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#191b1f] border border-[#ededed]/[0.08] flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-[#ededed] text-sm">Campus desk</h3>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                </div>
                <p className="text-xs text-[#7e8088]">Hostel records & rules</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearHistory}
                className="p-1.5 rounded-md text-[#7e8088] hover:text-[#ededed] hover:bg-[#22252a] transition-colors duration-150 cursor-pointer"
                title="Reset conversation"
                aria-label="Reset conversation"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-md text-[#7e8088] hover:text-[#ededed] hover:bg-[#22252a] transition-colors duration-150 cursor-pointer"
                title="Close"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="px-3 py-2 bg-[#141518] border-b border-[#ededed]/[0.08] overflow-x-auto flex items-center gap-1.5">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(qp.text)}
                disabled={loading}
                className="shrink-0 px-2.5 py-1 rounded-md bg-[#191b1f] hover:bg-[#22252a] text-[#a1a1a6] hover:text-[#ededed] border border-[#ededed]/[0.08] text-xs transition-colors duration-150 cursor-pointer"
              >
                {qp.label}
              </button>
            ))}
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-4 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start gap-2.5 ${
                  m.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 space-y-1.5 ${
                    m.sender === 'user'
                      ? 'bg-[#22252a] border border-[#ededed]/[0.1] text-[#ededed]'
                      : 'bg-[#141518] border border-[#ededed]/[0.08] text-[#a1a1a6]'
                  }`}
                >
                  <div className="text-xs leading-relaxed">{renderFormattedText(m.text)}</div>

                  <div className="flex items-center justify-between text-xs text-[#7e8088] pt-1 border-t border-[#ededed]/[0.06] font-mono tabular-nums">
                    <span>{m.timestamp}</span>
                    {m.source && <span>{m.source}</span>}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-start justify-start">
                <div className="px-3.5 py-2.5 bg-[#141518] border border-[#ededed]/[0.08] rounded-xl text-xs text-[#7e8088]">
                  Checking records
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-[#141518] border-t border-[#ededed]/[0.08]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about rooms, mess, curfew, or fees"
                disabled={loading}
                className="flex-1 bg-[#191b1f] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg px-3 py-2 text-xs text-[#ededed] placeholder-[#7e8088] focus:outline-none transition-colors duration-150"
              />

              <button
                type="submit"
                disabled={!inputValue.trim() || loading}
                className="w-8 h-8 rounded-lg bg-[#ededed] hover:bg-white disabled:opacity-40 text-[#141518] flex items-center justify-center transition-colors duration-150 shrink-0 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
