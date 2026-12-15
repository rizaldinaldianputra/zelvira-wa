import { useEffect, useState, useRef } from 'react';
import { message } from 'antd';

interface WAStatus {
  connected: boolean;
  qrCode?: string;
}

export function useWebSocket() {
  const [waStatus, setWaStatus] = useState<WAStatus>({ connected: false });
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Replace with your actual WAJS websocket URL
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3000/ws';
    
    const connect = () => {
      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => {
        console.log('Connected to WAJS WebSocket');
      };

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'qr_update') {
            setWaStatus({ connected: false, qrCode: data.qrCode });
          } else if (data.type === 'connection_status_change') {
            setWaStatus({ connected: data.connected });
            if (data.connected) {
              message.success('WhatsApp Device Connected!');
            } else {
              message.warning('WhatsApp Device Disconnected');
            }
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message', error);
        }
      };

      ws.current.onclose = () => {
        console.log('WebSocket disconnected. Reconnecting in 5s...');
        setTimeout(connect, 5000);
      };
    };

    // Note: We might mock this in dev mode if WS is unavailable
    // connect();

    // Mock connection for demonstration purposes
    setWaStatus({ connected: false, qrCode: 'mock-qr-code-data-string' });

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  return { waStatus };
}
