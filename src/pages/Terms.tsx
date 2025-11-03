import React, { useEffect, useState } from 'react';
import { Card, Spin } from 'antd';
import agent from '@/api/agent';

const Terms: React.FC = () => {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTerms();
  }, []);

  const fetchTerms = async () => {
    try {
      const data = await agent.Terms.get();
      setContent(data);
    } catch (error) {
      setContent('Failed to load terms and privacy statement.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spin size="large" />;

  return (
    <Card title="Terms of Service & Privacy Policy">
      <div dangerouslySetInnerHTML={{ __html: content }} />
    </Card>
  );
};

export default Terms;
