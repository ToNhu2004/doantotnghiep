import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { supportApi } from '../../lib/api';
import { useSupportChat } from '../../hooks/useSupportChat';
import toast from 'react-hot-toast';

interface SupportMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  sender_role: 'user' | 'admin';
  content: string;
  is_read: boolean;
  created_at: string;
}

interface SupportConversation {
  id: number;
  status: 'open' | 'closed';
  unread_by_user: number;
}

interface SupportChatTabProps {
  onUnreadChange?: (count: number) => void;
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

export default function SupportChatTab({ onUnreadChange }: SupportChatTabProps) {
  const [conversation, setConversation] = useState<SupportConversation | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Load conversation on mount
  useEffect(() => {
    if (!isLoggedIn) { setLoading(false); return; }
    (async () => {
      try {
        const res = await supportApi.getMyConversation();
        // Backend returns { conversation: {...} | null }
        const conv: SupportConversation | null = res.data?.conversation ?? null;
        setConversation(conv);
        if (conv?.id) {
          const msgRes = await supportApi.getMessages(conv.id);
          setMessages(msgRes.data?.items ?? msgRes.data ?? []);
          await supportApi.markRead(conv.id);
          onUnreadChange?.(0);
        }
      } catch {
        // no conversation yet — normal for new users
      } finally {
        setLoading(false);
      }
    })();
  }, [isLoggedIn, onUnreadChange]);

  // WebSocket handler
  const handleWsMessage = useCallback((frame: Record<string, unknown>) => {
    if (frame.type === 'conversation_created') {
      const conv = frame.conversation as unknown as SupportConversation;
      setConversation(conv);
    }
    if (frame.type === 'new_message') {
      const raw = frame.message as unknown as SupportMessage;
      // Backend sends conversation_id at frame level; merge it into the message
      const msg: SupportMessage = {
        ...raw,
        conversation_id: raw.conversation_id ?? (frame.conversation_id as number),
      };
      setMessages(prev => {
        // avoid duplicates
        if (prev.find(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      // If we didn't have a conversation yet, set it now
      setConversation(prev => {
        if (prev) return prev;
        return { id: msg.conversation_id, status: 'open', unread_by_user: 0 };
      });
      // mark read immediately since tab is open
      supportApi.markRead(msg.conversation_id).catch(() => {});
      onUnreadChange?.(0);
    }
    if (frame.type === 'conversation_update') {
      const convId = frame.conversation_id as number;
      const status = frame.status as string;
      setConversation(prev =>
        prev ? { ...prev, status: status as 'open' | 'closed' } : { id: convId, status: status as 'open' | 'closed', unread_by_user: 0 }
      );
    }
  }, [onUnreadChange]);

  const { send, connected, error: wsError } = useSupportChat({
    onMessage: handleWsMessage,
    enabled: isLoggedIn,
  });

  const handleSend = async () => {
    const content = input.trim();
    if (!content || content.length < 1 || content.length > 2000 || sending) return;
    setSending(true);
    setInput('');
    try {
      send({ type: 'user_message', content });
    } catch {
      toast.error('Không thể gửi tin nhắn');
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Not logged in ──────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 bg-gray-50">
        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
          <AlertCircle size={24} className="text-[#6B8FC4]" />
        </div>
        <p className="text-sm text-gray-600 text-center font-medium">
          Đăng nhập để chat với admin
        </p>
        <a
          href="/login"
          className="text-xs bg-[#6B8FC4] hover:bg-[#5478b0] text-white px-4 py-2 rounded-full transition-colors"
        >
          Đăng nhập ngay
        </a>
      </div>
    );
  }

  // ── Loading ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="flex gap-1">
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    );
  }

  const isClosed = conversation?.status === 'closed';

  return (
    <div className="flex flex-col" style={{ height: 'calc(520px - 96px)' }}>
      {/* Connection status */}
      {wsError && (
        <div className="px-3 py-1.5 bg-yellow-50 border-b border-yellow-200 flex items-center gap-1.5 text-xs text-yellow-700">
          <WifiOff size={12} /> {wsError} — đang kết nối lại...
        </div>
      )}
      {connected && !wsError && (
        <div className="px-3 py-1 bg-green-50 border-b border-green-100 flex items-center gap-1.5 text-xs text-green-600">
          <Wifi size={12} /> Đã kết nối
        </div>
      )}

      {/* Closed banner */}
      {isClosed && (
        <div className="px-3 py-2 bg-gray-100 border-b border-gray-200 text-xs text-gray-500 text-center">
          Hội thoại đã đóng · Không thể gửi thêm tin nhắn
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {messages.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-400">
            <Bot size={32} className="text-gray-300" />
            <p className="text-xs text-center">Chưa có tin nhắn nào.<br />Hãy gửi câu hỏi để được hỗ trợ!</p>
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2 ${msg.sender_role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {msg.sender_role === 'admin' && (
              <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs bg-[#6B8FC4]">
                <Bot size={14} />
              </div>
            )}
            <div className="flex flex-col gap-0.5 max-w-[78%]">
              <div className={`px-3 py-2 rounded-2xl text-sm leading-relaxed break-words ${
                msg.sender_role === 'user'
                  ? 'bg-[#6B8FC4] text-white rounded-tr-none'
                  : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none shadow-sm'
              }`}>
                {msg.content}
              </div>
              <span className={`text-[10px] text-gray-400 ${msg.sender_role === 'user' ? 'text-right' : 'text-left'}`}>
                {formatTime(msg.created_at)}
              </span>
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex flex-row-reverse gap-2">
            <div className="bg-[#6B8FC4] text-white rounded-2xl rounded-tr-none px-3 py-2 text-sm opacity-70">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-gray-100">
        {isClosed ? (
          <p className="text-xs text-gray-400 text-center py-1">Hội thoại đã kết thúc</p>
        ) : (
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Nhập tin nhắn hỗ trợ..."
              rows={1}
              maxLength={2000}
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:border-[#6B8FC4] bg-gray-50"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || sending || !connected}
              className="bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-50 text-white rounded-xl px-3 py-2 transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
