import React, { useEffect, useState } from 'react';
import { Card, Form, Input, Button, Upload, Avatar, InputNumber, Select, message } from 'antd';
import { UploadOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '@/contexts/AuthContext';
import agent from '@/api/agent';

const ProfileEditor: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        student_number: user.student_number,
        semester: user.semester,
        subject: user.subject,
        language: user.language,
      });
    }
  }, [user]);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await agent.Account.update(values);
      
      if (avatarFile) {
        await agent.Account.uploadAvatar(avatarFile);
      }

      message.success('Profile updated successfully');
      refreshUser();
    } catch (error) {
      message.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Edit Profile">
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Avatar
          size={100}
          src={user?.avatar_url}
          icon={!user?.avatar_url && <UserOutlined />}
        />
        <div style={{ marginTop: 16 }}>
          <Upload
            beforeUpload={(file) => {
              setAvatarFile(file);
              return false;
            }}
            showUploadList={false}
            maxCount={1}
          >
            <Button icon={<UploadOutlined />}>Change Avatar</Button>
          </Upload>
        </div>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item name="first_name" label="First Name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="last_name" label="Last Name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
          <Input />
        </Form.Item>

        <Form.Item name="student_number" label="Student Number">
          <Input />
        </Form.Item>

        <Form.Item name="semester" label="Semester">
          <InputNumber min={1} max={20} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="subject" label="Subject">
          <Input />
        </Form.Item>

        <Form.Item name="language" label="Language">
          <Select>
            <Select.Option value="en">English</Select.Option>
            <Select.Option value="de">Deutsch</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item name="old_plain_password" label="Current Password (if changing)">
          <Input.Password />
        </Form.Item>

        <Form.Item name="new_plain_password" label="New Password">
          <Input.Password />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            Update Profile
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default ProfileEditor;
