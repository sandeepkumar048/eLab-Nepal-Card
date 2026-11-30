import { useState } from 'react';
import { Send, X } from 'lucide-react';

interface MessageModalProps {
  open: boolean;
  brandName: string;
  onClose: () => void;
  onSubmitMessage: (senderName: string, message: string, channel: 'whatsapp' | 'email') => void;
}

export function MessageModal({
  open,
  brandName,
  onClose,
  onSubmitMessage,
}: MessageModalProps) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Write a short message or inquiry first.');
      return;
    }
    onSubmitMessage(name.trim() || 'Visitor', message.trim(), channel);
    setName('');
    setMessage('');
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="say-something-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[2px]"
    >
      <div className="bg-white border border-[#DCEAF6] rounded-2xl w-full max-w-[440px] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EDF2F7]">
          <h2 id="say-something-title" className="font-display text-[17px] font-bold text-[#162042]">
            Message {brandName}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close message dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
          <div>
            <label htmlFor="visitor-name" className="block text-[12.5px] font-medium text-[#334155] mb-1">
              Your Name <span className="text-[#64748B] font-normal">(optional)</span>
            </label>
            <input
              id="visitor-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Shrestha"
              className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] text-[#0F172A] focus:border-[#2E357D] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="visitor-message" className="block text-[12.5px] font-medium text-[#334155] mb-1">
              Message or Home Collection Inquiry
            </label>
            <textarea
              id="visitor-message"
              rows={3}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ask about lab test packages, home collection timing, or reports..."
              className={`w-full rounded-xl border px-3.5 py-2.5 text-[14px] text-[#0F172A] focus:outline-none ${
                error ? 'border-[#DC2626]' : 'border-[#CBD5E1] focus:border-[#2E357D]'
              }`}
            />
            {error && <p className="mt-1 text-[12px] text-[#DC2626]">{error}</p>}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[12px] text-[#64748B]">Send via:</span>
            <div className="inline-flex p-1 rounded-lg bg-[#EAF3FB]">
              <button
                type="button"
                onClick={() => setChannel('whatsapp')}
                aria-pressed={channel === 'whatsapp'}
                className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors ${
                  channel === 'whatsapp'
                    ? 'bg-white text-[#2E357D] shadow-xs'
                    : 'text-[#4B5F7A]'
                }`}
              >
                WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setChannel('email')}
                aria-pressed={channel === 'email'}
                className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors ${
                  channel === 'email'
                    ? 'bg-white text-[#2E357D] shadow-xs'
                    : 'text-[#4B5F7A]'
                }`}
              >
                Email
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EDF2F7]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold text-white bg-[#162042] hover:bg-[#2E357D] transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send Message</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
