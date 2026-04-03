import { useEffect, useRef, useState, useCallback } from 'react';

interface UseSupportChatOptions {
  onMessage: (frame: Record<string, unknown>) => void;
  enabled?: boolean; // only connect when true
}

export function useSupportChat({ onMessage, enabled = true }: UseSupportChatOptions) {
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef(0);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const connect = useCallback(() => {
    const token = localStorage.getItem('token');
    if (!token || !enabled) return;
    const wsUrl = `ws://localhost:8000/ws/support?token=${token}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => { setConnected(true); setError(null); retryRef.current = 0; };
    ws.onmessage = (e) => { try { onMessageRef.current(JSON.parse(e.data)); } catch {} };
    ws.onerror = () => setError('Kết nối gặp sự cố');
    ws.onclose = () => {
      setConnected(false);
      if (retryRef.current < 5) {
        const delay = Math.pow(2, retryRef.current) * 1000;
        retryRef.current++;
        setTimeout(connect, delay);
      }
    };
  }, [enabled]);

  useEffect(() => {
    if (enabled) connect();
    return () => { wsRef.current?.close(); };
  }, [connect, enabled]);

  const send = useCallback((frame: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(frame));
    }
  }, []);

  return { send, connected, error };
}
