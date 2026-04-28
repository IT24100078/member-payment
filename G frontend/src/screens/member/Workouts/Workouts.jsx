import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Card, Row, Col, List, Tag, Empty, Spin, message } from "antd";
import { FireOutlined } from "@ant-design/icons";
import { workoutService } from "../../../services/workoutService";

const Workouts = () => {
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const memberId = localStorage.getItem("memberToken");
    if (!memberId) return;

    setLoading(true);
    try {
      const workoutData = await workoutService.getByMemberId(memberId);
      setWorkout(workoutData);
    } catch (error) {
      // 404 means no workout assigned — leave workout as null
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!workout) {
    return (
      <div>
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24}>
            <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
              <FireOutlined /> My Workouts
            </h2>
            <p style={{ margin: 0, color: "#666" }}>Your assigned workout plans</p>
          </Col>
        </Row>
        <Card>
          <Empty description="No workout plan assigned yet. Contact your trainer." />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24}>
          <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <FireOutlined /> My Workouts
          </h2>
          <p style={{ margin: 0, color: "#666" }}>Your assigned workout plans</p>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title={workout.title} extra={<Tag color="blue">{workout.goal?.replace("_", " ")}</Tag>}>
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col xs={24} sm={8}>
                <div style={{ color: "#666" }}>Goal</div>
                <Tag color="blue">{workout.goal?.replace("_", " ")}</Tag>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ color: "#666" }}>Days Per Week</div>
                <div style={{ fontSize: 18, fontWeight: "bold" }}>{workout.daysPerWeek}</div>
              </Col>
             
            </Row>
            
            {workout.description && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ color: "#666" }}>Description</div>
                <div>{workout.description}</div>
              </div>
            )}

          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Workouts;