import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle, RefreshCw, Clock, User, Calendar, MessageSquare } from 'lucide-react';
import { ContactMessage } from '../../types';
import { api } from '../../lib/api';

export const AdminMessages: React.FC = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const data = await api.getContactMessages();
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const updateStatus = async (id: string, status: 'unread' | 'read' | 'replied') => {
    try {
      await api.fetchWithAuth(`/api/contact/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      await fetchMessages();
      if (selectedMessage && selectedMessage.id === id) {
        setSelectedMessage({ ...selectedMessage, status });
      }
    } catch {
      // Local fallback
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m))
      );
      if (selectedMessage && selectedMessage.id === id) {
        setSelectedMessage({ ...selectedMessage, status });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Kotak Pesan & Permintaan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Pesan masuk dari pengunjung formulir Hubungi Kami yang tersimpan di Cloudflare D1.
          </p>
        </div>

        <button
          onClick={fetchMessages}
          className="p-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
          title="Refresh Pesan"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Messages List Table */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400">Memuat pesan...</div>
            ) : messages.length > 0 ? (
              messages.map((msg) => {
                const isSelected = selectedMessage?.id === msg.id;
                return (
                  <div
                    key={msg.id}
                    onClick={() => {
                      setSelectedMessage(msg);
                      if (msg.status === 'unread') updateStatus(msg.id, 'read');
                    }}
                    className={`p-4 cursor-pointer transition-colors text-xs space-y-1.5 ${
                      isSelected
                        ? 'bg-brand-50/70 border-l-4 border-brand-600'
                        : msg.status === 'unread'
                        ? 'bg-amber-50/30 font-semibold'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm truncate max-w-[200px]">
                        {msg.name}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(msg.created_at).toLocaleDateString('id-ID')}
                      </span>
                    </div>

                    <div className="text-slate-800 font-medium truncate">{msg.subject}</div>
                    <p className="text-slate-500 text-[11px] line-clamp-1">{msg.message}</p>

                    <div className="pt-1 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">{msg.email}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          msg.status === 'unread'
                            ? 'bg-red-100 text-red-700'
                            : msg.status === 'replied'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {msg.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-12 text-center text-slate-400 text-xs">Belum ada pesan masuk.</div>
            )}
          </div>
        </div>

        {/* Selected Message Detail View */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
          {selectedMessage ? (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Rincian Pesan</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => updateStatus(selectedMessage.id, 'read')}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
                  >
                    Tandai Dibaca
                  </button>
                  <button
                    onClick={() => updateStatus(selectedMessage.id, 'replied')}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-800"
                  >
                    Tandai Dibalas
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-extrabold text-base text-slate-900">{selectedMessage.subject}</h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <span>Dari: <strong>{selectedMessage.name}</strong></span>
                  <span>•</span>
                  <span>{selectedMessage.email}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 text-slate-700 text-xs leading-relaxed whitespace-pre-wrap border border-slate-200/80">
                {selectedMessage.message}
              </div>

              <div className="pt-2 text-right">
                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Balas Melalui Email</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs space-y-2">
              <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
              <p>Pilih salah satu pesan di sebelah kiri untuk membaca secara lengkap.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
