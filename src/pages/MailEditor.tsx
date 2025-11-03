import React, { useState } from 'react';
import { Card, Form, Input, Button, message } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import agent from '@/api/agent';

const MailEditor: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await agent.Courses.sendEmail(parseInt(courseId!), values);
      message.success('Email sent successfully');
      navigate(`/courses/${courseId}`);
    } catch (error) {
      message.error('Failed to send email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Send Course Email">
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item name="subject" label="Subject" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="body" label="Message" rules={[{ required: true }]}>
          <Input.TextArea rows={10} />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            Send Email
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={() => navigate(`/courses/${courseId}`)}>
            Cancel
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default MailEditor;
