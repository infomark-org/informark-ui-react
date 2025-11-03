import React, { useEffect, useState } from 'react';
import { Card, Form, InputNumber, Input, Button, Descriptions, message } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import agent from '@/api/agent';
import type { Submission, Grade } from '@/types';
import dayjs from 'dayjs';

const SubmissionGrading: React.FC = () => {
  const { courseId, submissionId } = useParams<{ courseId: string; submissionId: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [submission] = useState<Submission | null>(null);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (courseId && submissionId) {
      fetchData();
    }
  }, [courseId, submissionId]);

  const fetchData = async () => {
    try {
      const cId = parseInt(courseId!);

      // Note: We'd need to get submission details from the API
      // For now, we'll work with what we have
      
      // Try to get existing grade
      try {
        const gradeData = await agent.Grades.get(cId, parseInt(submissionId!));
        setGrade(gradeData);
        form.setFieldsValue({
          acquired_points: gradeData.acquired_points,
          feedback: gradeData.feedback,
        });
      } catch (error) {
        // No grade yet
      }
    } catch (error) {
      message.error('Failed to load submission');
    }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const cId = parseInt(courseId!);

      if (grade) {
        await agent.Grades.update(cId, grade.id, values);
        message.success('Grade updated');
      }

      navigate(-1);
    } catch (error) {
      message.error('Failed to save grade');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      await agent.Submissions.downloadFile(parseInt(courseId!), parseInt(submissionId!), 'submission.zip');
    } catch (error) {
      message.error('Failed to download submission');
    }
  };

  return (
    <div>
      <Card
        title="Grade Submission"
        extra={
          <Button icon={<DownloadOutlined />} onClick={handleDownload}>
            Download Submission
          </Button>
        }
      >
        {submission && (
          <Descriptions column={1} style={{ marginBottom: 24 }}>
            <Descriptions.Item label="Submitted">{dayjs(submission.created_at).format('MMM D, YYYY HH:mm')}</Descriptions.Item>
          </Descriptions>
        )}

        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="acquired_points" label="Points" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="feedback" label="Feedback">
            <Input.TextArea rows={6} />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              Save Grade
            </Button>
            <Button style={{ marginLeft: 8 }} onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default SubmissionGrading;
