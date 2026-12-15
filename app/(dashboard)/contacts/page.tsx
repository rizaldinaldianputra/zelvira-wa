'use client';

import React, { useState } from 'react';
import { Table, Button, Input, Space, Card, Typography, message, Upload, Popconfirm, Dropdown, Modal, Progress } from 'antd';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  PlusOutlined,
  SearchOutlined,
  UploadOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  FilterOutlined,
  DownloadOutlined,
  MessageOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ChatDrawer } from '../../../components/chat/ChatDrawer';
import { apiClient } from '@/lib/axios';
import { Badge } from 'antd';
import { useChatStore } from '@/store/chat.store';

const { Title, Text } = Typography;

// Mock interfaces
interface Contact {
  id: string;
  name: string;
  phone: string;
  group: string;
}

// API functions
const fetchContacts = async (): Promise<Contact[]> => {
  const response = await apiClient.get('/v1/contacts');
  return response.data;
};

export default function ContactsPage() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [chatDrawerVisible, setChatDrawerVisible] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isImportModalVisible, setIsImportModalVisible] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importStats, setImportStats] = useState({ current: 0, total: 0, success: 0, failed: 0 });
  const [syncing, setSyncing] = useState(false);
  const unreadCounts = useChatStore(s => s.unreadCounts);
  const markAsRead = useChatStore(s => s.markAsRead);
  const queryClient = useQueryClient();

  const getUnreadCount = (phone: string) => {
    let key = phone.replace(/[\s\-\+\(\)]/g, '');
    if (key.startsWith('0')) key = '62' + key.substring(1);
    if (!key.endsWith('@c.us')) key += '@c.us';
    // Fallback: also check if they sent it with @s.whatsapp.net
    const altKey = key.replace('@c.us', '@s.whatsapp.net');
    return (unreadCounts[key] || 0) + (unreadCounts[altKey] || 0);
  };

  const { data: contacts, isLoading } = useQuery({
    queryKey: ['contacts'],
    queryFn: fetchContacts,
  });

  const handleSyncWhatsApp = async () => {
    setSyncing(true);
    try {
      const res = await apiClient.post('/v1/contacts/sync');
      const data = res.data || {};
      const added = data.added ?? 0;
      const updated = data.updated ?? 0;
      const skipped = data.skippedLimit ?? 0;
      await queryClient.invalidateQueries({ queryKey: ['contacts'] });
      if (skipped > 0) {
        message.info(`Sync WA selesai: ${added} kontak baru, ${updated} diperbarui (${skipped} dilewati karena batas paket).`);
      } else {
        message.success(`Sync WA selesai: ${added} kontak baru, ${updated} diperbarui.`);
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal sinkronisasi kontak dari WhatsApp.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/v1/contacts/${id}`);
      message.success('Contact deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    } catch {
      message.error('Failed to delete contact');
    }
  };

  const handleBulkDelete = async () => {
    try {
      // Typically bulk delete is a custom endpoint, if not we loop
      await Promise.all(selectedRowKeys.map(id => apiClient.delete(`/v1/contacts/${String(id)}`)));
      message.success(`${selectedRowKeys.length} contacts deleted successfully`);
      setSelectedRowKeys([]);
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    } catch {
      message.error('Failed to delete selected contacts');
    }
  };

  const handleFileUpload = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase(),
      complete: async (results) => {
        const rows = results.data as any[];
        if (rows.length === 0) {
          message.error('CSV file is empty');
          return;
        }
        
        setIsImportModalVisible(true);
        setImportStats({ current: 0, total: rows.length, success: 0, failed: 0 });
        setImportProgress(0);

        let successCount = 0;
        let failCount = 0;

        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          try {
            const contactData = {
              name: row.name || row.nama || row['display name'] || row['first name'] || '',
              phone: row.phone || row.phone_number || row.phonenumber || row.nomor || row.no || row.telepon || row['mobile phone'] || row['business phone'] || row['home phone'] || '',
              group: row.group || row.grup || row.categories || ''
            };
            
            if (!contactData.name || !contactData.phone) {
              console.warn(`Row ${i + 1} skipped. Missing name/phone:`, row);
              failCount++;
            } else {
              await apiClient.post('/v1/contacts', contactData);
              successCount++;
            }
          } catch (error: any) {
            console.error(`Row ${i + 1} failed to save. Error:`, error?.response?.data || error?.message);
            failCount++;
          }
          
          setImportStats({ current: i + 1, total: rows.length, success: successCount, failed: failCount });
          setImportProgress(Math.round(((i + 1) / rows.length) * 100));
        }

        queryClient.invalidateQueries({ queryKey: ['contacts'] });
        message.success(`Import finished: ${successCount} success, ${failCount} failed`);
      },
      error: (error: any) => {
        message.error(`Error parsing CSV: ${error.message}`);
      }
    });
    return false; // Prevent default upload behavior
  };

  const handleExport = (type: 'csv' | 'excel' | 'pdf') => {
    if (!contacts || contacts.length === 0) {
      message.warning('No contacts to export');
      return;
    }

    const dataToExport = contacts.map((c) => ({
      Name: c.name,
      Phone: c.phone,
      Group: c.group || '-',
    }));

    if (type === 'csv') {
      const csv = Papa.unparse(dataToExport);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `contacts_${new Date().getTime()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (type === 'excel') {
      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Contacts");
      XLSX.writeFile(workbook, `contacts_${new Date().getTime()}.xlsx`);
    } else if (type === 'pdf') {
      const doc = new jsPDF();
      doc.text("WhatsApp Contacts", 14, 15);
      autoTable(doc, {
        head: [['Name', 'Phone', 'Group']],
        body: dataToExport.map(c => [c.Name, c.Phone, c.Group]),
        startY: 20,
      });
      doc.save(`contacts_${new Date().getTime()}.pdf`);
    }
  };


  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      filteredValue: [searchText],
      onFilter: (value: any, record: Contact) => 
        record.name.toLowerCase().includes(String(value).toLowerCase()) ||
        record.phone.includes(String(value)),
      className: 'font-semibold text-gray-800',
    },
    {
      title: 'Phone Number',
      dataIndex: 'phone',
      key: 'phone',
      className: 'font-mono text-gray-600',
    },
    {
      title: 'Group',
      dataIndex: 'group',
      key: 'group',
      render: (group: string) => group ? (
        <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">
          {group}
        </span>
      ) : (
        <span className="text-gray-400 text-xs italic">-</span>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Contact) => (
        <Space size="middle">
          <Button 
            type="text" 
            icon={<EditOutlined className="text-blue-500 text-lg" />} 
            onClick={() => router.push(`/contacts/edit?id=${record.id}`)}
            title="Edit Contact"
          />
          <Badge 
            count={getUnreadCount(record.phone)} 
            size="small" 
            offset={[-2, 2]}
            style={{ backgroundColor: '#ef4444', fontWeight: 'bold' }}
          >
            <Button 
              type="text" 
              icon={<MessageOutlined className="text-emerald-500 text-lg" />} 
              onClick={() => { 
                setSelectedContact(record); 
                setChatDrawerVisible(true);
                markAsRead(record.phone);
              }} 
            />
          </Badge>
          <Popconfirm
            title="Delete Contact"
            description="Are you sure you want to delete this contact?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined className="text-lg" />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Title level={2} className="!mb-0 !text-2xl sm:!text-3xl font-extrabold text-gray-800 dark:text-white tracking-tight">Contacts</Title>
          <Text className="text-gray-500 dark:text-slate-400 font-medium uppercase tracking-wider text-xs">Manage your WhatsApp audience</Text>
        </div>
        <Space wrap className="w-full sm:w-auto">
          <Dropdown menu={{ items: [
            { key: 'all', label: 'All Contacts' },
            { key: 'active', label: 'Active Contacts' },
            { key: 'inactive', label: 'Inactive Contacts' }
          ]}} placement="bottomRight">
            <Button icon={<FilterOutlined />} size="large" className="btn-filter-gradient !h-10 !rounded-xl font-bold shadow-sm">Filter</Button>
          </Dropdown>
          <Dropdown menu={{ items: [
            { 
              key: 'export', 
              icon: <DownloadOutlined />, 
              label: 'Export',
              children: [
                { key: 'export-csv', label: 'Export as CSV', onClick: () => handleExport('csv') },
                { key: 'export-excel', label: 'Export as Excel', onClick: () => handleExport('excel') },
                { key: 'export-pdf', label: 'Export as PDF', onClick: () => handleExport('pdf') },
              ]
            },
            { key: 'import', label: (
                <Upload 
                  showUploadList={false} 
                  beforeUpload={handleFileUpload}
                  accept=".csv"
                >
                  <div className="flex items-center gap-2"><UploadOutlined /> Import CSV</div>
                </Upload>
              )
            }
          ]}} placement="bottomRight">
            <Button size="large" className="btn-export-gradient !h-10 !rounded-xl font-bold shadow-sm">Data / Export</Button>
          </Dropdown>
          <Button
            icon={<SyncOutlined spin={syncing} />}
            loading={syncing}
            onClick={handleSyncWhatsApp}
            size="large"
            className="!h-10 !rounded-xl font-semibold border-emerald-200 text-emerald-700 hover:!border-emerald-400"
          >
            Sync WA
          </Button>
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => router.push('/contacts/create')} 
            size="large" 
            className="btn-primary-gradient !h-10 !rounded-xl font-bold shadow-md hover:shadow-lg"
          >
            Add Contact
          </Button>
        </Space>
      </div>

      <Card className="shadow-sm rounded-2xl border-gray-100 overflow-hidden" styles={{ body: { padding: '16px' } }}>
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
          <Input
            placeholder="Search by name or phone..."
            prefix={<SearchOutlined className="text-gray-400 mr-2" />}
            onChange={e => setSearchText(e.target.value)}
            className="max-w-md rounded-xl py-2"
          />
          
          {selectedRowKeys.length > 0 && (
            <Popconfirm
              title="Bulk Delete"
              description={`Are you sure you want to delete ${selectedRowKeys.length} selected contacts?`}
              onConfirm={handleBulkDelete}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
            >
              <Button type="primary" danger className="rounded-xl font-semibold">
                Delete Selected ({selectedRowKeys.length})
              </Button>
            </Popconfirm>
          )}
        </div>

        <Table
          rowSelection={{
            selectedRowKeys,
            onChange: (newSelectedRowKeys) => setSelectedRowKeys(newSelectedRowKeys),
          }}
          columns={columns}
          dataSource={contacts}
          rowKey="id"
          loading={isLoading}
          pagination={{ pageSize: 10, className: 'mt-4' }}
          scroll={{ x: 750 }}
          className="border-none"
        />
      </Card>

      <Modal
        title="Importing Contacts"
        open={isImportModalVisible}
        footer={[
          <Button key="close" type="primary" onClick={() => setIsImportModalVisible(false)} disabled={importStats.current < importStats.total}>
            Close
          </Button>
        ]}
        closable={false}
        mask={{ closable: false }}
        centered
      >
        <div className="flex flex-col items-center justify-center py-6 space-y-4">
          <Progress type="circle" percent={importProgress} size={120} />
          <div className="text-center">
            <Text className="text-gray-500 block mb-2">
              Processing {importStats.current} of {importStats.total} contacts
            </Text>
            <div className="flex gap-4 justify-center">
              <Text type="success" className="font-semibold">Success: {importStats.success}</Text>
              <Text type="danger" className="font-semibold">Failed: {importStats.failed}</Text>
            </div>
          </div>
        </div>
      </Modal>

      {/* Chat Drawer Component */}
      <ChatDrawer 
        visible={chatDrawerVisible} 
        onClose={() => setChatDrawerVisible(false)} 
        contact={selectedContact} 
      />
    </div>
  );
}
