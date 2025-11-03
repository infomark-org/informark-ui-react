import React, { useEffect, useState } from 'react';
import { Card, Tabs, Descriptions, Button, Space, Tag, Spin, message, Table, Row, Col, Statistic, Dropdown, Breadcrumb, List, Progress, Tooltip, Flex } from 'antd';
import { PlusOutlined, DownloadOutlined, EditOutlined, DeleteOutlined, MailOutlined, FileTextOutlined, FolderOutlined, TeamOutlined, TrophyOutlined, EyeOutlined, MoreOutlined, HomeOutlined } from '@ant-design/icons';
import { useParams, useNavigate, Link } from 'react-router-dom';
import agent from '@/api/agent';
import { useAuth } from '@/contexts/AuthContext';
import type { Course, Sheet, Material, Group, Enrollment, PointOverview } from '@/types';
import dayjs from 'dayjs';

const CourseDetail: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [points, setPoints] = useState<PointOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<number>(0);

  useEffect(() => {
    if (courseId) {
      fetchData();
    }
  }, [courseId]);

  const fetchData = async () => {
    try {
      const id = parseInt(courseId!);
      const [courseData, sheetsData, materialsData, groupsData, enrollmentsData] = await Promise.all([
        agent.Courses.get(id),
        agent.Sheets.getAll(id),
        agent.Materials.getAll(id),
        agent.Groups.getAll(id),
        agent.Courses.getEnrollments(id),
      ]);

      setCourse(courseData);
      setSheets(sheetsData);
      setMaterials(materialsData);
      setGroups(groupsData);
      setEnrollments(enrollmentsData);

      const myEnrollment = enrollmentsData.find(e => e.user.id === user?.id);
      if (myEnrollment) setUserRole(myEnrollment.role);

      if (myEnrollment && myEnrollment.role >= 1) {
        const pointsData = await agent.Courses.getPoints(id);
        setPoints(pointsData);
      }
    } catch (error) {
      message.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSheet = async (sheetId: number, name: string) => {
    try {
      await agent.Sheets.downloadFile(parseInt(courseId!), sheetId, `${name}.pdf`);
    } catch (error) {
      message.error('Failed to download sheet');
    }
  };

  const handleDownloadMaterial = async (materialId: number, name: string) => {
    try {
      await agent.Materials.downloadFile(parseInt(courseId!), materialId, `${name}.pdf`);
    } catch (error) {
      message.error('Failed to download material');
    }
  };

  const handleDeleteSheet = async (sheetId: number) => {
    try {
      await agent.Sheets.delete(parseInt(courseId!), sheetId);
      message.success('Sheet deleted');
      fetchData();
    } catch (error) {
      message.error('Failed to delete sheet');
    }
  };

  const handleDeleteMaterial = async (materialId: number) => {
    try {
      await agent.Materials.delete(parseInt(courseId!), materialId);
      message.success('Material deleted');
      fetchData();
    } catch (error) {
      message.error('Failed to delete material');
    }
  };

  const handleDeleteGroup = async (groupId: number) => {
    try {
      await agent.Groups.delete(parseInt(courseId!), groupId);
      message.success('Group deleted');
      fetchData();
    } catch (error) {
      message.error('Failed to delete group');
    }
  };

  if (loading || !course) return <Spin size="large" />;

  const isAdmin = userRole >= 2 || role === 'root';
  const isTutor = userRole >= 1;

  const achievablePoints = sheets.reduce((sum, sheet) => sum + (sheet.max_points || 0), 0);
  const requiredPoints = Math.round((achievablePoints * course.required_percentage) / 100);
  const achievedPoints = points.reduce((sum, p) => sum + (p.achieved_points || 0), 0);
  const achievedPercent = achievablePoints > 0 ? Math.round((achievedPoints / achievablePoints) * 100) : 0;
  const requiredPercent = achievablePoints > 0 ? Math.round((requiredPoints / achievablePoints) * 100) : 0;

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <Link to="/"><HomeOutlined /></Link> },
          { title: <Link to="/courses">Courses</Link> },
          { title: course.name },
        ]}
        style={{ marginBottom: 16 }}
      />
      
      <Card 
        title={<span style={{ fontSize: '24px' }}>{course.name}</span>}
        extra={
          isAdmin && (
            <Space>
              <Button icon={<EditOutlined />} onClick={() => navigate(`/courses/${courseId}/edit`)}>
                Edit Course
              </Button>
              <Button icon={<MailOutlined />} onClick={() => navigate(`/courses/${courseId}/mail`)}>
                Send Email
              </Button>
            </Space>
          )
        }
      >
        <Flex gap="large" align="start">
          <Descriptions column={2} style={{ flex: 1 }}>
            <Descriptions.Item label="Description" span={2}>{course.description}</Descriptions.Item>
            <Descriptions.Item label="Start Date">{dayjs(course.begins_at).format('MMM D, YYYY')}</Descriptions.Item>
            <Descriptions.Item label="End Date">{dayjs(course.ends_at).format('MMM D, YYYY')}</Descriptions.Item>
            <Descriptions.Item label="Required Percentage">{course.required_percentage}%</Descriptions.Item>
          </Descriptions>
          <Tooltip title={`${achievedPoints} achieved / ${requiredPoints} required / ${achievablePoints} achievable`}>
            <Progress
              type="dashboard"
              percent={achievedPercent}
              success={{ percent: requiredPercent }}
              format={() => `${achievedPoints}/${achievablePoints}`}
            />
          </Tooltip>
        </Flex>

        <Row gutter={16} style={{ marginTop: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic title="Sheets" value={sheets.length} prefix={<FileTextOutlined />} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="Materials" value={materials.length} prefix={<FolderOutlined />} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="Groups" value={groups.length} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="Students" value={enrollments.filter(e => e.role === 0).length} prefix={<TeamOutlined />} />
            </Card>
          </Col>
        </Row>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <Tabs
          items={[
            {
              key: 'sheets',
              label: <span><FileTextOutlined /> Sheets ({sheets.length})</span>,
              children: (
                <div>
                  {isAdmin && (
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => navigate(`/courses/${courseId}/sheets/new`)}
                      style={{ marginBottom: 16 }}
                    >
                      New Sheet
                    </Button>
                  )}
                  <List
                    dataSource={sheets}
                    renderItem={sheet => (
                      <List.Item
                        actions={[
                          <Button 
                            type="primary" 
                            icon={<EyeOutlined />}
                            onClick={() => navigate(`/courses/${courseId}/sheets/${sheet.id}`)}
                          >
                            View
                          </Button>,
                          <Button
                            icon={<DownloadOutlined />}
                            onClick={() => handleDownloadSheet(sheet.id, sheet.name)}
                          >
                            Download
                          </Button>,
                          isAdmin && (
                            <Dropdown
                              menu={{
                                items: [
                                  {
                                    key: 'edit',
                                    icon: <EditOutlined />,
                                    label: 'Edit',
                                    onClick: () => navigate(`/courses/${courseId}/sheets/${sheet.id}/edit`),
                                  },
                                  {
                                    key: 'delete',
                                    icon: <DeleteOutlined />,
                                    label: 'Delete',
                                    danger: true,
                                    onClick: () => handleDeleteSheet(sheet.id),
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
                          title={sheet.name}
                          description={
                            <Space>
                              <span>📅 {dayjs(sheet.publish_at).format('MMM D, YYYY')}</span>
                              <span>⏰ {dayjs(sheet.due_at).format('MMM D, YYYY HH:mm')}</span>
                            </Space>
                          }
                        />
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              key: 'materials',
              label: <span><FolderOutlined /> Materials ({materials.length})</span>,
              children: (
                <div>
                  {isAdmin && (
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => navigate(`/courses/${courseId}/materials/new`)}
                      style={{ marginBottom: 16 }}
                    >
                      New Material
                    </Button>
                  )}
                  <Row gutter={[16, 16]}>
                    {materials.map(material => (
                      <Col xs={24} sm={12} lg={8} key={material.id}>
                        <Card
                          title={material.name}
                          extra={
                            isAdmin && (
                              <Dropdown
                                menu={{
                                  items: [
                                    {
                                      key: 'edit',
                                      icon: <EditOutlined />,
                                      label: 'Edit',
                                      onClick: () => navigate(`/courses/${courseId}/materials/${material.id}/edit`),
                                    },
                                    {
                                      key: 'delete',
                                      icon: <DeleteOutlined />,
                                      label: 'Delete',
                                      danger: true,
                                      onClick: () => handleDeleteMaterial(material.id),
                                    },
                                  ],
                                }}
                              >
                                <Button icon={<MoreOutlined />} type="text" />
                              </Dropdown>
                            )
                          }
                          actions={[
                            <Button
                              type="primary"
                              icon={<DownloadOutlined />}
                              onClick={() => handleDownloadMaterial(material.id, material.name)}
                            >
                              Download
                            </Button>,
                          ]}
                        >
                          <div>
                            <Tag color="blue">{material.kind === 0 ? 'Slide' : 'Supplementary'}</Tag>
                            <div>📅 {dayjs(material.publish_at).format('MMM D, YYYY')}</div>
                          </div>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </div>
              ),
            },
            {
              key: 'groups',
              label: <span><TeamOutlined /> Groups ({groups.length})</span>,
              children: (
                <div>
                  {isAdmin && (
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => navigate(`/courses/${courseId}/groups/new`)}
                      style={{ marginBottom: 16 }}
                    >
                      New Group
                    </Button>
                  )}
                  <Row gutter={[16, 16]}>
                    {groups.map(group => (
                      <Col xs={24} sm={12} lg={8} key={group.id}>
                        <Card
                          title={`Group ${group.id}`}
                          extra={
                            isAdmin && (
                              <Dropdown
                                menu={{
                                  items: [
                                    {
                                      key: 'edit',
                                      icon: <EditOutlined />,
                                      label: 'Edit',
                                      onClick: () => navigate(`/courses/${courseId}/groups/${group.id}/edit`),
                                    },
                                    {
                                      key: 'delete',
                                      icon: <DeleteOutlined />,
                                      label: 'Delete',
                                      danger: true,
                                      onClick: () => handleDeleteGroup(group.id),
                                    },
                                  ],
                                }}
                              >
                                <Button icon={<MoreOutlined />} type="text" />
                              </Dropdown>
                            )
                          }
                        >
                          <div>
                            <div>{group.description}</div>
                            <div style={{ marginTop: 8 }}>
                              👤 Tutor: {group.tutor.first_name} {group.tutor.last_name}
                            </div>
                          </div>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </div>
              ),
            },
            isTutor ? {
              key: 'enrollments',
              label: <span><TeamOutlined /> Enrollments ({enrollments.length})</span>,
              children: (
                <Table
                  dataSource={enrollments}
                  columns={[
                    {
                      title: 'Name',
                      key: 'name',
                      render: (_, record) => `${record.user.first_name} ${record.user.last_name}`,
                    },
                    {
                      title: 'Email',
                      dataIndex: ['user', 'email'],
                      key: 'email',
                    },
                    {
                      title: 'Role',
                      key: 'role',
                      render: (_, record) => (
                        <Tag color={record.role === 0 ? 'blue' : record.role === 1 ? 'green' : 'red'}>
                          {record.role === 0 ? 'Student' : record.role === 1 ? 'Tutor' : 'Admin'}
                        </Tag>
                      ),
                    },
                  ]}
                  rowKey={record => record.user.id}
                />
              ),
            } : null,
            isTutor ? {
              key: 'points',
              label: <span><TrophyOutlined /> Points</span>,
              children: (
                <Table
                  dataSource={points}
                  columns={[
                    {
                      title: 'Student',
                      key: 'student',
                      render: (_, record) => `${record.user.first_name} ${record.user.last_name}`,
                    },
                    {
                      title: 'Total Points',
                      dataIndex: 'total_points',
                      key: 'total_points',
                      render: (points) => <Tag color="green">{points}</Tag>,
                    },
                  ]}
                  rowKey={record => record.user.id}
                />
              ),
            } : null,
          ].filter((item): item is NonNullable<typeof item> => item !== null)}
        />
      </Card>
    </div>
  );
};

export default CourseDetail;
