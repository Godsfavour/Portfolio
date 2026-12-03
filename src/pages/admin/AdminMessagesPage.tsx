import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { cn, formatFullDate } from '../../lib/utils';
import type { ContactMessage } from '../../types/portfolio';

export function AdminMessagesPage() {
  const { data, updateMessageStatus, deleteMessage } = usePortfolio();
  const [selectedId, setSelectedId] = useState<string | null>(data.messages[0]?.id || null);

  useDocumentMeta({
    title: 'Contact Enquiries — Portfolio CMS',
    description: 'Review and respond to contact enquiries submitted through the portfolio.',
    path: '/admin/messages',
  });

  const activeMessage = data.messages.find((m) => m.id === selectedId) || data.messages[0] || null;

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-6">
        <p className="font-mono text-xs text-[#FFC766]">Inbox</p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-white">
          Contact Enquiries ({data.messages.length})
        </h1>
      </div>

      {data.messages.length === 0 ? (
        <div className="border border-white/10 bg-[#061425] p-10 text-sm text-[#A9B8CC]">
          No enquiries yet. Submissions sent from <code className="font-mono text-white">/contact</code> will appear here.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="divide-y divide-white/8 border border-white/10 bg-[#061425] lg:col-span-5">
            {data.messages.map((msg) => {
              const selected = activeMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(msg.id);
                    if (msg.status === 'unread') {
                      void updateMessageStatus(msg.id, 'read');
                    }
                  }}
                  className={cn(
                    'w-full p-4 text-left transition-colors',
                    selected ? 'bg-[#07294D]/75' : 'hover:bg-white/[0.02]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-white">{msg.name}</span>
                    <span
                      className={cn(
                        'font-mono text-[11px]',
                        msg.status === 'unread' ? 'text-[#FFC766]' : 'text-[#A9B8CC]'
                      )}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-white/80">{msg.subject}</p>
                  <p className="mt-1 text-[11px] text-[#A9B8CC]">
                    {formatFullDate(msg.created_at)}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="border border-white/10 bg-[#061425] p-6 sm:p-8 lg:col-span-7">
            {activeMessage ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="font-mono text-xs text-[#FFC766]">
                      {activeMessage.enquiry_category || 'General Enquiry'}
                    </p>
                    <h2 className="mt-1 font-editorial text-2xl font-semibold text-white">
                      {activeMessage.subject}
                    </h2>
                    <p className="mt-2 text-xs text-[#A9B8CC]">
                      From <span className="text-white">{activeMessage.name}</span> ({activeMessage.email}) ·{' '}
                      {formatFullDate(activeMessage.created_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteMessage(activeMessage.id)}
                    aria-label="Delete message"
                    className="text-red-300 hover:text-red-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="whitespace-pre-line text-sm leading-relaxed text-white/90">
                  {activeMessage.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['unread', 'read', 'replied', 'archived'] as ContactMessage['status'][]).map(
                      (status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => void updateMessageStatus(activeMessage.id, status)}
                          className={cn(
                            'border px-3 py-1.5 font-mono text-xs transition-colors',
                            activeMessage.status === status
                              ? 'border-[#FFA619] bg-[#07294D] text-[#FFC766]'
                              : 'border-white/15 text-[#A9B8CC] hover:text-white'
                          )}
                        >
                          {status}
                        </button>
                      )
                    )}
                  </div>

                  <a
                    href={`mailto:${activeMessage.email}?subject=${encodeURIComponent(
                      `Re: ${activeMessage.subject}`
                    )}`}
                    className="bg-[#FFA619] px-4 py-2 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
                  >
                    Reply via Email
                  </a>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
