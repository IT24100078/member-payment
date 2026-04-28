import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Card, Row, Col, Table, Tag, Empty, Spin, Progress, message } from "antd";
import { CreditCardOutlined } from "@ant-design/icons";
import { membershipService } from "../../../services/membershipService";

const MemberMemberships = () => {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const memberId = localStorage.getItem("memberToken");
    if (!memberId) return;

    setLoading(true);
    try {
      const data = await membershipService.getByMember(memberId);
      setMemberships(data);
    } catch (error) {
      message.error("Failed to load memberships");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeMembership = useMemo(() => {
    return memberships.find(m => m.status === "active");
  }, [memberships]);

  const getDaysRemaining = (endDate) => {
    if (!endDate) return 0;
    const oneDay = 24 * 60 * 60 * 1000;
    const diff = new Date(endDate) - new Date();
    return Math.max(0, Math.ceil(diff / oneDay));
  };

  const columns = useMemo(() => [
    {
      title: "Plan",
      dataIndex: "planType",
      key: "planType",
      render: (plan) => <Tag color={plan === "yearly" ? "blue" : "green"}>{plan?.toUpperCase()}</Tag>,
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (price) => `LKR ${price?.toLocaleString()}`,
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
      title: "Days Left",
      key: "daysLeft",
      render: (_, record) => record.status === "active" ? getDaysRemaining(record.endDate) : "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "active" ? "green" : status === "expired" ? "red" : "default"}>
          {status?.toUpperCase()}
        </Tag>
      ),
    },
  ], []);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24}>
          <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <CreditCardOutlined /> My Memberships
          </h2>
          <p style={{ margin: 0, color: "#666" }}>Your membership history</p>
        </Col>
      </Row>

      {activeMembership && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24}>
            <Card title="Current Membership" bordered={false}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <div style={{ fontSize: 24, fontWeight: "bold", color: "#52c41a" }}>
                    Active
                  </div>
                  <div style={{ color: "#666" }}>Status</div>
                </Col>
                <Col xs={24} sm={12}>
                  <div style={{ fontSize: 24, fontWeight: "bold" }}>
                    LKR {activeMembership.price?.toLocaleString()}
                  </div>
                  <div style={{ color: "#666" }}>Price</div>
                </Col>
                <Col xs={24} sm={12}>
                  <div style={{ fontSize: 24, fontWeight: "bold" }}>
                    {activeMembership.planType?.toUpperCase()}
                  </div>
                  <div style={{ color: "#666" }}>Plan</div>
                </Col>
                <Col xs={24} sm={12}>
                  <div style={{ fontSize: 24, fontWeight: "bold" }}>
                    {getDaysRemaining(activeMembership.endDate)}
                  </div>
                  <div style={{ color: "#666" }}>Days Remaining</div>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      )}

      <Card title="Membership History">
        <Table
          columns={columns}
          dataSource={memberships}
          rowKey="_id"
          pagination={false}
          locale={{ emptyText: "No memberships found" }}
        />
      </Card>
    </div>
  );
};

export default MemberMemberships;