import React, { useState, useEffect } from "react";
import { Modal, Form, Input, DatePicker, InputNumber, message, Row, Col } from "antd";
import dayjs from "dayjs";
import { memberService } from "../../../services/memberService";
import { memberUpdateSchema } from "../../../validations/memberValidation";

const MemberEdit = ({ open, onClose, onSuccess, member }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (member?.dob) {
      form.setFieldsValue({
        ...member,
        dob: dayjs(member.dob),
      });
    } else if (member) {
      form.setFieldsValue(member);
    }
  }, [member, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await memberUpdateSchema.validate(values);
      setLoading(true);
      await memberService.update(member._id, values);
      message.success("Member updated successfully");
      form.resetFields();
      onClose();
      onSuccess();
    } catch (error) {
      if (error.name === "ValidationError" && error.errors) {
        message.error(error.errors[0]);
      } else {
        message.error(error.message || "Failed to update member");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Edit Member"
      open={open}
      onOk={handleSubmit}
      onCancel={onClose}
      confirmLoading={loading}
      width={600}
    >
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="name"
              label="Name"
              rules={[{ required: true, message: "Please enter name" }]}
            >
              <Input placeholder="Enter name" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="email"
              label="Email"
              rules={[{ required: true, message: "Please enter email" }]}
            >
              <Input placeholder="Enter email" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="phone"
              label="Phone"
              rules={[{ required: true, message: "Please enter phone" }]}
            >
              <Input placeholder="Enter phone (10 digits)" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="dob" label="Date of Birth">
              <DatePicker 
                style={{ width: "100%" }} 
                picker="date"
                placeholder="Select date of birth"
                format="YYYY-MM-DD"
              />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="weight" label="Weight (kg)">
              <InputNumber min={0} style={{ width: "100%" }} placeholder="Enter weight" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="height" label="Height (cm)">
              <InputNumber min={0} style={{ width: "100%" }} placeholder="Enter height" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="address" label="Address">
          <Input.TextArea rows={2} placeholder="Enter address" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default MemberEdit;