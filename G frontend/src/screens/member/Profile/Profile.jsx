import React, { useState, useEffect, useCallback } from "react";
import { Card, Row, Col, Form, Input, InputNumber, Button, Popconfirm, message, Avatar, Divider } from "antd";
import { UserOutlined, SaveOutlined, DeleteOutlined } from "@ant-design/icons";
import { memberService } from "../../../services/memberService";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [member, setMember] = useState(null);

  const fetchMember = useCallback(async () => {
    const memberId = localStorage.getItem("memberToken");
    if (!memberId) {
      navigate("/login");
      return;
    }

    try {
      const data = await memberService.getById(memberId);
      setMember(data);
      form.setFieldsValue({
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        weight: data.weight,
        height: data.height,
      });
    } catch (error) {
      message.error("Failed to load profile");
    }
  }, [form, navigate]);

  useEffect(() => {
    fetchMember();
  }, [fetchMember]);

  const handleUpdate = useCallback(async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const memberId = localStorage.getItem("memberToken");
      await memberService.update(memberId, values);
      message.success("Profile updated successfully");
      localStorage.setItem("userName", values.name);
      fetchMember();
    } catch (error) {
      if (error.name === "ValidationError" && error.errors) {
        message.error(error.errors[0]);
      } else {
        message.error(error.message || "Failed to update profile");
      }
    } finally {
      setLoading(false);
    }
  }, [form, fetchMember]);

  const handleDelete = useCallback(async () => {
    try {
      setDeleting(true);
      const memberId = localStorage.getItem("memberToken");
      await memberService.delete(memberId);
      message.success("Account deleted successfully");
      localStorage.clear();
      navigate("/login");
    } catch (error) {
      message.error(error.message || "Failed to delete account");
    } finally {
      setDeleting(false);
    }
  }, [navigate]);

  const calculateBMI = (weight, height) => {
    if (!weight || !height) return null;
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(2);
  };

  const bmi = member ? calculateBMI(member.weight, member.height) : null;

  const getBMICategory = (bmiValue) => {
    if (!bmiValue) return null;
    const bmi = parseFloat(bmiValue);
    if (bmi < 18.5) return { label: "Underweight", color: "#1890ff" };
    if (bmi < 25) return { label: "Normal", color: "#52c41a" };
    if (bmi < 30) return { label: "Overweight", color: "#faad14" };
    return { label: "Obese", color: "#ff4d4f" };
  };

  const bmiCategory = getBMICategory(bmi);

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card>
            <div style={{ textAlign: "center", padding: "24px 0" }}>
              <Avatar size={100} icon={<UserOutlined />} style={{ background: "#1890ff" }} />
              <h3 style={{ marginTop: 16, marginBottom: 4 }}>{member?.name}</h3>
              <p style={{ color: "#666", marginBottom: 16 }}>{member?.email}</p>
              
              <Divider />
              
              <div style={{ textAlign: "left" }}>
                <Row gutter={16} style={{ marginBottom: 8 }}>
                  <Col span={12}>
                    <div style={{ color: "#666" }}>Phone</div>
                    <div>{member?.phone || "-"}</div>
                  </Col>
                  <Col span={12}>
                    <div style={{ color: "#666" }}>Membership</div>
                    <span style={{ 
                      color: member?.membershipStatus === "active" ? "#52c41a" : "#8c8c8c",
                      textTransform: "uppercase"
                    }}>
                      {member?.membershipStatus || "inactive"}
                    </span>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col span={12}>
                    <div style={{ color: "#666" }}>BMI</div>
                    <div style={{ fontSize: 18, fontWeight: "bold" }}>
                      {bmi || "N/A"}
                      {bmiCategory && (
                        <span style={{ fontSize: 12, marginLeft: 8, color: bmiCategory.color }}>
                          ({bmiCategory.label})
                        </span>
                      )}
                    </div>
                  </Col>
                </Row>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card title="Edit Profile">
            <Form form={form} layout="vertical">
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item name="name" label="Name">
                    <Input placeholder="Enter your name" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="phone" label="Phone">
                    <Input placeholder="Enter phone number" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="email" label="Email">
                <Input disabled />
              </Form.Item>
              <Form.Item name="address" label="Address">
                <Input.TextArea rows={2} placeholder="Enter address" />
              </Form.Item>
              
              <Divider>Body Metrics</Divider>
              
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item name="weight" label="Weight (kg)">
                    <InputNumber min={0} max={300} style={{ width: "100%" }} placeholder="Enter weight" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="height" label="Height (cm)">
                    <InputNumber min={0} max={250} style={{ width: "100%" }} placeholder="Enter height" />
                  </Form.Item>
                </Col>
              </Row>
              
              <Form.Item>
                <Button 
                  type="primary" 
                  icon={<SaveOutlined />} 
                  onClick={handleUpdate}
                  loading={loading}
                >
                  Save Changes
                </Button>
              </Form.Item>
            </Form>
          </Card>

          <Card title="Danger Zone" style={{ marginTop: 16 }} bordered={false}>
            <Popconfirm
              title="Delete Account"
              description="Are you sure? This action cannot be undone and all your data will be permanently deleted."
              onConfirm={handleDelete}
              okText="Yes, Delete My Account"
              okButtonProps={{ danger: true }}
              cancelText="Cancel"
            >
              <Button danger icon={<DeleteOutlined />} loading={deleting}>
                Delete My Account
              </Button>
            </Popconfirm>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Profile;