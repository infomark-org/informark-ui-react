import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Card, DatePicker, Upload, Select, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import agent from '@/api/agent';
import dayjs from 'dayjs';

const MaterialEditor: React.FC = () => {
  const { courseId, materialId } = useParams<{ courseId: string; materialId: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (materialId) {
      loadMaterial();
    }
  }, [materialId]);

  const loadMaterial = async () => {
    try {
      const material = await agent.Materials.get(parseInt(courseId!), parseInt(materialId!));
      form.setFieldsValue({
        ...material,
        publish_at: dayjs(material.publish_at),
        lecture_at: dayjs(material.lecture_at),
      });
    } catch (error) {
      message.error('Failed to load material');
    }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const data = {
        ...values,
        publish_at: values.publish_at.toISOString(),
        lecture_at: values.lecture_at.toISOString(),
      };

      const cId = parseInt(courseId!);

      if (materialId) {
        await agent.Materials.update(cId, parseInt(materialId), data);
        message.success('Material updated');
      } else {
        const newMaterial = await agent.Materials.create(cId, data);
        if (file) {
          await agent.Materials.uploadFile(cId, newMaterial.id, file);
        }
        message.success('Material created');
      }

      navigate(`/courses/${courseId}`);
    } catch (error) {
      message.error(`Failed to ${materialId ? 'update' : 'create'} material`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title={materialId ? 'Edit Material' : 'Create Material'}>
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ kind: 0, required_role: 0 }}>
        <Form.Item name="name" label="Material Name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="kind" label="Type" rules={[{ required: true }]}>
          <Select>
            <Select.Option value={0}>Slide</Select.Option>
            <Select.Option value={1}>Supplementary</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item name="publish_at" label="Publish Date" rules={[{ required: true }]}>
          <DatePicker showTime style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="lecture_at" label="Lecture Date" rules={[{ required: true }]}>
          <DatePicker showTime style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="required_role" label="Required Role" rules={[{ required: true }]}>
          <Select>
            <Select.Option value={0}>Student</Select.Option>
            <Select.Option value={1}>Tutor</Select.Option>
            <Select.Option value={2}>Admin</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item label="Material File">
          <Upload
            beforeUpload={(f) => {
              setFile(f);
              return false;
            }}
            maxCount={1}
          >
            <Button icon={<UploadOutlined />}>Select File</Button>
          </Upload>
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            {materialId ? 'Update' : 'Create'} Material
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={() => navigate(`/courses/${courseId}`)}>
            Cancel
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default MaterialEditor;
