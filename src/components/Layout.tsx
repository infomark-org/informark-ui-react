import React from 'react';
import { Layout as AntLayout, Button, Space, Dropdown, Avatar } from 'antd';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  BookOutlined,
  DashboardOutlined,
  UserOutlined,
  LogoutOutlined,
  DownOutlined,
} from '@ant-design/icons';
import { useAuth } from '@/contexts/AuthContext';

const { Header, Content, Footer } = AntLayout;

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 50px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
          <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
            InfoMark
          </div>
          {isAuthenticated && (
            <Space size="large">
              <Link to="/dashboard" style={{ color: location.pathname === '/dashboard' ? '#c0b3ff' : 'white', fontSize: '16px' }}>
                <DashboardOutlined /> Dashboard
              </Link>
              <Link to="/courses" style={{ color: location.pathname === '/courses' ? '#c0b3ff' : 'white', fontSize: '16px' }}>
                <BookOutlined /> Courses
              </Link>
            </Space>
          )}
        </div>
        
        <div>
          {isAuthenticated && user ? (
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'profile',
                    icon: <UserOutlined />,
                    label: 'Profile',
                    onClick: () => navigate('/profile'),
                  },
                  {
                    type: 'divider',
                  },
                  {
                    key: 'logout',
                    icon: <LogoutOutlined />,
                    label: 'Logout',
                    onClick: handleLogout,
                  },
                ],
              }}
            >
              <Space style={{ cursor: 'pointer', color: 'white' }}>
                <Avatar src={user.avatar_url} icon={!user.avatar_url && <UserOutlined />} />
                <span>{user.first_name} {user.last_name}</span>
                <DownOutlined />
              </Space>
            </Dropdown>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button type="default" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button type="primary" onClick={() => navigate('/register')}>
                Register
              </Button>
            </div>
          )}
        </div>
      </Header>
      
      <Content style={{ padding: '24px 50px' }}>
        {children}
      </Content>
      
      <Footer style={{ textAlign: 'center' }}>
        InfoMark ©{new Date().getFullYear()} | <Link to="/terms">Terms & Privacy</Link>
      </Footer>
    </AntLayout>
  );
};
