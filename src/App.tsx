import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider } from '@/contexts/AuthContext';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { colors } from '@/theme/colors';

// Lazy load pages
const Login = React.lazy(() => import('@/pages/Login'));
const Register = React.lazy(() => import('@/pages/Register'));
const Dashboard = React.lazy(() => import('@/pages/Dashboard'));
const Courses = React.lazy(() => import('@/pages/Courses'));
const CourseDetail = React.lazy(() => import('@/pages/CourseDetail'));
const CourseEditor = React.lazy(() => import('@/pages/CourseEditor'));
const SheetDetail = React.lazy(() => import('@/pages/SheetDetail'));
const SheetEditor = React.lazy(() => import('@/pages/SheetEditor'));
const MaterialEditor = React.lazy(() => import('@/pages/MaterialEditor'));
const GroupEditor = React.lazy(() => import('@/pages/GroupEditor'));
const SubmissionGrading = React.lazy(() => import('@/pages/SubmissionGrading'));
const MailEditor = React.lazy(() => import('@/pages/MailEditor'));
const ProfileEditor = React.lazy(() => import('@/pages/ProfileEditor'));
const RequestPasswordReset = React.lazy(() => import('@/pages/RequestPasswordReset'));
const PasswordReset = React.lazy(() => import('@/pages/PasswordReset'));
const MailConfirmation = React.lazy(() => import('@/pages/MailConfirmation'));
const Admin = React.lazy(() => import('@/pages/Admin'));
const Terms = React.lazy(() => import('@/pages/Terms'));

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: colors.primary,
          colorInfo: colors.info,
          colorError: colors.error,
          colorTextBase: colors.text,
          colorText: colors.text,
          colorTextSecondary: colors.textSecondary,
          colorBorder: colors.border,
          borderRadius: 8,
          fontSize: 14,
        },
        components: {
          Layout: {
            headerBg: colors.primary,
            headerColor: '#ffffff',
          },
          Button: {
            primaryColor: '#ffffff',
            borderRadius: 6,
          },
          Card: {
            borderRadiusLG: 12,
          },
          Menu: {
            darkItemColor: '#ffffff',
            darkItemSelectedColor: '#ffffff',
            darkItemHoverColor: '#ffffff',
            darkItemBg: colors.primary,
            darkItemSelectedBg: 'rgba(255, 255, 255, 0.1)',
            darkItemHoverBg: 'rgba(255, 255, 255, 0.1)',
          },
        },
      }}
    >
      <BrowserRouter>
        <AuthProvider>
          <Layout>
            <React.Suspense fallback={<div>Loading...</div>}>
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/request-password-reset" element={<RequestPasswordReset />} />
                <Route path="/password-reset" element={<PasswordReset />} />
                <Route path="/confirm-email" element={<MailConfirmation />} />
                <Route path="/terms" element={<Terms />} />

                {/* Protected routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses"
                  element={
                    <ProtectedRoute>
                      <Courses />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId"
                  element={
                    <ProtectedRoute>
                      <CourseDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/sheets/:sheetId"
                  element={
                    <ProtectedRoute>
                      <SheetDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfileEditor />
                    </ProtectedRoute>
                  }
                />

                {/* Admin/Tutor routes */}
                <Route
                  path="/courses/new"
                  element={
                    <ProtectedRoute>
                      <CourseEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/edit"
                  element={
                    <ProtectedRoute>
                      <CourseEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/sheets/new"
                  element={
                    <ProtectedRoute>
                      <SheetEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/sheets/:sheetId/edit"
                  element={
                    <ProtectedRoute>
                      <SheetEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/materials/new"
                  element={
                    <ProtectedRoute>
                      <MaterialEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/materials/:materialId/edit"
                  element={
                    <ProtectedRoute>
                      <MaterialEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/groups/new"
                  element={
                    <ProtectedRoute>
                      <GroupEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/groups/:groupId/edit"
                  element={
                    <ProtectedRoute>
                      <GroupEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/submissions/:submissionId/grade"
                  element={
                    <ProtectedRoute>
                      <SubmissionGrading />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:courseId/mail"
                  element={
                    <ProtectedRoute>
                      <MailEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <Admin />
                    </ProtectedRoute>
                  }
                />

                {/* 404 */}
                <Route path="*" element={<div>404 - Page Not Found</div>} />
              </Routes>
            </React.Suspense>
          </Layout>
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
