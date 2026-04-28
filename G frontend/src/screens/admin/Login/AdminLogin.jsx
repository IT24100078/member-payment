import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, Form, Input, Button, message } from "antd";
import { adminService } from "../../../services/adminService";
import { memberService } from "../../../services/memberService";
import { loginSchema } from "../../../validations/adminValidation";
import { memberLoginSchema } from "../../../validations/memberValidation";
import bgImage from "../../../assets/gym-bg.webp";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const handleAdminLogin = async (values) => {
    setLoading(true);
    try {
      await loginSchema.validate(values);
      const response = await adminService.login(values.email, values.password);
      messageApi.success("Admin login successful!");
      localStorage.setItem("adminToken", response.admin.id);
      localStorage.setItem("userRole", "admin");
      localStorage.setItem("userName", response.admin.name);
      localStorage.setItem("userEmail", response.admin.email);
      navigate("/admin/dashboard");
    } catch (error) {
      messageApi.error(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleMemberLogin = async (values) => {
    setLoading(true);
    try {
      await memberLoginSchema.validate(values);
      const response = await memberService.login(values.email, values.password);
      messageApi.success("Member login successful!");
      localStorage.setItem("memberToken", response.member.id);
      localStorage.setItem("userRole", "member");
      localStorage.setItem("userName", response.member.name);
      localStorage.setItem("userEmail", response.member.email);
      navigate("/member/dashboard");
    } catch (error) {
      messageApi.error(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const items = [
    {
      key: "admin",
      label: "Admin Login",
      children: (
        <Form
          layout="vertical"
          onFinish={handleAdminLogin}
          autoComplete="off"
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: "Please enter email" }]}
          >
            <Input placeholder="admin@fitnessisland.lk" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Please enter password" }]}
          >
            <Input.Password placeholder="Enter password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Login
            </Button>
          </Form.Item>
        </Form>
      ),
    },
    {
      key: "member",
      label: "Member Login",
      children: (
        <Form
          layout="vertical"
          onFinish={handleMemberLogin}
          autoComplete="off"
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: "Please enter email" }]}
          >
            <Input placeholder="member@example.com" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Please enter password" }]}
          >
            <Input.Password placeholder="Enter password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Login
            </Button>
          </Form.Item>
        </Form>
      ),
    },
  ];

  return (
    <div style={styles.container}>
      {contextHolder}
      <div style={styles.card}>
        <h2 style={styles.title}>Gym Management System</h2>
        <Tabs items={items} centered />
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    minWidth:"100vw"
  },
  card: {
    width: 400,
    padding: 24,
    background: "rgba(255, 255, 255, 0.95)",
    borderRadius: 8,
    boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
  },
  title: {
    textAlign: "center",
    marginBottom: 24,
    color: "#1890ff",
  },
};

export default AdminLogin;