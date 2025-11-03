import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Card, Select, message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import agent from '@/api/agent';
import type { User } from '@/types';

const GroupEditor: React.FC = () => {
  const { courseId, groupId } = useParams<{ courseId: string; groupId: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [tutors, setTutors] = useState<User[]>([]);

  useEffect(() => {
    fetchTutors();
    if (groupId) {
      loadGroup();
    }
  }, [groupId]);

  const fetchTutors = async () => {
    try {
      const enrollments = await agent.Courses.getEnrollments(parseInt(courseId!));
      const tutorUsers = enrollments.filter(e => e.role >= 1).map(e => e.user);
      setTutors(tutorUsers);
    } catch (error) {
      message.error('Failed to load tutors');
    }
  };

  const loadGroup = async () => {
    try {
      const group = await agent.Groups.get(parseInt(courseId!), parseInt(groupId!));
      form.setFieldsValue({
        description: group.description,
        tutor_id: group.tutor.id,
      });
    } catch (error) {
      message.error('Failed to load group');
    }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const cId = parseInt(courseId!);

      if (groupId) {
        await agent.Groups.update(cId, parseInt(groupId), values);
        message.success('Group updated');
      } else {
        await agent.Groups.create(cId, values);
        message.success('Group created');
      }

      navigate(`/courses/${courseId}`);
    } catch (error) {
      message.error(`Failed to ${groupId ? 'update' : 'create'} group`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title={groupId ? 'Edit Group' : 'Create Group'}>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item name="description" label="Description" rules={[{ required: true }]}>
          <Input.TextArea rows={4} />
        </Form.Item>

        <Form.Item name="tutor_id" label="Tutor" rules={[{ required: true }]}>
          <Select placeholder="Select a tutor">
            {tutors.map(tutor => (
              <Select.Option key={tutor.id} value={tutor.id}>
                {tutor.first_name} {tutor.last_name} ({tutor.email})
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            {groupId ? 'Update' : 'Create'} Group
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={() => navigate(`/courses/${courseId}`)}>
            Cancel
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default GroupEditor;
