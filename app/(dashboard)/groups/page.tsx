"use client";

import React, { useState } from "react";
import {
  Table,
  Button,
  Input,
  Space,
  Card,
  Typography,
  message,
  Popconfirm,
  Upload,
  Dropdown,
  Switch,
  Modal,
  Checkbox,
  Tag,
  Spin,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  FilterOutlined,
  DownloadOutlined,
  UploadOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/axios";
import { useUpdateGroup } from "@/hooks/useGroups";

const { Title, Text } = Typography;

// Mock interfaces
interface Group {
  id: string;
  name: string;
  description: string;
  contactCount: number;
  isActive: boolean;
}

const fetchGroups = async (): Promise<Group[]> => {
  const response = await apiClient.get("/v1/contactgroups");
  return response.data;
};

export default function GroupsPage() {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [membersModalOpen, setMembersModalOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [selectedContactIds, setSelectedContactIds] = useState<number[]>([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [savingMembers, setSavingMembers] = useState(false);
  const queryClient = useQueryClient();
  const updateGroup = useUpdateGroup();

  const { data: groups, isLoading } = useQuery({
    queryKey: ["groups"],
    queryFn: fetchGroups,
  });

  const {
    data: allContacts = [],
    isLoading: loadingContacts,
    refetch: refetchContacts,
  } = useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      const res = await apiClient.get("/v1/contacts");
      return res.data || [];
    },
  });

  const handleOpenMembersModal = async (group: Group) => {
    setActiveGroup(group);
    setMemberSearch("");
    setMembersModalOpen(true);
    const res = await refetchContacts();
    const list = res.data || allContacts;
    const preselected = list
      .filter((c: any) => c.group === group.name)
      .map((c: any) => Number(c.id));
    setSelectedContactIds(preselected);
  };

  const handleSaveMembers = async () => {
    if (!activeGroup) return;
    setSavingMembers(true);
    try {
      const res = await apiClient.put(`/v1/contactgroups/${activeGroup.id}/members`, {
        contactIds: selectedContactIds,
      });
      const memberCount = res.data?.memberCount ?? selectedContactIds.length;
      message.success(`Berhasil menyimpan ${memberCount} anggota ke grup "${activeGroup.name}"`);
      setMembersModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    } catch {
      message.error("Gagal menyimpan anggota grup");
    } finally {
      setSavingMembers(false);
    }
  };

  const filteredModalContacts = allContacts.filter((c: any) => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return true;
    return (c.name || "").toLowerCase().includes(q) || (c.phone || "").toLowerCase().includes(q);
  });

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/v1/contactgroups/${id}`);
      message.success("Group deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    } catch {
      message.error("Failed to delete group");
    }
  };

  const handleToggleActive = async (checked: boolean, record: Group) => {
    try {
      await updateGroup.mutateAsync({ ...record, isActive: checked });
      message.success(`Group ${checked ? "activated" : "deactivated"} successfully`);
    } catch {
      message.error("Failed to update group status");
    }
  };

  const columns = [
    {
      title: "Group Name",
      dataIndex: "name",
      key: "name",
      filteredValue: [searchText],
      onFilter: (value: any, record: Group) =>
        record.name.toLowerCase().includes(String(value).toLowerCase()),
      className: "font-semibold text-indigo-700",
      render: (text: string) => (
        <span className="flex items-center gap-2">
          <TeamOutlined className="text-lg" /> {text}
        </span>
      ),
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      className: "text-gray-500",
    },
    {
      title: "Members",
      dataIndex: "contactCount",
      key: "contactCount",
      render: (count: number) => (
        <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
          {count || 0} Contacts
        </span>
      ),
    },
    {
      title: "Active",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive: boolean, record: Group) => (
        <Switch
          checked={isActive !== false}
          onChange={(checked) => handleToggleActive(checked, record)}
          className={isActive !== false ? "bg-indigo-600" : "bg-gray-300"}
        />
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Group) => (
        <Space size="small">
          <Button
            type="default"
            size="small"
            icon={<UserAddOutlined />}
            onClick={() => handleOpenMembersModal(record)}
            className="!rounded-lg border-emerald-200 text-emerald-700 hover:!border-emerald-400 font-medium"
          ></Button>
          <Button
            type="text"
            icon={<EditOutlined className="text-blue-500 text-lg" />}
            onClick={() => router.push(`/groups/edit?id=${record.id}`)}
            title="Edit Group"
          />
          <Popconfirm
            title="Delete Group"
            description="Are you sure you want to delete this group? All contacts inside will be unassigned."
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
          <Title
            level={2}
            className="!mb-0 !text-2xl sm:!text-3xl font-extrabold text-gray-800 dark:text-white tracking-tight"
          >
            Contact Groups
          </Title>
          <Text className="text-gray-500 dark:text-slate-400 font-medium uppercase tracking-wider text-xs">
            Organize your audience for targeted campaigns
          </Text>
        </div>
        <Space wrap className="w-full sm:w-auto">
          <Dropdown
            menu={{
              items: [
                { key: "all", label: "All Groups" },
                { key: "active", label: "Active Groups" },
                { key: "archived", label: "Archived Groups" },
              ],
            }}
            placement="bottomRight"
          >
            <Button
              icon={<FilterOutlined />}
              size="large"
              className="btn-filter-gradient !h-10 !rounded-xl font-bold shadow-sm"
            >
              Filter
            </Button>
          </Dropdown>
          <Dropdown
            menu={{
              items: [
                { key: "export", icon: <DownloadOutlined />, label: "Export" },
                {
                  key: "import",
                  label: (
                    <Upload
                      showUploadList={false}
                      customRequest={() => message.success("Import started")}
                    >
                      <div className="flex items-center gap-2">
                        <UploadOutlined /> Import CSV/XLSX
                      </div>
                    </Upload>
                  ),
                },
              ],
            }}
            placement="bottomRight"
          >
            <Button
              size="large"
              className="btn-export-gradient !h-10 !rounded-xl font-bold shadow-sm"
            >
              Data / Export
            </Button>
          </Dropdown>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push("/groups/create")}
            size="large"
            className="btn-primary-gradient !h-10 !rounded-xl font-bold shadow-md hover:shadow-lg"
          >
            Create Group
          </Button>
        </Space>
      </div>

      <Card
        className="shadow-sm rounded-2xl border-gray-100 overflow-hidden"
        styles={{ body: { padding: "16px" } }}
      >
        <div className="mb-4">
          <Input
            placeholder="Search groups..."
            prefix={<SearchOutlined className="text-gray-400 mr-2" />}
            onChange={(e) => setSearchText(e.target.value)}
            className="max-w-md rounded-xl py-2"
          />
        </div>

        <Table
          columns={columns}
          dataSource={groups}
          rowKey="id"
          loading={isLoading}
          pagination={{ pageSize: 10, className: "mt-4" }}
          scroll={{ x: 650 }}
          className="border-none"
        />
      </Card>

      <Modal
        title={
          <div>
            <div className="font-bold text-base">
              Kelola Anggota Grup: <span className="text-emerald-600">{activeGroup?.name}</span>
            </div>
            <div className="text-xs text-gray-400 font-normal">
              Checklist kontak yang ingin dimasukkan ke dalam grup ini
            </div>
          </div>
        }
        open={membersModalOpen}
        onCancel={() => setMembersModalOpen(false)}
        onOk={handleSaveMembers}
        confirmLoading={savingMembers}
        okText={`Simpan (${selectedContactIds.length} Dipilih)`}
        cancelText="Batal"
        width={560}
      >
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              placeholder="Cari nama atau nomor kontak..."
              prefix={<SearchOutlined className="text-gray-400" />}
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              allowClear
              className="rounded-lg"
            />
            <Space className="shrink-0">
              <Button
                size="small"
                onClick={() => {
                  const visibleIds = filteredModalContacts.map((c: any) => Number(c.id));
                  setSelectedContactIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
                }}
              >
                Pilih Semua
              </Button>
              <Button
                size="small"
                onClick={() => {
                  const visibleSet = new Set(filteredModalContacts.map((c: any) => Number(c.id)));
                  setSelectedContactIds((prev) => prev.filter((id) => !visibleSet.has(id)));
                }}
              >
                Hapus Pilihan
              </Button>
            </Space>
          </div>

          <div className="max-h-80 overflow-y-auto border border-gray-200 dark:border-slate-700 rounded-xl divide-y divide-gray-100 dark:divide-slate-800">
            {loadingContacts ? (
              <div className="py-10 text-center">
                <Spin />
              </div>
            ) : filteredModalContacts.length === 0 ? (
              <div className="py-8 text-center text-gray-400 text-sm">
                Tidak ada kontak ditemukan.
              </div>
            ) : (
              filteredModalContacts.map((c: any) => {
                const cid = Number(c.id);
                const checked = selectedContactIds.includes(cid);
                return (
                  <label
                    key={cid}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 cursor-pointer hover:bg-emerald-50/50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Checkbox
                        checked={checked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedContactIds((prev) =>
                              prev.includes(cid) ? prev : [...prev, cid],
                            );
                          } else {
                            setSelectedContactIds((prev) => prev.filter((id) => id !== cid));
                          }
                        }}
                      />
                      <div className="min-w-0">
                        <div className="font-medium text-sm text-gray-800 dark:text-gray-200 truncate">
                          {c.name || c.phone}
                        </div>
                        <div className="text-xs text-gray-400 font-mono">{c.phone}</div>
                      </div>
                    </div>
                    {c.group && c.group !== activeGroup?.name && (
                      <Tag className="text-[11px] shrink-0">{c.group}</Tag>
                    )}
                  </label>
                );
              })
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
