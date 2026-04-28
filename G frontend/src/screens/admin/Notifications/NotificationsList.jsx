import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Table, Button, Popconfirm, message, Input, Tag, Card, Row, Col, Space, Select } from "antd";
import { DeleteOutlined, SearchOutlined, BellOutlined, CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { notificationService } from "../../../services/notificationService";

const { Option } = Select;

const NOTIFICATION_TYPES = [
  { value: "registration", label: "Registration" },
  { value: "membership_expiry", label: "Membership Expiry" },
  { value: "membership_renewal", label: "Membership Renewal" },
  { value: "monthly_report", label: "Monthly Report" },
  { value: "workout_assigned", label: "Workout Assigned" },
  { value: "general", label: "General" },
];

const NotificationsList = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [exporting, setExporting] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notificationService.getAll();
      setNotifications(data);
    } catch (error) {
      message.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleDelete = useCallback(async (id) => {
    try {
      await notificationService.delete(id);
      message.success("Notification deleted successfully");
      fetchNotifications();
    } catch (error) {
      message.error(error);
    }
  }, [fetchNotifications]);

  const handleExportPDF = useCallback(async () => {
    if (notifications.length === 0) {
      message.warning("No notifications to export");
      return;
    }
    setExporting(true);
    try {
      const doc = new jsPDF();
      doc.text("Notifications Report", 14, 16);
      autoTable(doc, {
        head: [["Recipient", "Subject", "Type", "Status", "Date"]],
        body: notifications.map((n) => [
          n.recipient || "-",
          n.subject || "-",
          n.type || "-",
          n.status || "-",
          n.createdAt ? new Date(n.createdAt).toLocaleDateString() : "-",
        ]),
        startY: 22,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [24, 144, 255] },
      });
      doc.save(`notifications_${new Date().toISOString().split("T")[0]}.pdf`);
      message.success("PDF exported successfully");
    } catch (error) {
      message.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    let filtered = notifications;
    
    if (searchText) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.recipient?.toLowerCase().includes(search) ||
          n.subject?.toLowerCase().includes(search)
      );
    }
    
    if (typeFilter) {
      filtered = filtered.filter((n) => n.type === typeFilter);
    }
    
    if (statusFilter) {
      filtered = filtered.filter((n) => n.status === statusFilter);
    }
    
    return filtered;
  }, [notifications, searchText, typeFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: notifications.length,
    sent: notifications.filter((n) => n.status === "sent").length,
    failed: notifications.filter((n) => n.status === "failed").length,
  }), [notifications]);

  const getTypeColor = (type) => {
    const colors = {
      registration: "green",
      membership_expiry: "orange",
      membership_renewal: "blue",
      monthly_report: "purple",
      workout_assigned: "cyan",
      general: "default",
    };
    return colors[type] || "default";
  };

  const columns = useMemo(() => [
    {
      title: "Recipient",
      dataIndex: "recipient",
      key: "recipient",
    },
    {
      title: "Subject",
      dataIndex: "subject",
      key: "subject",
      ellipsis: true,
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (type) => (
        <Tag color={getTypeColor(type)}>
          {type?.replace("_", " ").toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag 
          icon={status === "sent" ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
          color={status === "sent" ? "success" : "error"}
        >
          {status?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => date ? new Date(date).toLocaleString() : "-",
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    },
    {
      title: "Actions",
      key: "actions",
      width: 80,
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="Delete this notification?"
            description="This action cannot be undone."
            onConfirm={() => handleDelete(record._id)}
            okText="Yes, Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ], [handleDelete]);

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                <BellOutlined /> Notifications
              </h2>
              <p style={{ margin: 0, color: "#666" }}>View notification logs</p>
            </div>
          </div>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card size="small" style={{ borderLeft: "3px solid #1890ff" }}>
            <div style={{ fontSize: 24, fontWeight: "bold" }}>{stats.total}</div>
            <div style={{ color: "#666" }}>Total</div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small" style={{ borderLeft: "3px solid #52c41a" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#52c41a" }}>{stats.sent}</div>
            <div style={{ color: "#666" }}>Sent</div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small" style={{ borderLeft: "3px solid #ff4d4f" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#ff4d4f" }}>{stats.failed}</div>
            <div style={{ color: "#666" }}>Failed</div>
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <Space wrap>
            <Input
              placeholder="Search by recipient or subject"
              prefix={<SearchOutlined />}
              style={{ width: 220 }}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
              onClear={() => setSearchText("")}
            />
            <Select
              placeholder="Filter by type"
              style={{ width: 160 }}
              value={typeFilter}
              onChange={setTypeFilter}
              allowClear
            >
              {NOTIFICATION_TYPES.map((t) => (
                <Option key={t.value} value={t.value}>{t.label}</Option>
              ))}
            </Select>
            <Select
              placeholder="Filter by status"
              style={{ width: 120 }}
              value={statusFilter}
              onChange={setStatusFilter}
              allowClear
            >
              <Option value="sent">Sent</Option>
              <Option value="failed">Failed</Option>
            </Select>
          </Space>
          <Button 
            icon={<BellOutlined />} 
            onClick={handleExportPDF}
            loading={exporting}
            disabled={notifications.length === 0}
          >
            Export PDF
          </Button>
        </div>
        <Table
          columns={columns}
          dataSource={filteredNotifications}
          rowKey="_id"
          loading={loading}
          pagination={{ 
            pageSize: 10,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} notifications`,
          }}
        />
      </Card>
    </div>
  );
};

export default NotificationsList;