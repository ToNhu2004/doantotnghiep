import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, User, MessageSquare, X, CheckCircle } from 'lucide-react';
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

interface ConversationUser {
  id: number;
  full_name: string;
  username: string;
}

interface SupportConversation {
  id: number;
  status: 'open' | 'closed';
  unread_by_admin: number;
  unread_by_user: number;
  last_message?: string;
  last_message_at?: string;
  user?: ConversationUser;
}

function formatRelative(dateStr?: string) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return 'vừa xong';
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  return `${Math.floor(diff / 86400)} ngày trước`;
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

export default function AdminChat() {
  const [conversations, setConversations] = useState<SupportConversation[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load conversations on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await supportApi.getConversations();
        const data = res.data?.items ?? res.data ?? [];
        setConversations(data);
      } catch {
        toast.error('Không thể tải danh sách hội thoại');
      }
    })();
  }, []);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Select conversation → load messages
  const handleSelectConv = useCallback(async (convId: number) => {
    setSelectedId(convId);
    setMessages([]);
    setLoadingMsgs(true);
    try {
      const res = await supportApi.getMessages(convId);
      setMessages(res.data?.items ?? res.data ?? []);
      await supportApi.markRead(convId);
      // clear unread badge
      setConversations(prev =>
        prev.map(c => c.id === convId ? { ...c, unread_by_admin: 0 } : c)
      );
    } catch {
      toast.error('Không thể tải tin nhắn');
    } finally {
      setLoadingMsgs(false);
    }
  }, []);

  // WebSocket handler
  const handleWsMessage = useCallback((frame: Record<string, unknown>) => {
    if (frame.type === 'new_message') {
      const msg = frame.message as unknown as SupportMessage;
      // Update messages if this conv is selected
      setSelectedId(prev => {
        if (prev === msg.conversation_id) {
          setMessages(msgs => {
            if (msgs.find(m => m.id === msg.id)) return msgs;
            return [...msgs, msg];
          });
          // mark read since we're viewing
          supportApi.markRead(msg.conversation_id).catch(() => {});
        } else {
          // increment unread for sidebar
          setConversations(convs =>
            convs.map(c => c.id === msg.conversation_id
              ? { ...c, unread_by_admin: (c.unread_by_admin || 0) + 1, last_message: msg.content, last_message_at: msg.created_at }
              : c
            )
          );
        }
        return prev;
      });
    }
    if (frame.type === 'new_conversation') {
      const newConv = frame.conversation as unknown as SupportConversation;
      setConversations(prev => {
        // avoid duplicates
        if (prev.find(c => c.id === newConv.id)) return prev;
        return [newConv, ...prev];
      });
    }
    if (frame.type === 'conversation_update') {
      const convId = frame.conversation_id as number;
      const status = frame.status as string;
      setConversations(prev =>
        prev.map(c => c.id === convId ? { ...c, status: status as 'open' | 'closed' } : c)
      );
    }
  }, []);

  const { send, connected } = useSupportChat({
    onMessage: handleWsMessage,
    enabled: true,
  });

  const selectedConv = conversations.find(c => c.id === selectedId);

  const handleSend = async () => {
    const content = input.trim();
    if (!content || !selectedId || sending) return;
    setSending(true);
    setInput('');
    try {
      send({ type: 'admin_message', conversation_id: selectedId, content });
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

  const handleClose = async () => {
    if (!selectedId) return;
    try {
      await supportApi.closeConversation(selectedId);
      setConversations(prev =>
        prev.map(c => c.id === selectedId ? { ...c, status: 'closed' } : c)
      );
      toast.success('Đã đóng hội thoại');
    } catch {
      toast.error('Không thể đóng hội thoại');
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Live Chat</h1>
          <p className="text-sm text-gray-500 mt-0.5">Hỗ trợ khách hàng trực tiếp</p>
        </div>
        <div className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium ${connected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
          {connected ? 'Đang kết nối' : 'Offline'}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 flex overflow-hidden min-h-0" style={{ height: 'calc(100vh - 180px)' }}>
        {/* Left: Conversation list */}
        <div className="w-80 flex-shrink-0 border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-700">Hội thoại ({conversations.length})</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-400 p-6">
                <MessageSquare size={32} className="text-gray-300" />
                <p className="text-sm text-center">Chưa có hội thoại nào</p>
              </div>
            ) : (
              conversations.map(conv => (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConv(conv.id)}
                  className={`w-full text-left px-4 py-3 border-b border-gray-100 transition-colors ${
                    selectedId === conv.id
                      ? 'bg-[#6B8FC4] text-white'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${
                        selectedId === conv.id ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {conv.user?.full_name?.[0]?.toUpperCase() || <User size={14} />}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-medium truncate ${selectedId === conv.id ? 'text-white' : 'text-gray-900'}`}>
                          {conv.user?.full_name || `User #${conv.id}`}
                        </p>
                        <p className={`text-xs truncate ${selectedId === conv.id ? 'text-blue-100' : 'text-gray-500'}`}>
                          @{conv.user?.username || '—'}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      {conv.unread_by_admin > 0 && (
                        <span className="bg-[#6B8FC4] text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                          {conv.unread_by_admin}
                        </span>
                      )}
                      <span className={`text-[10px] ${selectedId === conv.id ? 'text-blue-200' : 'text-gray-400'}`}>
                        {formatRelative(conv.last_message_at)}
                      </span>
                    </div>
                  </div>
                  {conv.last_message && (
                    <p className={`text-xs mt-1.5 truncate ${selectedId === conv.id ? 'text-blue-100' : 'text-gray-500'}`}>
                      {conv.last_message.slice(0, 60)}{conv.last_message.length > 60 ? '…' : ''}
                    </p>
                  )}
                  <div className="mt-1.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                      conv.status === 'open'
                        ? selectedId === conv.id ? 'bg-white/20 text-white' : 'bg-green-100 text-green-700'
                        : selectedId === conv.id ? 'bg-white/20 text-blue-100' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {conv.status === 'open' ? 'Đang mở' : 'Đã đóng'}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right: Chat thread */}
        <div className="flex-1 flex flex-col min-w-0">
          {!selectedId ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-400">
              <MessageSquare size={48} className="text-gray-200" />
              <p className="text-sm font-medium">Chọn một hội thoại để bắt đầu</p>
            </div>
          ) : (
            <>
              {/* Thread header */}
              <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-600">
                    {selectedConv?.user?.full_name?.[0]?.toUpperCase() || <User size={16} />}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {selectedConv?.user?.full_name || `User #${selectedId}`}
                    </p>
                    <p className="text-xs text-gray-500">@{selectedConv?.user?.username || '—'}</p>
                  </div>
                </div>
                {selectedConv?.status === 'open' && (
                  <button
                    onClick={handleClose}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors font-medium"
                  >
                    <X size={13} /> Đóng hội thoại
                  </button>
                )}
                {selectedConv?.status === 'closed' && (
                  <span className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-gray-100 text-gray-500 font-medium">
                    <CheckCircle size={13} /> Đã đóng
                  </span>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-gray-50">
                {loadingMsgs ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-400">
                    <Bot size={32} className="text-gray-300" />
                    <p className="text-sm">Chưa có tin nhắn nào</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`flex gap-2 ${msg.sender_role === 'admin' ? 'flex-row-reverse' : ''}`}
                    >
                      {msg.sender_role === 'user' && (
                        <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs bg-gray-500">
                          <User size={14} />
                        </div>
                      )}
                      <div className="flex flex-col gap-0.5 max-w-[70%]">
                        <div className={`px-3 py-2 rounded-2xl text-sm leading-relaxed break-words ${
                          msg.sender_role === 'admin'
                            ? 'bg-[#6B8FC4] text-white rounded-tr-none'
                            : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none shadow-sm'
                        }`}>
                          {msg.content}
                        </div>
                        <span className={`text-[10px] text-gray-400 ${msg.sender_role === 'admin' ? 'text-right' : 'text-left'}`}>
                          {formatTime(msg.created_at)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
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
              <div className="p-4 bg-white border-t border-gray-200">
                {selectedConv?.status === 'closed' ? (
                  <p className="text-sm text-gray-400 text-center py-1">Hội thoại đã đóng</p>
                ) : (
                  <div className="flex gap-3">
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Nhập phản hồi..."
                      rows={1}
                      maxLength={2000}
                      className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:border-[#6B8FC4] bg-gray-50"
                    />
                    <button
                      onClick={handleSend}
                      disabled={!input.trim() || sending || !connected}
                      className="bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-50 text-white rounded-xl px-4 py-2.5 transition-colors flex items-center gap-2 text-sm font-medium"
                    >
                      <Send size={15} /> Gửi
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
