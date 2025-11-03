import React, { useEffect, useState } from 'react';
import { Card, Result, Button, Spin } from 'antd';
import { useSearchParams, useNavigate } from 'react-router-dom';
import agent from '@/api/agent';

const MailConfirmation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      confirmEmail();
    } else {
      setError('Invalid confirmation token');
      setLoading(false);
    }
  }, [token]);

  const confirmEmail = async () => {
    try {
      await agent.Auth.confirmEmail({ confirmation_token: token! });
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to confirm email');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
      <Card style={{ width: 500 }}>
        {success ? (
          <Result
            status="success"
            title="Email Confirmed!"
            subTitle="Your email has been successfully confirmed. You can now log in."
            extra={[
              <Button type="primary" key="login" onClick={() => navigate('/login')}>
                Go to Login
              </Button>,
            ]}
          />
        ) : (
          <Result
            status="error"
            title="Confirmation Failed"
            subTitle={error || 'Failed to confirm email'}
            extra={[
              <Button type="primary" key="home" onClick={() => navigate('/')}>
                Go Home
              </Button>,
            ]}
          />
        )}
      </Card>
    </div>
  );
};

export default MailConfirmation;
