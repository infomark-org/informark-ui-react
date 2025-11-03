import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Typography, Spin, Empty, Statistic } from 'antd';
import { BookOutlined, TrophyOutlined, TeamOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import agent from '@/api/agent';
import { CourseCard } from '@/components/CourseCard';
import type { Course } from '@/types';

const { Title } = Typography;

interface EnrollmentWithCourse {
  id: number;
  course_id: number;
  role: number;
  course: Course;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [enrollmentsData, coursesData] = await Promise.all([
        agent.Account.getEnrollments(),
        agent.Courses.getAll(),
      ]);

      const enriched = enrollmentsData.map(e => ({
        ...e,
        course: coursesData.find(c => c.id === e.course_id)!,
      })).filter(e => e.course);

      setEnrollments(enriched);
    } catch (error) {
      console.error('Failed to fetch enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Title level={2}>Welcome, {user?.first_name}!</Title>
      
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic 
              title="Total Courses" 
              value={enrollments.length} 
              prefix={<BookOutlined />}
              valueStyle={{ color: '#A51E37' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic 
              title="As Student" 
              value={enrollments.filter(e => e.role === 0).length}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic 
              title="As Tutor/Admin" 
              value={enrollments.filter(e => e.role > 0).length}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#B4A069' }}
            />
          </Card>
        </Col>
      </Row>

      <Card 
        title="My Courses" 
        extra={<Link to="/courses">View All Courses</Link>}
        style={{ marginTop: 24 }}
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin size="large" />
          </div>
        ) : enrollments.length === 0 ? (
          <Empty description="No courses enrolled" />
        ) : (
          <Row gutter={[16, 16]}>
            {enrollments.map((enrollment) => (
              <Col xs={24} sm={12} lg={8} key={enrollment.course.id}>
                <CourseCard
                  course={enrollment.course}
                  role={enrollment.role}
                />
              </Col>
            ))}
          </Row>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
