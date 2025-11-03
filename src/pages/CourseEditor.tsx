import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Card, DatePicker, InputNumber, message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import agent from '@/api/agent';
import dayjs from 'dayjs';

const CourseEditor: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!courseId);

  useEffect(() => {
    if (courseId) {
      loadCourse();
    }
  }, [courseId]);

  const loadCourse = async () => {
    try {
      const course = await agent.Courses.get(parseInt(courseId!));
      form.setFieldsValue({
        ...course,
        begins_at: dayjs(course.begins_at),
        ends_at: dayjs(course.ends_at),
      });
    } catch (error) {
      message.error('Failed to load course');
    } finally {
      setInitialLoading(false);
    }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const data = {
        ...values,
        begins_at: values.begins_at.toISOString(),
        ends_at: values.ends_at.toISOString(),
      };

      if (courseId) {
        await agent.Courses.update(parseInt(courseId), data);
        message.success('Course updated');
      } else {
        await agent.Courses.create(data);
        message.success('Course created');
      }
      navigate('/courses');
    } catch (error) {
      message.error(`Failed to ${courseId ? 'update' : 'create'} course`);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) return <Card loading />;

  return (
    <Card title={courseId ? 'Edit Course' : 'Create Course'}>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item name="name" label="Course Name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="description" label="Description" rules={[{ required: true }]}>
          <Input.TextArea rows={4} />
        </Form.Item>

        <Form.Item name="begins_at" label="Start Date" rules={[{ required: true }]}>
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="ends_at" label="End Date" rules={[{ required: true }]}>
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="required_percentage" label="Required Percentage" rules={[{ required: true }]} initialValue={50}>
          <InputNumber min={0} max={100} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            {courseId ? 'Update' : 'Create'} Course
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={() => navigate('/courses')}>
            Cancel
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default CourseEditor;
