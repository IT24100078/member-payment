import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Table, Button, Popconfirm, message, Input, Tag, Card, Row, Col, Space } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, FilePdfOutlined, SearchOutlined, FireOutlined } from "@ant-design/icons";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { workoutService } from "../../../services/workoutService";

const WorkoutsList = ({ onEdit, onCreate }) => {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [exporting, setExporting] = useState(false);

  const fetchWorkouts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await workoutService.getAll();
      setWorkouts(data);
    } catch (error) {
      message.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkouts();
  }, [fetchWorkouts]);

  const handleDelete = useCallback(async (id) => {
    try {
      await workoutService.delete(id);
      message.success("Workout deleted successfully");
      fetchWorkouts();
    } catch (error) {
      message.error(error);
    }
  }, [fetchWorkouts]);

  const handleExportPDF = useCallback(async () => {
    if (workouts.length === 0) {
      message.warning("No workouts to export");
      return;
    }
    setExporting(true);
    try {
      const doc = new jsPDF();
      doc.text("Workouts Report", 14, 16);
      autoTable(doc, {
        head: [["Title", "Goal", "Days/Week", "Exercises", "Members"]],
        body: workouts.map((w) => [
          w.title || "-",
          w.goal || "-",
          w.daysPerWeek || "-",
          w.exercises?.length || 0,
          w.assignedTo?.length || 0,
        ]),
        startY: 22,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [24, 144, 255] },
      });
      doc.save(`workouts_${new Date().toISOString().split("T")[0]}.pdf`);
      message.success("PDF exported successfully");
    } catch (error) {
      message.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  }, [workouts]);

  const filteredWorkouts = useMemo(() => {
    if (!searchText) return workouts;
    const search = searchText.toLowerCase();
    return workouts.filter(
      (w) =>
        w.title?.toLowerCase().includes(search) ||
        w.goal?.toLowerCase().includes(search) ||
        w.description?.toLowerCase().includes(search)
    );
  }, [workouts, searchText]);

  const stats = useMemo(() => ({
    total: workouts.length,
    muscleGain: workouts.filter(w => w.goal === "muscle_gain").length,
    weightLoss: workouts.filter(w => w.goal === "weight_loss").length,
    endurance: workouts.filter(w => w.goal === "endurance").length,
  }), [workouts]);

  const getGoalColor = (goal) => {
    const colors = { 
      muscle_gain: "red", 
      weight_loss: "green", 
      endurance: "blue",
      flexibility: "purple",
      general: "default"
    };
    return colors[goal] || "default";
  };

  const columns = useMemo(() => [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      sorter: (a, b) => a.title?.localeCompare(b.title),
    },
    {
      title: "Goal",
      dataIndex: "goal",
      key: "goal",
      render: (goal) => (
        <Tag color={getGoalColor(goal)}>
          {goal?.replace("_", " ").toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Days/Week",
      dataIndex: "daysPerWeek",
      key: "daysPerWeek",
    },
    {
      title: "Exercises",
      dataIndex: "exercises",
      key: "exercises",
      render: (ex) => ex?.length || 0,
    },
    {
      title: "Assigned",
      dataIndex: "assignedTo",
      key: "assignedTo",
      render: (arr) => arr?.length || 0,
    },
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
            title="Delete this workout?"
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
                <FireOutlined /> Workout Management
              </h2>
              <p style={{ margin: 0, color: "#666" }}>Manage workout plans</p>
            </div>
          </div>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #1890ff" }}>
            <div style={{ fontSize: 24, fontWeight: "bold" }}>{stats.total}</div>
            <div style={{ color: "#666" }}>Total Workouts</div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #ff4d4f" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#ff4d4f" }}>{stats.muscleGain}</div>
            <div style={{ color: "#666" }}>Muscle Gain</div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #52c41a" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#52c41a" }}>{stats.weightLoss}</div>
            <div style={{ color: "#666" }}>Weight Loss</div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card size="small" style={{ borderLeft: "3px solid #722ed1" }}>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#722ed1" }}>{stats.endurance}</div>
            <div style={{ color: "#666" }}>Endurance</div>
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <Input
            placeholder="Search by title, goal or description"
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
              disabled={workouts.length === 0}
            >
              Export PDF
            </Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={onCreate}
            >
              Add Workout
            </Button>
          </Space>
        </div>
        <Table
          columns={columns}
          dataSource={filteredWorkouts}
          rowKey="_id"
          loading={loading}
          pagination={{ 
            pageSize: 10,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} workouts`,
          }}
        />
      </Card>
    </div>
  );
};

export default WorkoutsList;