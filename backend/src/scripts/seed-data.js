const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const env = require('../config/env');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Job.deleteMany({});
    await CandidateProfile.deleteMany({});
    console.log('Cleared existing data');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('123456', salt);

    // Create test users using final passwordHash and isActive fields
    const candidateUser = await User.create({
      email: 'candidate@example.com',
      passwordHash,
      firstName: 'Alex',
      lastName: 'Morgan',
      role: 'CANDIDATE',
      isActive: true,
      emailVerified: true,
    });

    const recruiterUser = await User.create({
      email: 'recruiter@example.com',
      passwordHash,
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: 'RECRUITER',
      isActive: true,
      emailVerified: true,
    });

    const adminUser = await User.create({
      email: 'admin@example.com',
      passwordHash,
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMIN',
      isActive: true,
      emailVerified: true,
    });

    console.log('Created test users');

    // Create candidate profile
    await CandidateProfile.create({
      userId: candidateUser._id,
      headline: 'Full Stack Developer',
      phone: '+84 123 456 789',
      location: 'Ho Chi Minh City',
      summary: 'Passionate developer with 5 years of experience in web development',
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Python'],
      educations: [
        {
          school: 'FPT University',
          degree: 'Bachelor',
          fieldOfStudy: 'Computer Science',
          startDate: new Date('2016-09-01'),
          endDate: new Date('2020-05-30'),
          current: false,
        },
      ],
      workExperiences: [
        {
          company: 'Tech Company A',
          position: 'Senior Developer',
          description: 'Led development of e-commerce platform',
          startDate: new Date('2021-01-01'),
          endDate: null,
          current: true,
        },
        {
          company: 'Tech Company B',
          position: 'Junior Developer',
          description: 'Worked on web applications',
          startDate: new Date('2020-06-01'),
          endDate: new Date('2020-12-31'),
          current: false,
        },
      ],
      certifications: [
        {
          name: 'AWS Certified Solutions Architect',
          issuer: 'Amazon',
          issueDate: new Date('2022-01-15'),
          expiresAt: new Date('2025-01-15'),
        },
      ],
    });

    console.log('Created candidate profile');

    // Create test jobs
    const jobs = await Job.create([
      {
        title: 'Senior React Developer',
        description: 'Looking for an experienced React developer to join our team',
        location: 'Ho Chi Minh City',
        employmentType: 'FULL_TIME',
        workplaceType: 'HYBRID',
        experienceLevel: 'SENIOR',
        salaryMin: 3000,
        salaryMax: 5000,
        currency: 'USD',
        status: 'PUBLISHED',
        recruiterId: recruiterUser._id,
      },
      {
        title: 'Full Stack JavaScript Developer',
        description: 'Join our fast-growing startup building innovative solutions',
        location: 'Remote',
        employmentType: 'FULL_TIME',
        workplaceType: 'REMOTE',
        experienceLevel: 'MID_LEVEL',
        salaryMin: 2500,
        salaryMax: 4000,
        currency: 'USD',
        status: 'PUBLISHED',
        recruiterId: recruiterUser._id,
      },
      {
        title: 'Backend Engineer (Python)',
        description: 'We need a Python backend engineer for our data platform',
        location: 'Da Nang',
        employmentType: 'FULL_TIME',
        workplaceType: 'ONSITE',
        experienceLevel: 'MID_LEVEL',
        salaryMin: 2000,
        salaryMax: 3500,
        currency: 'USD',
        status: 'PUBLISHED',
        recruiterId: recruiterUser._id,
      },
      {
        title: 'Frontend Developer (React)',
        description: 'Create beautiful and responsive UIs with React',
        location: 'Ho Chi Minh City',
        employmentType: 'FULL_TIME',
        workplaceType: 'HYBRID',
        experienceLevel: 'ENTRY_LEVEL',
        salaryMin: 1500,
        salaryMax: 2500,
        currency: 'USD',
        status: 'PUBLISHED',
        recruiterId: recruiterUser._id,
      },
      {
        title: 'DevOps Engineer',
        description: 'Manage and optimize our cloud infrastructure',
        location: 'Remote',
        employmentType: 'FULL_TIME',
        workplaceType: 'REMOTE',
        experienceLevel: 'MID_LEVEL',
        salaryMin: 3000,
        salaryMax: 4500,
        currency: 'USD',
        status: 'PUBLISHED',
        recruiterId: recruiterUser._id,
      },
    ]);

    console.log('Created 5 test jobs');

    console.log('\n✅ Seed data created successfully!\n');
    console.log('Test Users:');
    console.log('- Candidate: candidate@example.com / 123456');
    console.log('- Recruiter: recruiter@example.com / 123456');
    console.log('\nTest Jobs: 5 published jobs created');

    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
