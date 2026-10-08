export const mockJobs = [
  {
    id: 'j1',
    title: 'Senior Frontend Developer',
    company: 'TechNova',
    location: 'Hà Nội',
    salary: { min: 1500, max: 2500, currency: 'USD' },
    type: 'Full-time',
    experienceLevel: 'Senior',
    status: 'PUBLISHED',
    postedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    description: 'We are looking for an experienced Frontend Developer with strong React skills.',
    requirements: ['3+ years experience with React', 'TypeScript proficiency', 'Experience with state management'],
    skills: ['React', 'TypeScript', 'JavaScript'],
    benefits: ['Health insurance', '13th month salary', 'Flexible working hours']
  },
  {
    id: 'j2',
    title: 'Node.js Backend Engineer',
    company: 'TechNova',
    location: 'Remote',
    salary: { min: 2000, max: 3000, currency: 'USD' },
    type: 'Full-time',
    experienceLevel: 'Mid-level',
    status: 'PUBLISHED',
    postedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    description: 'Join our backend team to build scalable microservices.',
    requirements: ['Node.js', 'Express', 'MongoDB', 'Microservices architecture'],
    skills: ['Node.js', 'MongoDB', 'Express'],
    benefits: ['Remote work', 'Annual performance bonus', 'Paid time off']
  },
  {
    id: 'j3',
    title: 'Junior React Developer',
    company: 'Innovate Solutions',
    location: 'Hồ Chí Minh',
    salary: { min: 800, max: 1200, currency: 'USD' },
    type: 'Contract',
    experienceLevel: 'Junior',
    status: 'PUBLISHED',
    postedAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(), // 10 hours ago
    description: 'Great opportunity for a junior developer to learn and grow.',
    requirements: ['Basic knowledge of React', 'HTML/CSS skills', 'Eagerness to learn'],
    skills: ['React', 'HTML', 'CSS'],
    benefits: ['Training program', 'Mentorship', 'Free lunch']
  }
];
