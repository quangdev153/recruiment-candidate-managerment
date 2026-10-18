import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import CandidateLayout from './layouts/CandidateLayout';
import CandidateDashboard from './pages/candidate/CandidateDashboard';
import CandidateJobs from './pages/candidate/CandidateJobs';
import CandidateJobDetails from './pages/candidate/CandidateJobDetails';
import CandidateApply from './pages/candidate/CandidateApply';
import CandidateSavedJobs from './pages/candidate/CandidateSavedJobs';
import CandidateApplications from './pages/candidate/CandidateApplications';
import CandidateApplicationDetails from './pages/candidate/CandidateApplicationDetails';
import CandidateProfile from './pages/candidate/CandidateProfile';
import CandidateEditProfile from './pages/candidate/CandidateEditProfile';
import CandidateManageCV from './pages/candidate/CandidateManageCV';
import CandidateInterviews from './pages/candidate/CandidateInterviews';
import CandidateNotifications from './pages/candidate/CandidateNotifications';
import CandidateMessages from './pages/candidate/CandidateMessages';

import RecruiterLayout from './layouts/RecruiterLayout';
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import RecruiterPipeline from './pages/recruiter/RecruiterPipeline';
import RecruiterJobs from './pages/recruiter/RecruiterJobs';
import RecruiterJobsCreate from './pages/recruiter/RecruiterJobsCreate';
import RecruiterJobDetails from './pages/recruiter/RecruiterJobDetails';
import RecruiterCandidates from './pages/recruiter/RecruiterCandidates';
import RecruiterCandidateDetails from './pages/recruiter/RecruiterCandidateDetails';
import RecruiterApplications from './pages/recruiter/RecruiterApplications';
import RecruiterApplicationDetails from './pages/recruiter/RecruiterApplicationDetails';
import RecruiterInterviews from './pages/recruiter/RecruiterInterviews';
import RecruiterMessages from './pages/recruiter/RecruiterMessages';
import RecruiterNotifications from './pages/recruiter/RecruiterNotifications';
import RecruiterSettings from './pages/recruiter/RecruiterSettings';

import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminJobs from './pages/admin/AdminJobs';

// Placeholder dashboards
const Unauthorized = () => <div><h1>403 - Unauthorized</h1></div>;

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      
      <Route path="/candidate" element={
        <ProtectedRoute allowedRoles={['CANDIDATE']}>
          <CandidateLayout />
        </ProtectedRoute>
      }>
        <Route index element={<CandidateDashboard />} />
        <Route path="dashboard" element={<CandidateDashboard />} />
        <Route path="jobs" element={<CandidateJobs />} />
        <Route path="jobs/:id" element={<CandidateJobDetails />} />
        <Route path="apply/:jobId" element={<CandidateApply />} />
        <Route path="saved-jobs" element={<CandidateSavedJobs />} />
        <Route path="applications" element={<CandidateApplications />} />
        <Route path="applications/:id" element={<CandidateApplicationDetails />} />
        <Route path="profile" element={<CandidateProfile />} />
        <Route path="profile/edit" element={<CandidateEditProfile />} />
        <Route path="profile/cv" element={<CandidateManageCV />} />
        <Route path="interviews" element={<CandidateInterviews />} />
        <Route path="notifications" element={<CandidateNotifications />} />
        <Route path="messages" element={<CandidateMessages />} />
      </Route>
      
      <Route path="/recruiter" element={
        <ProtectedRoute allowedRoles={['RECRUITER']}>
          <RecruiterLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<RecruiterDashboard />} />
        <Route path="pipeline" element={<RecruiterPipeline />} />
        <Route path="jobs" element={<RecruiterJobs />} />
        <Route path="jobs/create" element={<RecruiterJobsCreate />} />
        <Route path="jobs/:id" element={<RecruiterJobDetails />} />
        <Route path="jobs/:id/edit" element={<RecruiterJobsCreate />} />
        <Route path="candidates" element={<RecruiterCandidates />} />
        <Route path="candidates/:id" element={<RecruiterCandidateDetails />} />
        <Route path="applications" element={<RecruiterApplications />} />
        <Route path="applications/:id" element={<RecruiterApplicationDetails />} />
        <Route path="interviews" element={<RecruiterInterviews />} />
        <Route path="messages" element={<RecruiterMessages />} />
        <Route path="notifications" element={<RecruiterNotifications />} />
        <Route path="settings" element={<RecruiterSettings />} />
      </Route>
      
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="jobs" element={<AdminJobs />} />
      </Route>

      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
