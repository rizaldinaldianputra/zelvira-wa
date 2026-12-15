'use client';

import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Card,
  Tag,
  Space,
  Typography,
  message,
  Modal,
  Form,
  InputNumber,
  Select,
  Switch,
  Row,
  Col,
  Statistic,
  Popconfirm,
  Upload,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  ShopOutlined,
  DollarOutlined,
  InboxOutlined,
  TagsOutlined,
  PictureOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  qty: number;
  sku?: string;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
  createdAt?: string;
}

const compressImageToDataUrl = (file: File, maxWidth = 800, quality = 0.8): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
};

const DEFAULT_CATEGORIES = [
  'General',
  'Elektronik',
  'Pakaian & Fashion',
  'Makanan & Minuman',
  'Kesehatan & Kosmetik',
  'Jasa & Layanan',
  'Hardware',
  'Lainnya',
];

export default function ProductsPage() {
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const imageUrl = Form.useWatch('imageUrl', form);
  const queryClient = useQueryClient();

  const fetchProducts = async () => {
    const response = await apiClient.get<Product[]>('/v1/products');
    return response.data || [];
  };

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  const handleOpenCreate = () => {
    setEditingProduct(null);
    form.resetFields();
    form.setFieldsValue({
      category: 'General',
      price: 0,
      qty: 1,
      imageUrl: '',
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    form.setFieldsValue({
      name: product.name,
      category: product.category || 'General',
      price: product.price || 0,
      qty: product.qty || 0,
      description: product.description || '',
      sku: product.sku || '',
      imageUrl: product.imageUrl || '',
      isActive: product.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      if (editingProduct?.id) {
        await apiClient.put(`/v1/products/${editingProduct.id}`, values);
        message.success('Produk berhasil diperbarui!');
      } else {
        await apiClient.post('/v1/products', values);
        message.success('Produk baru berhasil ditambahkan!');
      }
      setModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['products'] });
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiClient.delete(`/v1/products/${id}`);
      message.success('Produk berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['products'] });
    } catch {
      message.error('Gagal menghapus produk');
    }
  };

  // Stats calculation
  const totalProducts = products.length;
  const totalStock = products.reduce((acc, curr) => acc + (curr.qty || 0), 0);
  const uniqueCategories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));

  const filteredProducts = products.filter((item) => {
    const matchSearch =
      !searchText ||
      item.name?.toLowerCase().includes(searchText) ||
      item.category?.toLowerCase().includes(searchText) ||
      item.sku?.toLowerCase().includes(searchText);
    const matchCategory = !categoryFilter || item.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const columns = [
    {
      title: 'Nama Produk',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Product) => (
        <div className="flex items-center gap-3">
          {record.imageUrl ? (
            <img
              src={record.imageUrl}
              alt={text}
              className="w-11 h-11 rounded-lg object-cover border border-gray-200 dark:border-gray-700 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 shrink-0">
              <PictureOutlined />
            </div>
          )}
          <div className="min-w-0">
            <div className="font-bold text-gray-900 dark:text-white text-base">{text}</div>
            {record.sku && (
              <div className="text-xs text-gray-400 font-mono">SKU: {record.sku}</div>
            )}
            {record.description && (
              <div className="text-xs text-gray-500 line-clamp-1 mt-0.5">{record.description}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Kategori',
      dataIndex: 'category',
      key: 'category',
      render: (cat: string) => (
        <Tag color="geekblue" className="px-2 py-0.5 rounded font-medium">
          {cat || 'General'}
        </Tag>
      ),
    },
    {
      title: 'Harga',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => (
        <span className="font-bold text-gray-800 dark:text-gray-200">
          Rp {(price || 0).toLocaleString('id-ID')}
        </span>
      ),
    },
    {
      title: 'Stok / Qty',
      dataIndex: 'qty',
      key: 'qty',
      render: (qty: number) => {
        const val = qty || 0;
        return (
          <Tag color={val > 0 ? 'success' : 'error'} className="font-bold px-2 py-0.5 rounded">
            {val > 0 ? `${val} Unit` : 'Habis'}
          </Tag>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive?: boolean) => (
        <Tag color={isActive !== false ? 'green' : 'default'}>
          {isActive !== false ? 'Aktif' : 'Nonaktif'}
        </Tag>
      ),
    },
    {
      title: 'Aksi',
      key: 'action',
      render: (_: any, record: Product) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined className="text-blue-500 text-base" />}
            onClick={() => handleOpenEdit(record)}
            title="Edit Produk"
          />
          <Popconfirm
            title="Hapus Produk?"
            description={`Yakin ingin menghapus ${record.name}?`}
            onConfirm={() => handleDelete(record.id)}
            okText="Hapus"
            cancelText="Batal"
            okButtonProps={{ danger: true }}
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined className="text-base" />}
              title="Hapus Produk"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Title level={2} className="!mb-0 !text-2xl font-bold text-gray-800 dark:text-white tracking-tight">
            Katalog Produk
          </Title>
          <Text className="text-gray-500 dark:text-slate-400 font-medium text-sm mt-1">
            Kelola master data produk, kategori, harga, dan kuantitas stok untuk broadcast campaign
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          className="bg-indigo-600 hover:bg-indigo-700 !rounded-xl font-semibold shadow-md"
          onClick={handleOpenCreate}
        >
          Tambah Produk
        </Button>
      </div>

      {/* Stats Summary */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card className="rounded-2xl shadow-sm border-gray-100 dark:border-slate-800 dark:bg-slate-900">
            <Statistic
              title={<span className="text-gray-500 font-medium">Total Produk</span>}
              value={totalProducts}
              prefix={<ShopOutlined className="text-indigo-600 mr-2" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="rounded-2xl shadow-sm border-gray-100 dark:border-slate-800 dark:bg-slate-900">
            <Statistic
              title={<span className="text-gray-500 font-medium">Total Unit Stok</span>}
              value={totalStock}
              prefix={<InboxOutlined className="text-green-600 mr-2" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="rounded-2xl shadow-sm border-gray-100 dark:border-slate-800 dark:bg-slate-900">
            <Statistic
              title={<span className="text-gray-500 font-medium">Kategori Aktif</span>}
              value={uniqueCategories.length}
              prefix={<TagsOutlined className="text-purple-600 mr-2" />}
            />
          </Card>
        </Col>
      </Row>

      {/* Main Table Card */}
      <Card className="rounded-2xl shadow-sm border-gray-100 dark:border-slate-800 dark:bg-slate-900">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <Input
            placeholder="Cari nama, SKU, atau kategori produk..."
            prefix={<SearchOutlined className="text-gray-400" />}
            className="rounded-xl max-w-md h-10"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value.toLowerCase())}
            allowClear
          />
          <Select
            placeholder="Filter Kategori"
            allowClear
            className="w-full sm:w-48 h-10"
            value={categoryFilter}
            onChange={setCategoryFilter}
          >
            {uniqueCategories.map((c) => (
              <Option key={c} value={c}>
                {c}
              </Option>
            ))}
          </Select>
        </div>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={filteredProducts}
          loading={isLoading}
          pagination={{ pageSize: 10, showTotal: (total) => `Total ${total} produk` }}
          scroll={{ x: 750 }}
        />
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        title={
          <div className="text-lg font-bold text-gray-800 dark:text-white pb-2 border-b">
            {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
          </div>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSave}
        confirmLoading={saving}
        okText="Simpan Produk"
        cancelText="Batal"
        width={580}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="pt-4" requiredMark={false}>
          <Form.Item
            name="name"
            label={<span className="font-semibold text-gray-700 dark:text-gray-300">Nama Produk</span>}
            rules={[{ required: true, message: 'Masukkan nama produk!' }]}
          >
            <Input placeholder="Contoh: Kopi Robusta Premium 250gr" className="rounded-lg h-10" />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="category"
                label={<span className="font-semibold text-gray-700 dark:text-gray-300">Kategori</span>}
                rules={[{ required: true, message: 'Pilih kategori!' }]}
              >
                <Select placeholder="Pilih atau ketik kategori" className="rounded-lg h-10">
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <Option key={cat} value={cat}>
                      {cat}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="sku"
                label={<span className="font-semibold text-gray-700 dark:text-gray-300">SKU (Opsional)</span>}
              >
                <Input placeholder="Otomatis jika kosong" className="rounded-lg h-10 font-mono" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="price"
                label={<span className="font-semibold text-gray-700 dark:text-gray-300">Harga (Rp)</span>}
                rules={[{ required: true, message: 'Masukkan harga!' }]}
              >
                <InputNumber
                  className="w-full rounded-lg h-10 flex items-center"
                  formatter={(val) => `Rp ${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
                  parser={(val) => (val ? Number(val.replace(/Rp\s?|(\.*)/g, '')) : 0) as any}
                  min={0}
                  placeholder="0"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="qty"
                label={<span className="font-semibold text-gray-700 dark:text-gray-300">Stok Kuantitas (Qty)</span>}
                rules={[{ required: true, message: 'Masukkan stok!' }]}
              >
                <InputNumber className="w-full rounded-lg h-10 flex items-center" min={0} placeholder="1" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label={<span className="font-semibold text-gray-700 dark:text-gray-300">Deskripsi Produk (Opsional)</span>}
          >
            <TextArea rows={3} placeholder="Keterangan singkat produk..." className="rounded-lg" />
          </Form.Item>

          <Form.Item
            name="imageUrl"
            label={<span className="font-semibold text-gray-700 dark:text-gray-300">Gambar Produk (Opsional, ikut terkirim di WA)</span>}
          >
            <div className="space-y-3">
              <Input type="hidden" />
              <div className="flex flex-wrap items-center gap-3">
                <Upload
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={async (file) => {
                    try {
                      const compressed = await compressImageToDataUrl(file);
                      form.setFieldValue('imageUrl', compressed);
                      message.success('Gambar produk berhasil dimuat');
                    } catch (err: any) {
                      message.error(err?.message || 'Gagal memproses gambar');
                    }
                    return false;
                  }}
                >
                  <Button icon={<PictureOutlined />} className="rounded-lg">
                    {imageUrl ? 'Ganti Gambar' : 'Upload Gambar Produk'}
                  </Button>
                </Upload>
                {imageUrl && (
                  <Button
                    danger
                    type="text"
                    icon={<CloseCircleOutlined />}
                    onClick={() => form.setFieldValue('imageUrl', '')}
                  >
                    Hapus Gambar
                  </Button>
                )}
              </div>
              {imageUrl && (
                <div className="inline-block rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-1.5">
                  <img
                    src={imageUrl}
                    alt="Preview produk"
                    className="max-h-36 w-auto rounded-lg object-contain"
                  />
                </div>
              )}
            </div>
          </Form.Item>

          <Form.Item
            name="isActive"
            valuePropName="checked"
            label={<span className="font-semibold text-gray-700 dark:text-gray-300">Status Produk Aktif</span>}
          >
            <Switch checkedChildren="Aktif" unCheckedChildren="Nonaktif" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
