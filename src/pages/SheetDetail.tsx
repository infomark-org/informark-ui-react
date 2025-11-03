import React, { useEffect, useState } from 'react';
import { Card, List, Button, Upload, message, Descriptions, Space, Tag, Modal, Form, Input, InputNumber, Breadcrumb } from 'antd';
import { UploadOutlined, DownloadOutlined, PlusOutlined, EditOutlined, DeleteOutlined, HomeOutlined } from '@ant-design/icons';
import { useParams, Link } from 'react-router-dom';
import agent from '@/api/agent';
import { useAuth } from '@/contexts/AuthContext';
import type { Sheet, Task, Submission, Grade } from '@/types';
import dayjs from 'dayjs';

const SheetDetail: React.FC = () => {
  const { courseId, sheetId } = useParams<{ courseId: string; sheetId: string }>();
  const { user } = useAuth();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<Map<number, Submission>>(new Map());
  const [grades, setGrades] = useState<Map<number, Grade>>(new Map());
  const [loading, setLoading] = useState(true);
  const [taskModal, setTaskModal] = useState<{ visible: boolean; task: Task | null }>({ visible: false, task: null });
  const [form] = Form.useForm();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (courseId && sheetId) {
      fetchData();
      checkAdmin();
    }
  }, [courseId, sheetId]);

  const checkAdmin = async () => {
    try {
      const enrollments = await agent.Account.getEnrollments();
      const enrollment = enrollments.find(e => e.course_id === parseInt(courseId!));
      setIsAdmin(enrollment ? enrollment.role >= 1 : false);
    } catch (error) {
      setIsAdmin(false);
    }
  };

  const fetchData = async () => {
    try {
      const cId = parseInt(courseId!);
      const sId = parseInt(sheetId!);
      
      const [sheetData, tasksData] = await Promise.all([
        agent.Sheets.get(cId, sId),
        agent.Tasks.getAll(cId, sId),
      ]);

      setSheet(sheetData);
      setTasks(tasksData);

      const submissionsMap = new Map();
      const gradesMap = new Map();

      for (const task of tasksData) {
        try {
          const submission = await agent.Tasks.getSubmission(cId, task.id);
          submissionsMap.set(task.id, submission);

          const grade = await agent.Tasks.getResult(cId, task.id);
          gradesMap.set(task.id, grade);
        } catch (error) {
          // No submission or grade yet
        }
      }

      setSubmissions(submissionsMap);
      setGrades(gradesMap);
    } catch (error) {
      message.error('Failed to load sheet details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (taskId: number, file: File) => {
    try {
      await agent.Tasks.submitTask(parseInt(courseId!), taskId, file);
      message.success('Submission uploaded successfully');
      fetchData();
    } catch (error) {
      message.error('Failed to upload submission');
    }
  };

  const handleTaskModalOpen = (task: Task | null = null) => {
    if (task) {
      form.setFieldsValue(task);
    } else {
      form.resetFields();
    }
    setTaskModal({ visible: true, task });
  };

  const handleTaskSave = async () => {
    try {
      const values = await form.validateFields();
      const cId = parseInt(courseId!);
      const sId = parseInt(sheetId!);

      if (taskModal.task) {
        await agent.Tasks.update(cId, taskModal.task.id, values);
        message.success('Task updated');
      } else {
        await agent.Tasks.create(cId, sId, values);
        message.success('Task created');
      }

      setTaskModal({ visible: false, task: null });
      fetchData();
    } catch (error) {
      message.error('Failed to save task');
    }
  };

  const handleTaskDelete = async (taskId: number) => {
    try {
      await agent.Tasks.delete(parseInt(courseId!), taskId);
      message.success('Task deleted');
      fetchData();
    } catch (error) {
      message.error('Failed to delete task');
    }
  };

  if (loading || !sheet) return <Card loading />;

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <Link to="/"><HomeOutlined /></Link> },
          { title: <Link to="/courses">Courses</Link> },
          { title: <Link to={`/courses/${courseId}`}>Course</Link> },
          { title: sheet.name },
        ]}
        style={{ marginBottom: 16 }}
      />
      
      <Card title={sheet.name}>
        <Descriptions column={2}>
          <Descriptions.Item label="Published">{dayjs(sheet.publish_at).format('MMM D, YYYY HH:mm')}</Descriptions.Item>
          <Descriptions.Item label="Due">{dayjs(sheet.due_at).format('MMM D, YYYY HH:mm')}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card 
        title="Tasks" 
        style={{ marginTop: 16 }}
        extra={isAdmin && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => handleTaskModalOpen()}>
            Add Task
          </Button>
        )}
      >
        <List
          dataSource={tasks}
          renderItem={task => {
            const submission = submissions.get(task.id);
            const grade = grades.get(task.id);

            return (
              <List.Item
                actions={[
                  !isAdmin && (
                    <Upload
                      beforeUpload={(file) => {
                        handleSubmit(task.id, file);
                        return false;
                      }}
                      showUploadList={false}
                    >
                      <Button type="primary" icon={<UploadOutlined />}>
                        {submission ? 'Resubmit' : 'Submit'}
                      </Button>
                    </Upload>
                  ),
                  submission && (
                    <Button
                      icon={<DownloadOutlined />}
                      onClick={() => agent.Submissions.downloadFile(parseInt(courseId!), submission.id, `task-${task.id}.zip`)}
                    >
                      Download
                    </Button>
                  ),
                  isAdmin && (
                    <Dropdown
                      menu={{
                        items: [
                          {
                            key: 'edit',
                            icon: <EditOutlined />,
                            label: 'Edit',
                            onClick: () => handleTaskModalOpen(task),
                          },
                          {
                            key: 'delete',
                            icon: <DeleteOutlined />,
                            label: 'Delete',
                            danger: true,
                            onClick: () => handleTaskDelete(task.id),
                          },
                        ],
                      }}
                    >
                      <Button icon={<MoreOutlined />} />
                    </Dropdown>
                  ),
                ].filter(Boolean)}
              >
                <List.Item.Meta
                  title={task.name}
                  description={
                    <Space direction="vertical">
                      <div>Max Points: {task.max_points}</div>
                      {submission && (
                        <Tag color="blue">
                          Submitted: {dayjs(submission.created_at).format('MMM D, YYYY HH:mm')}
                        </Tag>
                      )}
                      {grade && (
                        <Tag color={grade.acquired_points >= task.max_points * 0.5 ? 'green' : 'red'}>
                          Grade: {grade.acquired_points} / {task.max_points}
                        </Tag>
                      )}
                    </Space>
                  }
                />
              </List.Item>
            );
          }}
        />
      </Card>

      <Modal
        title={taskModal.task ? 'Edit Task' : 'Add Task'}
        open={taskModal.visible}
        onOk={handleTaskSave}
        onCancel={() => setTaskModal({ visible: false, task: null })}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Task Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="max_points" label="Max Points" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SheetDetail;
