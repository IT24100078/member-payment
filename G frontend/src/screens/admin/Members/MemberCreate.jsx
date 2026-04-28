import React, { useState } from "react";
import { Modal, Form, Input, DatePicker, InputNumber, message } from "antd";
import { memberService } from "../../../services/memberService";
import { memberSchema } from "../../../validations/memberValidation";

const MemberCreate = ({ open, onClose, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await memberSchema.validate(values);
      setLoading(true);
      await memberService.create(values);
      message.success("Member created successfully");
      form.resetFields();
      onClose();
      onSuccess();
    } catch (error) {
      if (error.name === "ValidationError" && error.errors) {
        message.error(error.errors[0]);
      } else {
        message.error(error.message || "Failed to create member");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Add Member"
      open={open}
      onOk={handleSubmit}
      onCancel={onClose}
      confirmLoading={loading}
      width={600}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: "Please enter name" }]}
        >
          <Input placeholder="Enter name" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, message: "Please enter email" }]}
        >
          <Input placeholder="Enter email" />
        </Form.Item>
        <Form.Item
          name="phone"
          label="Phone"
          rules={[{ required: true, message: "Please enter phone" }]}
        >
          <Input placeholder="Enter phone (10 digits)" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: "Please enter password" }]}
        >
          <Input.Password placeholder="Enter password" />
        </Form.Item>
<Form.Item name="dob" label="Date of Birth">
          <DatePicker 
            style={{ width: "100%" }} 
            picker="date"
            placeholder="Select date of birth"
            format="YYYY-MM-DD"
          />
        </Form.Item>
        <Form.Item name="address" label="Address">
          <Input.TextArea rows={2} placeholder="Enter address" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default MemberCreate;