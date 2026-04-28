import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Table, Button, Popconfirm, message, Input, Tag, Card, Row, Col, Space } from "antd";
import { PlusOutlined, DeleteOutlined, SearchOutlined, CreditCardOutlined, ExclamationCircleOutlined } from "@ant-design/icons";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { membershipService } from "../../../services/membershipService";

const MembershipsList = ({ onCreate }) => {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [exporting, setExporting] = useState(false);

  const fetchMemberships = useCallback(async () => {
    setLoading(true);
    try {
      const data = await membershipService.getAll();
      setMemberships(data);
    } catch (error) {
      message.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMemberships();
  }, [fetchMemberships]);

  const handleDelete = useCallback(async (id) => {
    try {
      await membershipService.delete(id);
      message.success("Membership cancelled successfully");
      fetchMemberships();
    } catch (error) {
      message.error(error);
    }
  }, [fetchMemberships]);

  const handleExpireCheck = useCallback(async () => {
    try {
      const result = await membershipService.expireCheck();
      message.success("Expiry check completed");
      fetchMemberships();
    } catch (error) {
      message.error(error);
    }
  }, [fetchMemberships]);

  const handleExportPDF = useCallback(async () => {
    if (memberships.length === 0) {
      message.warning("No memberships to export");
      return;
    }
    setExporting(true);
    try {
      const doc = new jsPDF();
      doc.text("Memberships Report", 14, 16);
      autoTable(doc, {
        head: [["Member", "Plan", "Price", "Start Date", "End Date", "Status"]],
        body: memberships.map((m) => [
          m.member?.name || "-",
          m.planType || "-",
          m.price || "-",
          m.startDate ? new Date(m.startDate).toLocaleDateString() : "-",
          m.endDate ? new Date(m.endDate).toLocaleDateString() : "-",
          m.status || "-",
        ]),
        startY: 22,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [24, 144, 255] },
      });
      doc.save(`memberships_${new Date().toISOString().split("T")[0]}.pdf`);
      message.success("PDF exported successfully");
    } catch (error) {
      message.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  }, [memberships]);

  const filteredMemberships = useMemo(() => {
    if (!searchText) return memberships;
    const search = searchText.toLowerCase();
    return memberships.filter(
      (m) =>
        m.member?.name?.toLowerCase().includes(search) ||
        m.member?.email?.toLowerCase().includes(search) ||
        m.planType?.toLowerCase().includes(search)
    );
  }, [memberships, searchText]);

  const stats = useMemo(() => ({
    total: memberships.length,
    active: memberships.filter(m => m.status === "active").length,
    expired: memberships.filter(m => m.status === "expired").length,
    cancelled: memberships.filter(m => m.status === "cancelled").length,
    revenue: memberships.filter(m => m.status === "active").reduce((sum, m) => sum + (m.price || 0), 0),
  }), [memberships]);

  const getStatusColor = (status) => {
    const colors = { active: "green", expired: "red", cancelled: "default" };
    return colors[status] || "default";
  };

  const columns = useMemo(() => [
    {
      title: "Member",
      dataIndex: ["member", "name"],
      key: "member",
      render: (name, record) => name || record.member?.email || "-",
    },
    {
      title: "Plan",
      dataIndex: "planType",
      key: "planType",
      render: (plan) => <Tag color={plan === "yearly" ? "blue" : "green"}>{plan?.toUpperCase()}</Tag>,
    },
    {
      title: "Price (LKR)",
      dataIndex: "price",
      key: "price",
      render: (price) => price?.toLocaleString() || "-",
    },
    {
      title: "Start Date",
      dataIndex: "startDate",
      key: "startDate",
      render: (date) => date ? new Date(date).toLocaleDateString() : "-",
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      key: "endDate",
      render: (date) => date ? new Date(date).toLocaleDateString() : "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="Cancel this membership?"
            description="This action cannot be undone."
            onConfirm={() => handleDelete(record._id)}
            okText="Yes, Cancel"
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
                <CreditCardOutlined /> Membership Management
              </h2>
              <p style={{ margin: 0, color: "#666" }}>Manage memberships</p>
            </div>
          </div>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #1890ff" }}>
            <div style={{ fontSize: 24, fontWeight: "bold" }}>{stats.total}</div>
            <div style={{ color: "#666" }}>Total</div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #52c41a" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#52c41a" }}>{stats.active}</div>
            <div style={{ color: "#666" }}>Active</div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #ff4d4f" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#ff4d4f" }}>{stats.expired}</div>
            <div style={{ color: "#666" }}>Expired</div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #722ed1" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#722ed1" }}>{stats.revenue.toLocaleString()}</div>
            <div style={{ color: "#666" }}>Revenue (LKR)</div>
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <Input
            placeholder="Search by member or plan"
            prefix={<SearchOutlined />}
            style={{ width: 280 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            onClear={() => setSearchText("")}
          />
          <Space>
            <Button 
              icon={<ExclamationCircleOutlined />} 
              onClick={handleExpireCheck}
            >
              Check Expiry
            </Button>
            <Button 
              icon={<CreditCardOutlined />} 
              onClick={handleExportPDF}
              loading={exporting}
              disabled={memberships.length === 0}
            >
              Export PDF
            </Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={onCreate}
            >
              Add Membership
            </Button>
          </Space>
        </div>
        <Table
          columns={columns}
          dataSource={filteredMemberships}
          rowKey="_id"
          loading={loading}
          pagination={{ 
            pageSize: 10,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} memberships`,
          }}
        />
      </Card>
    </div>
  );
};

export default MembershipsList;