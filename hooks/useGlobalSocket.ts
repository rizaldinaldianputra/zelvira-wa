'use client';

import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useChatStore } from '../store/chat.store';
import { App } from 'antd';

/** Robustly checks if two phone numbers refer to the same WhatsApp contact */
function isSamePhone(p1: string | null | undefined, p2: string | null | undefined): boolean {
  if (!p1 || !p2) return false;
  const d1 = p1.split('@')[0].replace(/\D/g, '');
  const d2 = p2.split('@')[0].replace(/\D/g, '');
  if (d1 === d2) return true;
  const norm1 = d1.startsWith('0') ? '62' + d1.slice(1) : d1;
  const norm2 = d2.startsWith('0') ? '62' + d2.slice(1) : d2;
  if (norm1 === norm2) return true;
  if (d1.length >= 9 && d2.length >= 9) return d1.slice(-9) === d2.slice(-9);
  return false;
}

/**
 * useGlobalSocket
 *
 * Connects to the WAJS Socket.IO server globally (at dashboard layout level).
 * Listens for all incoming messages and updates the unread count in the chat store.
 * This hook should only be used ONCE at the top-level dashboard layout.
 */
export function useGlobalSocket() {
  const socketRef = useRef<Socket | null>(null);
  const addIncomingMessage = useChatStore((s) => s.addIncomingMessage);
  const activeContactPhone = useChatStore((s) => s.activeContactPhone);
  const addActiveChatMessage = useChatStore((s) => s.addActiveChatMessage);
  const markAsRead = useChatStore((s) => s.markAsRead);
  const { notification } = App.useApp();

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_WAJS_URL || 'http://localhost:3001';

    socketRef.current = io(url, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socketRef.current.on('connect', () => {
      console.log('[GlobalSocket] Connected to WAJS socket server');
    });

    socketRef.current.on('disconnect', () => {
      console.log('[GlobalSocket] Disconnected from WAJS socket server');
    });

    // Listen for ALL incoming messages from any contact
    socketRef.current.on('message', (msg: any) => {
      if (!msg) return;

      // Handle Realtime UI for the Active Chat Drawer
      const currentActivePhone = useChatStore.getState().activeContactPhone;
      if (currentActivePhone) {
        const isFromContact =
          isSamePhone(msg.from, currentActivePhone) ||
          isSamePhone(msg.replyJid, currentActivePhone) ||
          isSamePhone(msg.rawFrom, currentActivePhone);
        const isToContact = isSamePhone(msg.to, currentActivePhone);

        if (isFromContact || isToContact) {
          // Immediately mark as read since the drawer is open
          useChatStore.getState().markAsRead(currentActivePhone);
          useChatStore.getState().addActiveChatMessage({
            id: msg.id || `rt-${Date.now()}`,
            text: msg.text || '',
            mediaUrl: msg.mediaUrl,
            mediaType: msg.mediaType,
            sender: msg.sender as 'me' | 'contact',
            timestamp: msg.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
        }
      }

      // Emit custom event as fallback
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('wa-message-received', { detail: msg }));
      }

      if (msg.sender === 'contact') {
        addIncomingMessage({
          id: msg.id,
          text: msg.text,
          from: msg.from,
          sender: 'contact',
          timestamp: msg.timestamp,
        });

        const senderNumber = msg.from.replace(/@c\.us|@s\.whatsapp\.net|@g\.us/g, '');
        let senderName = msg.contactName ? msg.contactName : senderNumber;
        // In case contactName accidentally picks up a session ID string
        if (senderName.startsWith('session-')) {
          senderName = senderNumber;
        }
        const displayName = senderName !== senderNumber ? `${senderName} (${senderNumber})` : senderNumber;

        notification.info({
          title: `Pesan dari: ${displayName}`,
          description: msg.text || 'Mengirim gambar/media',
          placement: 'topRight',
          duration: 4,
        });
      }
    });

    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [addIncomingMessage]);
}
