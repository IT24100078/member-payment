import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Table, Button, Popconfirm, message, Card, Row, Col, Space } from "antd";
import { DeleteOutlined, BarChartOutlined, ReloadOutlined } from "@ant-design/icons";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { reportService } from "../../../services/reportService";
import { membershipService } from "../../../services/membershipService";
import { memberService } from "../../../services/memberService";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const ReportsList = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reportService.getAll();
      setReports(data);
    } catch (error) {
      message.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleGenerate = useCallback(async () => {
    const adminId = localStorage.getItem("adminToken");
    const adminEmail = localStorage.getItem("userEmail");
    
    if (!adminId || !adminEmail) {
      message.error("Please login as admin to generate reports");
      return;
    }

    setGenerating(true);
    try {
      await reportService.generate(adminId, adminEmail);
      message.success("Report generated and sent to email!");
      fetchReports();
    } catch (error) {
      message.error(error);
    } finally {
      setGenerating(false);
    }
  }, [fetchReports]);

  const handleDelete = useCallback(async (id) => {
    try {
      await reportService.delete(id);
      message.success("Report deleted successfully");
      fetchReports();
    } catch (error) {
      message.error(error);
    }
  }, [fetchReports]);

  const latestReport = useMemo(() => {
    if (reports.length === 0) return null;
    return reports[0];
  }, [reports]);

  const chartData = useMemo(() => {
    if (!latestReport) {
      return {
        labels: ["No Data"],
        datasets: [{ data: [1], backgroundColor: ["#e0e0e0"] }],
      };
    }
    return {
      labels: ["Total Members", "Active Memberships", "Expired Memberships", "New Members"],
      datasets: [
        {
          data: [
            latestReport.totalMembers || 0,
            latestReport.activeMemberships || 0,
            latestReport.expiredMemberships || 0,
            latestReport.newMembers || 0,
          ],
          backgroundColor: ["#1890ff", "#52c41a", "#ff4d4f", "#722ed1"],
        },
      ],
    };
  }, [latestReport]);

  const revenueData = useMemo(() => {
    if (!latestReport) {
      return {
        labels: ["No Data"],
        datasets: [{ data: [1], backgroundColor: ["#e0e0e0"] }],
      };
    }
    return {
      labels: ["Revenue"],
      datasets: [
        {
          data: [latestReport.totalRevenue || 0],
          backgroundColor: ["#52c41a"],
        },
      ],
    };
  }, [latestReport]);

  const columns = useMemo(() => [
    {
      title: "Month",
      key: "month",
      render: (_, record) => {
        const date = new Date(record.year, record.month - 1);
        return date.toLocaleString("default", { month: "long", year: "numeric" });
      },
    },
    {
      title: "Total Members",
      dataIndex: "totalMembers",
      key: "totalMembers",
    },
    {
      title: "New Members",
      dataIndex: "newMembers",
      key: "newMembers",
    },
    {
      title: "Active",
      dataIndex: "activeMemberships",
      key: "activeMemberships",
    },
    {
      title: "Expired",
      dataIndex: "expiredMemberships",
      key: "expiredMemberships",
    },
    {
      title: "Revenue (LKR)",
      dataIndex: "totalRevenue",
      key: "totalRevenue",
      render: (val) => val?.toLocaleString() || "-",
    },
    {
      title: "Generated",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => date ? new Date(date).toLocaleDateString() : "-",
    },
    {
      title: "Actions",
      key: "actions",
      width: 80,
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="Delete this report?"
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
                <BarChartOutlined /> Reports
              </h2>
              <p style={{ margin: 0, color: "#666" }}>View and generate reports</p>
            </div>
            <Button 
              type="primary" 
              icon={<ReloadOutlined />} 
              onClick={handleGenerate}
              loading={generating}
            >
              Generate Report
            </Button>
          </div>
        </Col>
      </Row>

      {latestReport && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} md={12}>
            <Card title="Overview">
              <div style={{ height: 250, display: "flex", justifyContent: "center" }}>
                <Doughnut 
                  data={chartData} 
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: "bottom" },
                    },
                  }}
                />
              </div>
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card title="This Month">
              <Row gutter={16}>
                <Col span={24}>
                  <div style={{ fontSize: 32, fontWeight: "bold", color: "#1890ff" }}>
                    {latestReport.totalMembers || 0}
                  </div>
                  <div style={{ color: "#666" }}>Total Members</div>
                </Col>
                <Col span={24} style={{ marginTop: 16 }}>
                  <div style={{ fontSize: 32, fontWeight: "bold", color: "#52c41a" }}>
                    {latestReport.activeMemberships || 0}
                  </div>
                  <div style={{ color: "#666" }}>Active Memberships</div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card title="Revenue">
              <div style={{ height: 180, display: "flex", justifyContent: "center" }}>
                <Bar 
                  data={revenueData} 
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: "y",
                    plugins: { legend: { display: false } },
                  }}
                />
              </div>
              <div style={{ fontSize: 24, fontWeight: "bold", color: "#52c41a", textAlign: "center" }}>
                LKR {(latestReport.totalRevenue || 0).toLocaleString()}
              </div>
            </Card>
          </Col>
        </Row>
      )}

      <Card title="Report History">
        <Table
          columns={columns}
          dataSource={reports}
          rowKey="_id"
          loading={loading}
          pagination={{ 
            pageSize: 10,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} reports`,
          }}
          locale={{ emptyText: "No reports generated yet. Click 'Generate Report' to create one." }}
        />
      </Card>
    </div>
  );
};

export default ReportsList;