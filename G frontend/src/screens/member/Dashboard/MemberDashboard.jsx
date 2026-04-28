import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Card, Row, Col, Statistic, Button, List, Tag, Spin, message, Progress } from "antd";
import { UserOutlined, FireOutlined, CreditCardOutlined, AimOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { memberService } from "../../../services/memberService";
import { workoutService } from "../../../services/workoutService";
import { membershipService } from "../../../services/membershipService";
import { useNavigate } from "react-router-dom";

const MemberDashboard = () => {
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [membership, setMembership] = useState(null);
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const memberId = localStorage.getItem("memberToken");
    if (!memberId) {
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      // Fetch member data
      const memberData = await memberService.getById(memberId);
      setMember(memberData);

      // Try direct workoutPlan first
      let foundWorkout = null;
      const workoutId = memberData.workoutPlan?._id || memberData.workoutPlan;
      
      if (workoutId) {
        try {
          foundWorkout = await workoutService.getById(workoutId);
        } catch (e) {
          console.log("Direct fetch failed:", e.message);
        }
      }

      // If no workout found, search all workouts
      if (!foundWorkout) {
        const allWorkouts = await workoutService.getAll();
        for (const w of allWorkouts) {
          if (w.assignedTo && w.assignedTo.length > 0) {
            const assignedIds = w.assignedTo.map(a => String(a._id || a));
            console.log("Workout:", w.title, "assignedIds:", assignedIds, "looking for:", memberId);
            if (assignedIds.includes(String(memberId))) {
              foundWorkout = w;
              break;
            }
          }
          if (foundWorkout) break;
        }
      }

      setWorkout(foundWorkout);

      // Get memberships
      const membershipsData = await membershipService.getByMember(memberId);
      let activeMembership = null;
      let memberStatus = memberData.membershipStatus || "inactive";
      
      for (const m of membershipsData) {
        if (m.status === "active") {
          activeMembership = m;
          memberStatus = "active";
          break;
        }
      }
      
      if (!activeMembership && membershipsData.length > 0) {
        const latestMembership = membershipsData[0];
        setMembership(latestMembership);
        if (latestMembership.status === "expired") {
          memberStatus = "expired";
        } else if (latestMembership.status === "cancelled") {
          memberStatus = "inactive";
        }
      } else if (activeMembership) {
        setMembership(activeMembership);
      }
      
      setMember({ ...memberData, membershipStatus: memberStatus });
    } catch (error) {
      console.error("Error loading dashboard:", error);
      message.error("Failed to load data: " + error.message);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const bmiCategory = useMemo(() => {
    if (!member?.bmi) return null;
    const bmi = member.bmi;
    if (bmi < 18.5) return { label: "Underweight", color: "#1890ff" };
    if (bmi < 25) return { label: "Normal", color: "#52c41a" };
    if (bmi < 30) return { label: "Overweight", color: "#faad14" };
    return { label: "Obese", color: "#ff4d4f" };
  }, [member?.bmi]);

  const getDaysRemaining = (endDate) => {
    if (!endDate) return 0;
    const oneDay = 24 * 60 * 60 * 1000;
    const diff = new Date(endDate) - new Date();
    return Math.max(0, Math.ceil(diff / oneDay));
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!member) {
    return <div>Unable to load profile</div>;
  }

  const memberStatus = member.membershipStatus || "inactive";

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24}>
          <h2 style={{ margin: 0 }}>Welcome, {member.name}!</h2>
          <p style={{ margin: 0, color: "#666" }}>Here's your fitness overview.</p>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Membership Status"
              value={memberStatus === "active" ? "Active" : memberStatus === "expired" ? "Expired" : "Inactive"}
              prefix={<CreditCardOutlined />}
              valueStyle={{ color: memberStatus === "active" ? "#52c41a" : memberStatus === "expired" ? "#ff4d4f" : "#8c8c8c" }}
            />
            {membership && memberStatus === "active" && (
              <div style={{ marginTop: 8 }}>
                <Progress 
                  percent={Math.round((1 - getDaysRemaining(membership.endDate) / (membership.planType === "yearly" ? 365 : 30)) * 100)}
                  size="small"
                />
                <div style={{ color: "#666", fontSize: 12 }}>
                  {getDaysRemaining(membership.endDate)} days remaining
                </div>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable onClick={() => navigate("/member/profile")}>
            <Statistic
              title="BMI"
              value={member.bmi || "N/A"}
              prefix={<AimOutlined />}
              suffix={<ArrowRightOutlined style={{ fontSize: 14, color: "#1890ff" }} />}
            />
            {bmiCategory && (
              <div style={{ marginTop: 8 }}>
                <Tag color={bmiCategory.color}>{bmiCategory.label}</Tag>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable onClick={() => navigate("/member/workouts")}>
            <Statistic
              title="Workout Plan"
              value={workout ? "Assigned" : "None"}
              prefix={<FireOutlined />}
              valueStyle={{ color: workout ? "#52c41a" : "#8c8c8c" }}
              suffix={<ArrowRightOutlined style={{ fontSize: 14, color: "#1890ff" }} />}
            />
            {workout && (
              <div style={{ marginTop: 8, color: "#666" }}>
                {workout.title}
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Weight"
              value={member.weight || "N/A"}
              suffix="kg"
            />
            <div style={{ marginTop: 8, color: "#666" }}>
              Height: {member.height || "N/A"} cm
            </div>
          </Card>
        </Col>
      </Row>

      {workout && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24}>
            <Card title={`Your Workout: ${workout.title}`} extra={<Button type="link" onClick={() => navigate("/member/workouts")}>View Details</Button>}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={8}>
                  <div style={{ color: "#666" }}>Goal</div>
                  <Tag color="blue">{workout.goal?.replace("_", " ")}</Tag>
                </Col>
                <Col xs={24} sm={8}>
                  <div style={{ color: "#666" }}>Days Per Week</div>
                  <div style={{ fontSize: 18, fontWeight: "bold" }}>{workout.daysPerWeek}</div>
                </Col>
                <Col xs={24} sm={8}>
                  <div style={{ color: "#666" }}>Exercises</div>
                  <div style={{ fontSize: 18, fontWeight: "bold" }}>{workout.exercises?.length || 0}</div>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      )}

      {!workout && (
        <Card style={{ marginBottom: 24 }}>
          <div style={{ textAlign: "center", padding: 24 }}>
            <FireOutlined style={{ fontSize: 48, color: "#8c8c8c" }} />
            <h3>No Workout Plan Assigned</h3>
            <p style={{ color: "#666" }}>Contact your trainer to get a workout plan assigned.</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default MemberDashboard;