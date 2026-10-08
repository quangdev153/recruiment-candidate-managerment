export const mockApplications = [
  {
    id: 'app1',
    jobId: 'j1',
    candidateId: 'c1',
    status: 'SUBMITTED',
    appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    cvUrl: '/mock-cv-1.pdf'
  },
  {
    id: 'app2',
    jobId: 'j1',
    candidateId: 'c2',
    status: 'UNDER_REVIEW',
    appliedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    cvUrl: '/mock-cv-2.pdf'
  },
  {
    id: 'app3',
    jobId: 'j1',
    candidateId: 'c3',
    status: 'SHORTLISTED',
    appliedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    cvUrl: '/mock-cv-3.pdf'
  },
  {
    id: 'app4',
    jobId: 'j1',
    candidateId: 'c4',
    status: 'INTERVIEW',
    appliedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    cvUrl: '/mock-cv-4.pdf'
  },
  {
    id: 'app5',
    jobId: 'j2',
    candidateId: 'c5',
    status: 'OFFER',
    appliedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    cvUrl: '/mock-cv-5.pdf'
  },
  {
    id: 'app6',
    jobId: 'j2',
    candidateId: 'c6',
    status: 'HIRED',
    appliedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    cvUrl: '/mock-cv-6.pdf'
  },
  {
    id: 'app7',
    jobId: 'j2',
    candidateId: 'c2',
    status: 'REJECTED',
    appliedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    cvUrl: '/mock-cv-2.pdf'
  },
  {
    id: 'app8',
    jobId: 'j3',
    candidateId: 'c1',
    status: 'WITHDRAWN',
    appliedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    cvUrl: '/mock-cv-1.pdf'
  }
];
