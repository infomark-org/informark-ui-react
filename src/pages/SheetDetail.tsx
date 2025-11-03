import React, { useEffect, useState } from 'react';
import { Card, List, Button, Upload, message, Descriptions, Space, Tag, Modal, Form, Input, InputNumber, Breadcrumb, Dropdown, Drawer, Divider, FloatButton, Badge } from 'antd';
import { UploadOutlined, DownloadOutlined, PlusOutlined, EditOutlined, DeleteOutlined, HomeOutlined, MoreOutlined, EyeOutlined, LoadingOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useParams, Link } from 'react-router-dom';
import agent from '@/api/agent';
import { useAuth } from '@/contexts/AuthContext';
import type { Sheet, Task, Submission, Grade } from '@/types';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

const SheetDetail: React.FC = () => {
  const { courseId, sheetId } = useParams<{ courseId: string; sheetId: string }>();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<Map<number, Submission>>(new Map());
  const [grades, setGrades] = useState<Map<number, Grade>>(new Map());
  const [loading, setLoading] = useState(true);
  const [taskModal, setTaskModal] = useState<{ visible: boolean; task: Task | null }>({ visible: false, task: null });
  const [feedbackDrawer, setFeedbackDrawer] = useState<{ open: boolean; grade: Grade | null; taskName: string }>({ open: false, grade: null, taskName: '' });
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
          <Descriptions.Item label={t('sheet.published')}>{dayjs(sheet.publish_at).format('MMM D, YYYY HH:mm')}</Descriptions.Item>
          <Descriptions.Item label={t('sheet.due')}>{dayjs(sheet.due_at).format('MMM D, YYYY HH:mm')}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card 
        title={t('sheet.tasks')} 
        style={{ marginTop: 16 }}
      >
        <List
          dataSource={tasks}
          renderItem={task => {
            const submission = submissions.get(task.id);
            const grade = grades.get(task.id);
            const isPastDeadline = sheet && dayjs().isAfter(dayjs(sheet.due_at));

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
                      disabled={isPastDeadline}
                    >
                      <Button 
                        type="primary" 
                        icon={<UploadOutlined />}
                        disabled={isPastDeadline}
                      >
                        {submission ? t('task.resubmit') : t('task.submit')}
                      </Button>
                    </Upload>
                  ),
                  submission && (
                    <Button
                      icon={<DownloadOutlined />}
                      onClick={() => agent.Submissions.downloadFile(parseInt(courseId!), submission.id, `task-${task.id}.zip`)}
                    >
                      {t('common.download')}
                    </Button>
                  ),
                  isAdmin && (
                    <Dropdown
                      menu={{
                        items: [
                          {
                            key: 'edit',
                            icon: <EditOutlined />,
                            label: t('common.edit'),
                            onClick: () => handleTaskModalOpen(task),
                          },
                          {
                            key: 'delete',
                            icon: <DeleteOutlined />,
                            label: t('common.delete'),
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
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>{t('sheet.maxPoints')}: {task.max_points}</div>
                      {submission && (
                        <Tag color="blue">
                          {t('task.submitted')}: {dayjs(submission.created_at).format('MMM D, YYYY HH:mm')}
                        </Tag>
                      )}
                      {grade && (
                        <Space>
                          <Tag color={grade.acquired_points >= task.max_points * 0.5 ? 'green' : 'red'}>
                            {t('task.grade')}: {grade.acquired_points} / {task.max_points}
                          </Tag>
                          {(grade.public_test_log || grade.feedback) && (
                            <Badge 
                              count={
                                grade.public_test_status === 1 ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> :
                                grade.public_test_status === 0 ? <CloseCircleOutlined style={{ color: '#ff4d4f' }} /> :
                                grade.public_execution_state === 0 ? <LoadingOutlined style={{ color: '#1890ff' }} /> :
                                <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                              }
                            >
                              <Button 
                                size="small" 
                                icon={<EyeOutlined />}
                                onClick={() => setFeedbackDrawer({ open: true, grade, taskName: task.name })}
                              >
                                {t('task.feedback')}
                              </Button>
                            </Badge>
                          )}
                        </Space>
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
          <Form.Item name="name" label={t('course.name')} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="max_points" label={t('sheet.maxPoints')} rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        width={640}
        placement="right"
        onClose={() => setFeedbackDrawer({ open: false, grade: null, taskName: '' })}
        open={feedbackDrawer.open}
        title={`${t('task.feedback')} - ${feedbackDrawer.taskName}`}
      >
        {feedbackDrawer.grade && (
          <>
            <Descriptions column={1} bordered>
              <Descriptions.Item label={t('task.grade')}>
                {feedbackDrawer.grade.acquired_points} / {feedbackDrawer.grade.acquired_points}
              </Descriptions.Item>
              {feedbackDrawer.grade.public_test_status !== undefined && (
                <Descriptions.Item label="Public Tests">
                  <Tag color={feedbackDrawer.grade.public_test_status === 1 ? 'green' : 'red'}>
                    {feedbackDrawer.grade.public_test_status === 1 ? 'Passed' : 'Failed'}
                  </Tag>
                </Descriptions.Item>
              )}
            </Descriptions>

            {feedbackDrawer.grade.public_test_log && (
              <>
                <Divider orientation="left">Public Test Log</Divider>
                <pre style={{ 
                  background: '#f5f5f5', 
                  padding: '12px', 
                  borderRadius: '4px',
                  fontSize: '12px',
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap'
                }}>
                  {feedbackDrawer.grade.public_test_log}
                </pre>
              </>
            )}

            {feedbackDrawer.grade.feedback && (
              <>
                <Divider orientation="left">{t('task.feedback')}</Divider>
                <div style={{ 
                  background: '#fff7e6', 
                  padding: '12px', 
                  borderRadius: '4px',
                  border: '1px solid #ffd591'
                }}>
                  {feedbackDrawer.grade.feedback}
                </div>
              </>
            )}
          </>
        )}
      </Drawer>

      {isAdmin && (
        <FloatButton
          icon={<PlusOutlined />}
          type="primary"
          tooltip={t('sheet.addTask')}
          onClick={() => handleTaskModalOpen()}
        />
      )}
    </div>
  );
};

export default SheetDetail;
