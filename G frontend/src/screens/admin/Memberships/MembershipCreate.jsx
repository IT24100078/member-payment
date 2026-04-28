import React, { useState, useEffect, useCallback } from "react";
import { Modal, Form, Select, message } from "antd";
import { membershipService } from "../../../services/membershipService";
import { memberService } from "../../../services/memberService";
import { membershipSchema } from "../../../validations/membershipValidation";

const { Option } = Select;

const PLAN_TYPES = [
  { value: "monthly", label: "Monthly", price: 2500 },
  { value: "yearly", label: "Yearly", price: 25000 },
];

const MembershipCreate = ({ open, onClose, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState([]);

  const fetchMembers = useCallback(async () => {
    try {
      const [membersData, membershipsData] = await Promise.all([
        memberService.getAll(),
        membershipService.getAll(),
      ]);
      const activeMemberIds = new Set(
        membershipsData
          .filter((m) => m.status === "active")
          .map((m) => m.member?._id || m.member)
      );
      const availableMembers = membersData.filter(
        (m) => !activeMemberIds.has(m._id) && m.membershipStatus !== "active"
      );
      setMembers(availableMembers);
    } catch (error) {
      console.error("Failed to fetch members", error);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchMembers();
    }
  }, [open, fetchMembers]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await membershipSchema.validate(values);
      setLoading(true);
      await membershipService.create(values);
      message.success("Membership created successfully");
      form.resetFields();
      onClose();
      onSuccess();
    } catch (error) {
      if (error.name === "ValidationError" && error.errors) {
        message.error(error.errors[0]);
      } else {
        message.error(error.message || "Failed to create membership");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Add Membership"
      open={open}
      onOk={handleSubmit}
      onCancel={onClose}
      confirmLoading={loading}
      width={500}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="member"
          label="Member"
          rules={[{ required: true, message: "Please select member" }]}
        >
          <Select 
            placeholder="Select member"
            showSearch
            optionFilterProp="children"
            allowClear
          >
            {members.map((m) => (
              <Option key={m._id} value={m._id}>
                {m.name} ({m.email})
              </Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item
          name="planType"
          label="Plan Type"
          rules={[{ required: true, message: "Please select plan type" }]}
        >
          <Select placeholder="Select plan type">
            {PLAN_TYPES.map((p) => (
              <Option key={p.value} value={p.value}>
                {p.label} - LKR {p.price.toLocaleString()}
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default MembershipCreate;