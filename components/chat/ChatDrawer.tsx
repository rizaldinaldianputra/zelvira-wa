import React, { useState, useEffect, useRef } from 'react';
import { Drawer, Input, Button, Avatar, Typography, Space, Spin, Upload, message as antMessage, Select } from 'antd';
import {
  SendOutlined,
  PaperClipOutlined,
  SmileOutlined,
  MoreOutlined,
  CheckCircleFilled,
  MobileOutlined,
} from '@ant-design/icons';
import { wajsClient, apiClient as axiosInstance } from '@/lib/axios';
import { useChatStore, ChatMessage } from '@/store/chat.store';
import type { RcFile } from 'antd/es/upload/interface';

const { Text } = Typography;

interface ChatDrawerProps {
  visible: boolean;
  onClose: () => void;
  contact: { name: string; phone: string } | null;
}

/** Robustly checks if two phone numbers refer to the same WhatsApp contact */
function isSamePhone(p1: string, p2: string): boolean {
  if (!p1 || !p2) return false;
  // Clean non-digits
  const d1 = p1.split('@')[0].replace(/\D/g, '');
  const d2 = p2.split('@')[0].replace(/\D/g, '');
  if (d1 === d2) return true;

  // Normalize 0 -> 62 conversion
  const norm1 = d1.startsWith('0') ? '62' + d1.slice(1) : d1;
  const norm2 = d2.startsWith('0') ? '62' + d2.slice(1) : d2;
  if (norm1 === norm2) return true;

  // Suffix matching (last 9 digits) as fallback for safety
  if (d1.length >= 9 && d2.length >= 9) {
    return d1.slice(-9) === d2.slice(-9);
  }
  return false;
}

export function ChatDrawer({ visible, onClose, contact }: ChatDrawerProps) {
  const messages = useChatStore(s => s.activeChatMessages);
  const setActiveChatMessages = useChatStore(s => s.setActiveChatMessages);
  const setActiveContactPhone = useChatStore(s => s.setActiveContactPhone);
  
  const [inputValue, setInputValue] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sending, setSending] = useState(false);
  const [devices, setDevices] = useState<any[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const markAsRead = useChatStore((s) => s.markAsRead);

  // Set active contact in global store
  useEffect(() => {
    if (visible && contact) {
      setActiveContactPhone(contact.phone);
    } else {
      setActiveContactPhone(null);
    }
  }, [visible, contact, setActiveContactPhone]);

  // Fetch devices
  useEffect(() => {
    const loadDevices = async () => {
      try {
        const res = await axiosInstance.get('/v1/devices');
        const active = res.data.filter((d: any) => d.status === 'READY');
        setDevices(active);
        const def = active.find((d: any) => d.isDefault);
        if (def) setSelectedDevice(def.sessionId);
        else if (active.length > 0) setSelectedDevice(active[0].sessionId);
      } catch (e) {
        console.error('Failed to load devices', e);
      }
    };
    if (visible) loadDevices();
  }, [visible]);

  useEffect(() => {
    if (visible && contact) {
      // Mark this contact's messages as read when drawer opens
      markAsRead(contact.phone);

      setActiveChatMessages([]);
      setLoadingHistory(true);

      // Fetch chat history from WAJS
      wajsClient.get(`/history/${contact.phone}`)
        .then(res => {
          if (res.data?.data) {
            setActiveChatMessages(res.data.data);
          }
        })
        .catch(err => {
          console.error('Failed to load chat history:', err);
          const status = err?.response?.status;
          const errMsg = err?.response?.data?.message || err?.message;
          if (status === 503) {
            antMessage.warning('WhatsApp belum terkoneksi. Silakan scan QR terlebih dahulu.');
          } else if (status === 500 && errMsg?.includes('tidak terdaftar')) {
            antMessage.warning(`Nomor ${contact.phone} tidak terdaftar di WhatsApp.`);
          } else {
            antMessage.error(`Gagal memuat riwayat chat: ${errMsg || 'Unknown error'}`);
          }
        })
        .finally(() => setLoadingHistory(false));
    }
  }, [visible, contact, markAsRead, setActiveChatMessages]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send a text message
  const handleSend = async () => {
    if (!inputValue.trim() || !contact || sending) return;
    const messageText = inputValue.trim();
    setSending(true);
    setInputValue('');

    try {
      await wajsClient.post('/send', {
        sessionId: selectedDevice,
        number: contact.phone,
        message: messageText,
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      antMessage.error('Gagal mengirim pesan. Cek koneksi WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  // Send an image/file
  const handleFileUpload = async (file: RcFile): Promise<false> => {
    if (!contact) return false;

    // Validate file type
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      antMessage.error('Hanya file gambar yang didukung (JPG, PNG, GIF, WEBP).');
      return false;
    }

    // Max 10MB
    if (file.size > 10 * 1024 * 1024) {
      antMessage.error('Ukuran file maksimum 10MB.');
      return false;
    }

    setSending(true);
    const objectUrl = URL.createObjectURL(file);
    const tempId = `temp-img-${Date.now()}`;

    // Optimistic update — show image immediately
    useChatStore.getState().addActiveChatMessage({
      id: tempId,
      text: '',
      mediaUrl: objectUrl,
      mediaType: file.type,
      sender: 'me',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    try {
      // Convert to base64 for sending
      const base64Data = await fileToBase64(file);
      await wajsClient.post('/send-media', {
        sessionId: selectedDevice,
        number: contact.phone,
        base64: base64Data,
        mimetype: file.type,
        filename: file.name,
      });
    } catch (error) {
      console.error('Failed to send image:', error);
      antMessage.error('Gagal mengirim gambar.');
      const current = useChatStore.getState().activeChatMessages;
      useChatStore.getState().setActiveChatMessages(current.filter(m => m.id !== tempId));
      URL.revokeObjectURL(objectUrl);
    } finally {
      setSending(false);
    }

    return false; // Prevent Ant's default upload
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Drawer
      title={null}
      placement="right"
      closable={false}
      onClose={onClose}
      open={visible}
      width="100%"
      styles={{
        wrapper: { maxWidth: 480 },
        body: { padding: 0, display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--color-background)' }
      }}
    >
      {contact && (
        <>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm z-10">
            <div className="flex items-center gap-3">
              <Avatar size={40} className="bg-emerald-500 font-bold">
                {contact.name.charAt(0)}
              </Avatar>
              <div className="flex flex-col">
                <span className="font-bold text-slate-800 dark:text-slate-100 leading-tight">
                  {contact.name}
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <CheckCircleFilled className="text-emerald-500 text-[10px]" /> {contact.phone}
                </span>
              </div>
            </div>
            <Space>
              <Button type="text" icon={<MoreOutlined className="text-slate-500 text-lg" />} />
              <Button type="text" onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                ✕
              </Button>
            </Space>
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-100/50 dark:bg-slate-950/50 relative">
            {loadingHistory ? (
              <div className="flex flex-col justify-center items-center h-full gap-3">
                <Spin size="large" />
                <Text className="text-slate-500 text-sm">Memuat riwayat chat...</Text>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col justify-center items-center h-full gap-2 text-slate-400">
                <span className="text-4xl">💬</span>
                <Text className="text-slate-400">Belum ada pesan. Kirim pesan pertamamu!</Text>
              </div>
            ) : (
              <div className="space-y-3 flex flex-col">
                <div className="text-center my-2">
                  <span className="bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs px-3 py-1 rounded-full">Hari ini</span>
                </div>
                {messages.map((msg) => {
                  const isMe = msg.sender === 'me';
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${isMe
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-tr-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-sm border border-slate-100 dark:border-slate-700'
                        }`}>
                        {/* Image message */}
                        {msg.mediaUrl && msg.mediaType?.startsWith('image/') && (
                          <img
                            src={msg.mediaUrl}
                            alt="media"
                            className="rounded-xl max-w-full mb-1 max-h-60 object-cover"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                          />
                        )}
                        {/* Text message */}
                        {msg.text && (
                          <p className="text-sm m-0 whitespace-pre-wrap">{msg.text}</p>
                        )}
                        <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-emerald-100' : 'text-slate-400'}`}>
                          {msg.timestamp}
                          {isMe && <span className="ml-1 text-emerald-200">✓✓</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="flex flex-col bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-10">
            {devices.length > 0 && (
              <div className="px-3 pt-2 pb-1 flex items-center justify-end">
                <Space size={4}>
                  <MobileOutlined className="text-gray-400 text-xs" />
                  <Select
                    size="small"
                    value={selectedDevice}
                    onChange={setSelectedDevice}
                    style={{ width: 140, fontSize: '12px' }}
                    options={devices.map(d => ({ label: d.name, value: d.sessionId }))}
                    variant="borderless"
                    placeholder="Sender"
                  />
                </Space>
              </div>
            )}
            <div className="p-3 pt-1 flex items-center gap-2">
              <Button type="text" icon={<SmileOutlined className="text-slate-400 text-lg" />} />
              {/* Image Upload Button */}
              <Upload
                accept="image/*"
                showUploadList={false}
                beforeUpload={handleFileUpload}
              >
                <Button
                  type="text"
                  icon={<PaperClipOutlined className="text-slate-400 text-lg" />}
                  disabled={sending}
                />
              </Upload>
              <Input
                placeholder="Ketik pesan..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                className="rounded-full border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-2 hover:border-emerald-400 focus:border-emerald-500"
                variant="borderless"
                style={{ backgroundColor: 'transparent' }}
                disabled={sending}
              />
              <Button
                type="primary"
                shape="circle"
                icon={<SendOutlined />}
                onClick={handleSend}
                loading={sending}
                className="bg-emerald-500 hover:bg-emerald-600 border-none shadow-md flex items-center justify-center min-w-[36px]"
                disabled={!inputValue.trim() || sending}
              />
            </div>
          </div>
        </>
      )}
    </Drawer>
  );
}

// Helper: convert File to base64 string
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Strip the data:image/xxx;base64, prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
