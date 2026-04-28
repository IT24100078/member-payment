import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Table, Button, Popconfirm, message, Input, Tag, Card, Row, Col, Space } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, FilePdfOutlined, SearchOutlined, TeamOutlined } from "@ant-design/icons";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { memberService } from "../../../services/memberService";

const MembersList = ({ onEdit, onCreate }) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [exporting, setExporting] = useState(false);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await memberService.getAll();
      setMembers(data);
    } catch (error) {
      message.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleDelete = useCallback(async (id) => {
    try {
      await memberService.delete(id);
      message.success("Member deleted successfully");
      fetchMembers();
    } catch (error) {
      message.error(error);
    }
  }, [fetchMembers]);

  const handleExportPDF = useCallback(async () => {
    if (members.length === 0) {
      message.warning("No members to export");
      return;
    }
    setExporting(true);
    try {
      const doc = new jsPDF();
      doc.text("Members Report", 14, 16);
      autoTable(doc, {
        head: [["Name", "Email", "Phone", "BMI", "Status"]],
        body: members.map((m) => [
          m.name || "-",
          m.email || "-",
          m.phone || "-",
          m.bmi || "-",
          m.membershipStatus || "-",
        ]),
        startY: 22,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [24, 144, 255] },
      });
      doc.save(`members_${new Date().toISOString().split("T")[0]}.pdf`);
      message.success("PDF exported successfully");
    } catch (error) {
      message.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  }, [members]);

  const filteredMembers = useMemo(() => {
    if (!searchText) return members;
    const search = searchText.toLowerCase();
    return members.filter(
      (m) =>
        m.name?.toLowerCase().includes(search) ||
        m.email?.toLowerCase().includes(search) ||
        m.phone?.includes(search)
    );
  }, [members, searchText]);

  const stats = useMemo(() => ({
    total: members.length,
    active: members.filter(m => m.membershipStatus === "active").length,
    inactive: members.filter(m => m.membershipStatus === "inactive").length,
    expired: members.filter(m => m.membershipStatus === "expired").length,
  }), [members]);

  const getStatusColor = (status) => {
    const colors = { active: "green", inactive: "default", expired: "red" };
    return colors[status] || "default";
  };

  const columns = useMemo(() => [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name?.localeCompare(b.name),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "BMI",
      dataIndex: "bmi",
      key: "bmi",
      render: (bmi) => bmi || <span style={{ color: "#999" }}>-</span>,
    },
    // {
    //   title: "Status",
    //   dataIndex: "membershipStatus",
    //   key: "membershipStatus",
    //   render: (status) => (
    //     <Tag color={getStatusColor(status)}>
    //       {status?.toUpperCase()}
    //     </Tag>
    //   ),
    // },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => onEdit(record)}
          />
          <Popconfirm
            title="Delete this member?"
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
  ], [onEdit, handleDelete]);

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                <TeamOutlined /> Member Management
              </h2>
              <p style={{ margin: 0, color: "#666" }}>Manage your gym members</p>
            </div>
          </div>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #1890ff" }}>
            <div style={{ fontSize: 24, fontWeight: "bold" }}>{stats.total}</div>
            <div style={{ color: "#666" }}>Total Members</div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #52c41a" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#52c41a" }}>{stats.active}</div>
            <div style={{ color: "#666" }}>Active</div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #8c8c8c" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#8c8c8c" }}>{stats.inactive}</div>
            <div style={{ color: "#666" }}>Inactive</div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #ff4d4f" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#ff4d4f" }}>{stats.expired}</div>
            <div style={{ color: "#666" }}>Expired</div>
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <Input
            placeholder="Search by name, email or phone"
            prefix={<SearchOutlined />}
            style={{ width: 280 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            onClear={() => setSearchText("")}
          />
          <Space>
            <Button 
              icon={<FilePdfOutlined />} 
              onClick={handleExportPDF}
              loading={exporting}
              disabled={members.length === 0}
            >
              Export PDF
            </Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={onCreate}
            >
              Add Member
            </Button>
          </Space>
        </div>
        <Table
          columns={columns}
          dataSource={filteredMembers}
          rowKey="_id"
          loading={loading}
          pagination={{ 
            pageSize: 10,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} members`,
          }}
        />
      </Card>
    </div>
  );
};

export default MembersList;