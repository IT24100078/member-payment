import React, { useState, useEffect, useCallback } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Layout, Menu, Avatar, Dropdown, Modal } from "antd";
import {
  DashboardOutlined,
  FireOutlined,
  CreditCardOutlined,
  UserOutlined,
  LogoutOutlined,
} from "@ant-design/icons";

const { Header, Sider, Content } = Layout;

const MemberLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const name = localStorage.getItem("userName") || "Member";
    setUserName(name);
  }, []);

  const handleLogout = useCallback(() => {
    Modal.confirm({
      title: "Logout",
      content: "Are you sure you want to logout?",
      okText: "Yes, Logout",
      cancelText: "Cancel",
      onOk: () => {
        localStorage.clear();
        navigate("/login");
      },
    });
  }, [navigate]);

  const menuItems = [
    {
      key: "/member/dashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "/member/workouts",
      icon: <FireOutlined />,
      label: "Workouts",
    },
    {
      key: "/member/memberships",
      icon: <CreditCardOutlined />,
      label: "Memberships",
    },
    {
      key: "/member/profile",
      icon: <UserOutlined />,
      label: "Profile",
    },
  ];

  const userMenuItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profile",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      danger: true,
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        breakpoint="lg"
        style={{ position: "fixed", height: "100vh", left: 0, top: 0, bottom: 0, overflow: "auto" }}
      >
        <div style={styles.logo}>
          {collapsed ? "GYM" : "Gym Portal"}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: "margin-left 0.2s" }}>
        <Header style={styles.header}>
          <div style={styles.headerContent}>
            <span style={styles.welcomeText}>Welcome, {userName}</span>
            <Dropdown 
              menu={{ 
                items: userMenuItems,
                onClick: ({ key }) => key === "logout" && handleLogout()
              }} 
              placement="bottomRight"
            >
              <Avatar style={styles.avatar} icon={<UserOutlined />} />
            </Dropdown>
          </div>
        </Header>
        <Content style={{ padding: 24, marginTop: 64, minHeight: "100vh" }}>
          <div style={styles.content}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

const styles = {
  logo: {
    height: 64,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    borderBottom: "1px solid #333",
  },
  header: {
    position: "fixed",
    top: 0,
    right: 0,
    zIndex: 100,
    padding: "0 24px",
    background: "#fff",
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    width: "calc(100% - 200px)",
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
    gap: 16,
  },
  welcomeText: {
    fontSize: 14,
    color: "#333",
  },
  avatar: {
    cursor: "pointer",
    background: "#1890ff",
  },
  content: {
    background: "#fff",
    borderRadius: 8,
    padding: 24,
    minHeight: "calc(100vh - 64px - 48px)",
  },
};

export default MemberLayout;