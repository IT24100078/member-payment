import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Row, Col, Statistic, Button, List, Tag, Spin, message } from "antd";
import { TeamOutlined, FireOutlined, CreditCardOutlined, RiseOutlined, ArrowRightOutlined, UserAddOutlined, CalendarOutlined, BellOutlined } from "@ant-design/icons";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import { memberService } from "../../../services/memberService";
import { workoutService } from "../../../services/workoutService";
import { membershipService } from "../../../services/membershipService";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [membersData, workoutsData, membershipsData] = await Promise.all([
        memberService.getAll(),
        workoutService.getAll(),
        membershipService.getAll(),
      ]);
      setMembers(membersData);
      setWorkouts(workoutsData);
      setMemberships(membershipsData);
    } catch (error) {
      message.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const stats = useMemo(() => ({
    totalMembers: members.length,
    activeMembers: members.filter(m => m.membershipStatus === "active").length,
    totalWorkouts: workouts.length,
    totalMemberships: memberships.length,
    activeMemberships: memberships.filter(m => m.status === "active").length,
    revenue: memberships.filter(m => m.status === "active").reduce((sum, m) => sum + (m.price || 0), 0),
  }), [members, workouts, memberships]);

  const membershipChartData = useMemo(() => ({
    labels: ["Active", "Expired", "Cancelled", "Inactive Members"],
    datasets: [{
      data: [
        stats.activeMemberships,
        memberships.filter(m => m.status === "expired").length,
        memberships.filter(m => m.status === "cancelled").length,
        members.filter(m => m.membershipStatus !== "active").length,
      ],
      backgroundColor: ["#52c41a", "#ff4d4f", "#8c8c8c", "#1890ff"],
    }],
  }), [memberships, members, stats]);

  const workoutsChartData = useMemo(() => ({
    labels: ["Muscle Gain", "Weight Loss", "Endurance", "Flexibility", "General"],
    datasets: [{
      label: "Workouts",
      data: [
        workouts.filter(w => w.goal === "muscle_gain").length,
        workouts.filter(w => w.goal === "weight_loss").length,
        workouts.filter(w => w.goal === "endurance").length,
        workouts.filter(w => w.goal === "flexibility").length,
        workouts.filter(w => w.goal === "general").length,
      ],
      backgroundColor: "#1890ff",
    }],
  }), [workouts]);

  const recentMembers = useMemo(() => {
    return [...members]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [members]);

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
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 style={{ margin: 0 }}>Dashboard</h2>
              <p style={{ margin: 0, color: "#666" }}>Welcome back! Here's your gym overview.</p>
            </div>
          </div>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable onClick={() => navigate("/admin/members")}>
            <Statistic
              title="Total Members"
              value={stats.totalMembers}
              prefix={<TeamOutlined />}
              suffix={<ArrowRightOutlined style={{ fontSize: 14, color: "#1890ff" }} />}
            />
            <div style={{ color: "#52c41a", marginTop: 8 }}>
              {stats.activeMembers} active memberships
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable onClick={() => navigate("/admin/workouts")}>
            <Statistic
              title="Workout Plans"
              value={stats.totalWorkouts}
              prefix={<FireOutlined />}
              suffix={<ArrowRightOutlined style={{ fontSize: 14, color: "#1890ff" }} />}
            />
            <div style={{ color: "#722ed1", marginTop: 8 }}>
              {workouts.reduce((sum, w) => sum + (w.assignedTo?.length || 0), 0)} assigned
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable onClick={() => navigate("/admin/memberships")}>
            <Statistic
              title="Memberships"
              value={stats.totalMemberships}
              prefix={<CreditCardOutlined />}
              suffix={<ArrowRightOutlined style={{ fontSize: 14, color: "#1890ff" }} />}
            />
            <div style={{ color: "#52c41a", marginTop: 8 }}>
              {stats.activeMemberships} active
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Revenue"
              value={stats.revenue}
              prefix={<RiseOutlined />}
              valueStyle={{ color: "#52c41a" }}
              suffix="LKR"
            />
            <div style={{ color: "#666", marginTop: 8 }}>From active memberships</div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Membership Status">
            <div style={{ height: 250 }}>
              <Doughnut
                data={membershipChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: "bottom" } },
                }}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Workouts by Goal">
            <div style={{ height: 250 }}>
              <Bar
                data={workoutsChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  indexAxis: "y",
                  plugins: { legend: { display: false } },
                }}
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title="Recent Members"
            extra={<Button type="link" onClick={() => navigate("/admin/members")}>View All</Button>}
          >
            <List
              dataSource={recentMembers}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<UserAddOutlined style={{ fontSize: 20, color: "#1890ff" }} />}
                    title={item.name}
                    description={item.email}
                  />
                  <Tag color={item.membershipStatus === "active" ? "green" : "default"}>
                    {item.membershipStatus}
                  </Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title="Quick Actions"
            extra={<Button type="link" onClick={() => navigate("/admin/notifications")}>View All</Button>}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Button 
                  type="primary" 
                  icon={<UserAddOutlined />} 
                  block 
                  onClick={() => navigate("/admin/members")}
                >
                  Add Member
                </Button>
              </Col>
              <Col span={12}>
                <Button 
                  type="primary" 
                  icon={<FireOutlined />} 
                  block 
                  onClick={() => navigate("/admin/workouts")}
                >
                  Create Workout
                </Button>
              </Col>
              <Col span={12}>
                <Button 
                  type="primary" 
                  icon={<CreditCardOutlined />} 
                  block 
                  onClick={() => navigate("/admin/memberships")}
                >
                  New Membership
                </Button>
              </Col>
              <Col span={12}>
                <Button 
                  icon={<CalendarOutlined />} 
                  block 
                  onClick={() => navigate("/admin/reports")}
                >
                  Generate Report
                </Button>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;