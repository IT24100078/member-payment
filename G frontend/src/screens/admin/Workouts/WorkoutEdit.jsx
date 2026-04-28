import React, { useState, useEffect, useCallback } from "react";
import { Modal, Form, Input, Select, InputNumber, message, Row, Col } from "antd";
import { workoutService } from "../../../services/workoutService";
import { memberService } from "../../../services/memberService";
import { workoutSchema } from "../../../validations/workoutValidation";

const { Option } = Select;

const GOALS = [
  { value: "weight_loss", label: "Weight Loss" },
  { value: "muscle_gain", label: "Muscle Gain" },
  { value: "endurance", label: "Endurance" },
  { value: "flexibility", label: "Flexibility" },
  { value: "general", label: "General" },
];

const WorkoutEdit = ({ open, onClose, onSuccess, workout }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState([]);

  const fetchMembers = useCallback(async () => {
    try {
      const data = await memberService.getAll();
      setMembers(data);
    } catch (error) {
      console.error("Failed to fetch members", error);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchMembers();
    }
  }, [open, fetchMembers]);

  useEffect(() => {
    if (workout) {
      form.setFieldsValue({
        ...workout,
        assignedTo: workout.assignedTo?.map((a) => a._id || a) || [],
      });
    }
  }, [workout, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await workoutSchema.validate(values);
      setLoading(true);
      await workoutService.update(workout._id, values);
      message.success("Workout updated successfully");
      form.resetFields();
      onClose();
      onSuccess();
    } catch (error) {
      if (error.name === "ValidationError" && error.errors) {
        message.error(error.errors[0]);
      } else {
        message.error(error.message || "Failed to update workout");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Edit Workout"
      open={open}
      onOk={handleSubmit}
      onCancel={onClose}
      confirmLoading={loading}
      width={700}
    >
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="title"
              label="Title"
              rules={[{ required: true, message: "Please enter title" }]}
            >
              <Input placeholder="Enter workout title" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="goal"
              label="Goal"
              rules={[{ required: true, message: "Please select goal" }]}
            >
              <Select placeholder="Select goal">
                {GOALS.map((g) => (
                  <Option key={g.value} value={g.value}>{g.label}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="daysPerWeek" label="Days Per Week">
              <InputNumber min={1} max={7} style={{ width: "100%" }} placeholder="Enter days (1-7)" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="assignedTo" label="Assign to Members">
              <Select mode="multiple" placeholder="Select members" allowClear>
                {members.map((m) => (
                  <Option key={m._id} value={m._id}>{m.name}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={3} placeholder="Enter description" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default WorkoutEdit;