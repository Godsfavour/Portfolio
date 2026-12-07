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
      <div className="border-b border-line pb-6">
        <p className="font-mono text-xs text-accent">Inbox</p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-ink">
          Contact Enquiries ({data.messages.length})
        </h1>
      </div>

      {data.messages.length === 0 ? (
        <div className="border border-line bg-surface p-10 text-sm text-muted">
          No enquiries yet. Submissions sent from <code className="font-mono text-ink">/contact</code> will appear here.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="divide-y divide-line border border-line bg-surface lg:col-span-5">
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
                    selected ? 'bg-active-bg' : 'hover:bg-surface-alt/70'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">{msg.name}</span>
                    <span
                      className={cn(
                        'font-mono text-[11px]',
                        msg.status === 'unread' ? 'text-accent' : 'text-muted'
                      )}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-ink-soft">{msg.subject}</p>
                  <p className="mt-1 text-[11px] text-muted">
                    {formatFullDate(msg.created_at)}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="border border-line bg-surface p-6 sm:p-8 lg:col-span-7">
            {activeMessage ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
                  <div>
                    <p className="font-mono text-xs text-accent">
                      {activeMessage.enquiry_category || 'General Enquiry'}
                    </p>
                    <h2 className="mt-1 font-editorial text-2xl font-semibold text-ink">
                      {activeMessage.subject}
                    </h2>
                    <p className="mt-2 text-xs text-muted">
                      From <span className="text-ink font-medium">{activeMessage.name}</span> ({activeMessage.email}) ·{' '}
                      {formatFullDate(activeMessage.created_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteMessage(activeMessage.id)}
                    aria-label="Delete message"
                    className="text-red-600 hover:text-red-500 dark:text-red-300 dark:hover:text-red-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                  {activeMessage.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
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
                              ? 'border-[#FFA619] bg-active-bg text-accent'
                              : 'border-line-strong text-muted hover:text-ink'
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
