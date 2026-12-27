import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { api } from '../lib/api';
import { SiteSettings } from '../types';
import { useLanguage } from '../lib/i18n';

const SOCIAL_LINKS = [
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/channel/UCN3OsXicq6x2SSvo7--oAaQ',
    hoverClass: 'hover:bg-red-600/20 hover:border-red-500/50 hover:text-red-300',
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://web.facebook.com/profile.php?id=61597850707141',
    hoverClass: 'hover:bg-blue-600/20 hover:border-blue-500/50 hover:text-blue-300',
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.326v21.348C0 23.403.597 24 1.326 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.597 1.323-1.326V1.326C24 .597 23.403 0 22.675 0z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/kasara.novent/',
    hoverClass: 'hover:bg-pink-600/20 hover:border-pink-500/50 hover:text-pink-300',
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
      </svg>
    ),
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@kasara_novent?lang=id-ID',
    hoverClass: 'hover:bg-cyan-500/20 hover:border-cyan-400/50 hover:text-cyan-200',
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    ),
  },
];

const formatWaNumber = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return '62' + digits;
};

export const Contact: React.FC = () => {
  const { isEn } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    api.getSettings().then(setSettings).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setErrorMessage(
        isEn ? 'Please fill in all fields of the form.' : 'Mohon lengkapi seluruh kolom formulir.'
      );
      return;
    }

    setLoading(true);
    try {
      const res = await api.sendContact(formData);
      setSuccessMessage(
        isEn
          ? 'Your message has been received and saved in our system.'
          : res.message || 'Pesan Anda berhasil diterima dan disimpan di sistem database kami.'
      );
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err: any) {
      setErrorMessage(
        err.message ||
          (isEn
            ? 'An error occurred while sending your message. Please try again.'
            : 'Terjadi gangguan saat mengirim pesan. Silakan coba lagi.')
      );
    } finally {
      setLoading(false);
    }
  };

  const contactEmail = settings?.contact_email || 'kasara.novent@gmail.com';
  const contactPhone = settings?.contact_phone || '082311526160';
  const contactAddress = settings?.contact_address || 'Indonesia';
  const waHref = `https://wa.me/${formatWaNumber(contactPhone)}`;

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-12">
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          {isEn ? 'Contact Us' : 'Hubungi Kami'}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          {isEn
            ? 'Have questions, need assistance, or want to share feedback for Kasara? We are ready to listen and help you.'
            : 'Memiliki pertanyaan, membutuhkan bantuan, atau ingin memberikan saran untuk Kasara? Kami siap mendengarkan dan membantu Anda.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Contact Info Sidebar */}
        <div className="md:col-span-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 rounded-3xl shadow-xl space-y-8">
          <div>
            <h3 className="text-xl font-bold tracking-tight mb-2">
              {isEn ? 'Official Contact Information' : 'Informasi Kontak Resmi'}
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              {isEn
                ? 'Our development and curation team is ready to answer technical questions and bookkeeping consultations.'
                : 'Tim pengembang dan kurator aplikasi keuangan siap menjawab pertanyaan teknis maupun konsultasi alur pembukuan.'}
            </p>
          </div>

          <div className="space-y-5 text-sm">
            <a
              href={`mailto:${contactEmail}`}
              className="flex items-start gap-3 group rounded-xl p-2 -m-2 hover:bg-white/5 transition-colors"
            >
              <Mail className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-xs text-slate-400 block">
                  {isEn ? 'Official Email (Gmail):' : 'Email Resmi (Gmail):'}
                </span>
                <span className="font-semibold text-white group-hover:text-brand-300 group-hover:underline inline-flex items-center gap-1.5 break-all">
                  <span>{contactEmail}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" />
                </span>
              </div>
            </a>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 group rounded-xl p-2 -m-2 hover:bg-white/5 transition-colors"
            >
              <Phone className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-slate-400 block">
                  {isEn ? 'WhatsApp / Phone:' : 'WhatsApp / Telepon:'}
                </span>
                <span className="font-semibold text-white group-hover:text-emerald-300 group-hover:underline inline-flex items-center gap-1.5">
                  <span>{contactPhone}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" />
                </span>
              </div>
            </a>

            <div className="flex items-start gap-3 p-2 -m-2">
              <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-slate-400 block">{isEn ? 'Location:' : 'Lokasi:'}</span>
                <span className="font-semibold">{contactAddress}</span>
              </div>
            </div>
          </div>

          {/* Media Sosial */}
          <div className="pt-5 border-t border-slate-700/80 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              {isEn ? 'Follow Our Social Media' : 'Ikuti Media Sosial Kami'}
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 text-xs font-semibold transition-all ${social.hoverClass}`}
                >
                  {social.icon}
                  <span>{social.name}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-700/80 text-xs text-slate-400 leading-relaxed">
            <p>
              {isEn
                ? 'Every message you send will be received by the Kasara team and followed up accordingly.'
                : 'Setiap pesan yang Anda kirim akan diterima oleh tim Kasara dan ditindaklanjuti sesuai kebutuhan.'}
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-7 bg-white p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
          <h3 className="text-xl font-bold text-slate-900">
            {isEn ? 'Send Us a Message' : 'Kirim Pesan kepada Kami'}
          </h3>

          {successMessage && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
              <div>
                <p className="font-bold">{isEn ? 'Message Sent!' : 'Pesan Terkirim!'}</p>
                <p className="text-xs mt-0.5">{successMessage}</p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
              <div>
                <p className="font-bold">{isEn ? 'Failed to Send' : 'Gagal Mengirim'}</p>
                <p className="text-xs mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isEn ? 'Full Name' : 'Nama Lengkap'}
              </label>
              <input
                type="text"
                required
                placeholder={isEn ? 'Example: John Doe' : 'Contoh: Budi Santoso'}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isEn ? 'Email Address' : 'Alamat Email'}
              </label>
              <input
                type="email"
                required
                placeholder={isEn ? 'name@email.com' : 'nama@email.com'}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isEn ? 'Subject / Need' : 'Subjek / Kebutuhan'}
              </label>
              <input
                type="text"
                required
                placeholder={
                  isEn
                    ? 'Example: Retail Shop or Foundation App Consultation'
                    : 'Contoh: Konsultasi Aplikasi Toko Retail atau Yayasan'
                }
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isEn ? 'Message' : 'Isi Pesan'}
              </label>
              <textarea
                required
                rows={4}
                placeholder={
                  isEn
                    ? 'Describe your needs, bookkeeping challenges, or questions in detail...'
                    : 'Jelaskan kebutuhan, masalah pembukuan, atau pertanyaan Anda secara rinci...'
                }
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/30 transition-all active:scale-98 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>
                {loading
                  ? isEn ? 'Sending...' : 'Mengirim...'
                  : isEn ? 'Send Message' : 'Kirim Pesan'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

