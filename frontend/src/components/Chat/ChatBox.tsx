import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import { chatApi } from '../../lib/api';
import ReactMarkdown from 'react-markdown';
import SupportChatTab from './SupportChatTab';

interface Message {
  role: 'user' | 'bot';
  content: string;
}

export default function ChatBox() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'ai' | 'support'>('ai');
  const [supportUnread, setSupportUnread] = useState(0);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', content: 'Xin chào! Mình là trợ lý AI tư vấn của NTech 🤖\nMình được hỗ trợ bởi Groq AI và dữ liệu sản phẩm thực tế của cửa hàng — có thể giúp bạn tìm laptop, PC, linh kiện, phụ kiện gaming phù hợp nhất. Bạn cần tư vấn gì?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const msg = input.trim();
    if (!msg || loading) return;

    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.slice(-6).map(m => ({
        role: m.role === 'bot' ? 'assistant' : 'user',
        content: m.content
      }));
      const res = await chatApi.send(msg, history);
      setMessages(prev => [...prev, { role: 'bot', content: res.data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'bot', content: 'Xin lỗi, mình gặp sự cố. Vui lòng thử lại sau nhé!' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickQuestions = [
    'Laptop gaming dưới 20 triệu',
    'Card RTX 4060 giá bao nhiêu?',
    'PC gaming build tầm 15 triệu',
    'Bàn phím cơ giá rẻ',
  ];

  return (
    <>
      {/* Chat button */}
      <button
        onClick={() => setOpen(true)}
        className={`fixed bottom-6 right-6 bg-[#6B8FC4] hover:bg-[#5478b0] text-white rounded-full p-4 shadow-lg z-50 transition-all ${open ? 'opacity-0 pointer-events-none scale-75' : 'opacity-100 scale-100'}`}
      >
        <MessageCircle size={24} />
        <span className="absolute -top-1 -right-1 bg-yellow-400 text-[#354f82] text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          AI
        </span>
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-6 right-6 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-200" style={{ height: '520px' }}>
          {/* Header */}
          <div className="bg-[#6B8FC4] text-white px-4 py-3 flex items-center gap-3">
            <div className="bg-white/20 rounded-full p-1.5">
              <Bot size={18} />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">Tư vấn NTech</p>
              <p className="text-xs text-blue-200">Trợ lý AI · Luôn sẵn sàng</p>
            </div>
            <button onClick={() => setOpen(false)} className="hover:bg-[#5478b0] rounded p-1">
              <X size={18} />
            </button>
          </div>

          {/* Tab bar */}
          <div className="flex border-b border-gray-100 bg-white">
            <button
              onClick={() => setActiveTab('ai')}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${activeTab === 'ai' ? 'text-[#6B8FC4] border-b-2 border-[#6B8FC4]' : 'text-gray-500 hover:text-gray-700'}`}
            >
              🤖 AI Tư vấn
            </button>
            <button
              onClick={() => setActiveTab('support')}
              className={`flex-1 py-2 text-xs font-medium transition-colors relative ${activeTab === 'support' ? 'text-[#6B8FC4] border-b-2 border-[#6B8FC4]' : 'text-gray-500 hover:text-gray-700'}`}
            >
              💬 Liên hệ hỗ trợ
              {supportUnread > 0 && (
                <span className="absolute top-1 right-4 bg-[#6B8FC4] text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {supportUnread}
                </span>
              )}
            </button>
          </div>

          {/* AI tab content */}
          {activeTab === 'ai' && (<>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-message flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs ${msg.role === 'bot' ? 'bg-[#6B8FC4]' : 'bg-gray-600'}`}>
                  {msg.role === 'bot' ? <Bot size={14} /> : <User size={14} />}
                </div>
                <div className={`max-w-[78%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'bot'
                    ? 'bg-white text-gray-800 border border-gray-200 rounded-tl-none shadow-sm'
                    : 'bg-[#6B8FC4] text-white rounded-tr-none'
                }`}>
                  {msg.role === 'bot' ? (
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-[#6B8FC4] flex items-center justify-center text-white">
                  <Bot size={14} />
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick questions */}
          {messages.length <= 1 && (
            <div className="px-3 py-2 bg-white border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-2">Câu hỏi gợi ý:</p>
              <div className="flex flex-wrap gap-1.5">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(q); }}
                    className="text-xs bg-blue-50 hover:bg-blue-100 text-[#5478b0] px-2.5 py-1 rounded-full border border-blue-200 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-3 bg-white border-t border-gray-100">
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập câu hỏi..."
                rows={1}
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:border-[#6B8FC4] bg-gray-50"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || loading}
                className="bg-[#6B8FC4] hover:bg-[#5478b0] disabled:opacity-50 text-white rounded-xl px-3 py-2 transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1.5 text-center">Enter để gửi · Shift+Enter xuống dòng</p>
          </div>
          </>)}

          {/* Support tab content */}
          {activeTab === 'support' && (
            <SupportChatTab onUnreadChange={setSupportUnread} />
          )}
        </div>
      )}
    </>
  );
}
