import React, { Suspense, lazy, useMemo } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Spin } from "antd";
import AdminLayout from "./components/layout/AdminLayout";
import MemberLayout from "./components/layout/MemberLayout";

const Login = lazy(() => import("./screens/admin/Login/AdminLogin"));
const AdminDashboard = lazy(() => import("./screens/admin/Dashboard/AdminDashboard"));
const Members = lazy(() => import("./screens/admin/Members/Members"));
const Workouts = lazy(() => import("./screens/admin/Workouts/Workouts"));
const Memberships = lazy(() => import("./screens/admin/Memberships/Memberships"));
const Reports = lazy(() => import("./screens/admin/Reports/Reports"));
const Settings = lazy(() => import("./screens/admin/Settings/Settings"));
const Notifications = lazy(() => import("./screens/admin/Notifications/Notifications"));
const MemberDashboard = lazy(() => import("./screens/member/Dashboard/MemberDashboard"));
const MemberWorkouts = lazy(() => import("./screens/member/Workouts/Workouts"));
const MemberMemberships = lazy(() => import("./screens/member/Memberships/Memberships"));
const Profile = lazy(() => import("./screens/member/Profile/Profile"));

const Loading = () => (
  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
    <Spin size="large" />
  </div>
);

function App() {
  const adminRoutes = useMemo(() => (
    <Route path="/admin" element={<AdminLayout />}>
      <Route index element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="members" element={<Members />} />
      <Route path="workouts" element={<Workouts />} />
      <Route path="memberships" element={<Memberships />} />
      <Route path="reports" element={<Reports />} />
      <Route path="settings" element={<Settings />} />
      <Route path="notifications" element={<Notifications />} />
    </Route>
  ), []);

  const memberRoutes = useMemo(() => (
    <Route path="/member" element={<MemberLayout />}>
      <Route index element={<Navigate to="/member/dashboard" replace />} />
      <Route path="dashboard" element={<MemberDashboard />} />
      <Route path="workouts" element={<MemberWorkouts />} />
      <Route path="memberships" element={<MemberMemberships />} />
      <Route path="profile" element={<Profile />} />
    </Route>
  ), []);

  return (
    <Suspense fallback={<Loading />}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          {adminRoutes}
          {memberRoutes}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </Suspense>
  );
}

export default App;