const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const env = require('../config/env');

const User = require('../models/User');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const Application = require('../models/Application');
const ApplicationStatusHistory = require('../models/ApplicationStatusHistory');
const Interview = require('../models/Interview');
const CV = require('../models/CV');
const Notification = require('../models/Notification');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

const seedData = async () => {
  try {
    console.log(`Connecting to MongoDB at: ${env.MONGODB_URI}...`);
    await mongoose.connect(env.MONGODB_URI);
    console.log('Connected to MongoDB successfully.');
    console.log(`Connected database: ${mongoose.connection.name}`);

    // 1. Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      Job.deleteMany({}),
      CandidateProfile.deleteMany({}),
      RecruiterProfile.deleteMany({}),
      Application.deleteMany({}),
      ApplicationStatusHistory.deleteMany({}),
      Interview.deleteMany({}),
      CV.deleteMany({}),
      Notification.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
    ]);
    console.log('Cleared existing database collections.');

    // 2. Hash password for all accounts (123456)
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('123456', salt);

    // 3. Create Users
    const recruiterUser = await User.create({
      email: 'recruiter@example.com',
      passwordHash,
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: 'RECRUITER',
      isActive: true,
      emailVerified: true,
    });

    const candidate1 = await User.create({
      email: 'candidate@example.com',
      passwordHash,
      firstName: 'Alex',
      lastName: 'Morgan',
      role: 'CANDIDATE',
      isActive: true,
      emailVerified: true,
    });

    const candidate2 = await User.create({
      email: 'david@example.com',
      passwordHash,
      firstName: 'David',
      lastName: 'Chen',
      role: 'CANDIDATE',
      isActive: true,
      emailVerified: true,
    });

    const candidate3 = await User.create({
      email: 'emily@example.com',
      passwordHash,
      firstName: 'Emily',
      lastName: 'Watson',
      role: 'CANDIDATE',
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
    console.log('Created Users (Recruiter, 3 Candidates, Admin).');

    // 4. Create Recruiter Profile
    await RecruiterProfile.create({
      userId: recruiterUser._id,
      position: 'Talent Acquisition Director',
      department: 'Human Resources',
      phone: '+84 28 3822 8888',
      companyName: 'TechCorp Vietnam',
      companyDescription: 'Premier Fintech & AI Engineering Hub in Southeast Asia.',
      companyLocation: 'District 1, Ho Chi Minh City, Vietnam',
      companyLogoUrl: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=80',
    });
    console.log('Created Recruiter Profile for TechCorp Vietnam.');

    // 5. Create Candidate Profiles
    await CandidateProfile.create([
      {
        userId: candidate1._id,
        headline: 'Senior Full Stack & React Specialist',
        phone: '+84 901 234 567',
        location: 'Ho Chi Minh City, Vietnam',
        summary: 'Experienced developer with 6+ years building enterprise SaaS and high-concurrency web applications using React, Node.js, and TypeScript.',
        skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'PostgreSQL', 'Docker', 'AWS'],
        educations: [
          {
            school: 'VNU University of Technology (BK HCM)',
            degree: 'Bachelor of Science',
            fieldOfStudy: 'Computer Science',
            startDate: new Date('2015-09-01'),
            endDate: new Date('2019-06-30'),
            current: false,
          },
        ],
        workExperiences: [
          {
            company: 'Vanguard Digital Solutions',
            position: 'Lead Full Stack Engineer',
            description: 'Architected micro-frontends and real-time payment gateway serving 500k active users.',
            startDate: new Date('2021-03-01'),
            endDate: null,
            current: true,
          },
          {
            company: 'NextGen Innovations',
            position: 'Software Engineer',
            description: 'Developed responsive dashboard interfaces and RESTful microservices.',
            startDate: new Date('2019-07-01'),
            endDate: new Date('2021-02-28'),
            current: false,
          },
        ],
        certifications: [
          {
            name: 'AWS Certified Solutions Architect - Associate',
            issuer: 'Amazon Web Services',
            issueDate: new Date('2022-04-15'),
            expiresAt: new Date('2025-04-15'),
          },
        ],
      },
      {
        userId: candidate2._id,
        headline: 'Frontend Engineer (React / Next.js)',
        phone: '+84 912 345 678',
        location: 'Da Nang, Vietnam',
        summary: 'Passionate UI/UX focused frontend engineer with expertise in design systems and Web Performance optimization.',
        skills: ['React', 'Next.js', 'Tailwind CSS', 'Redux Toolkit', 'Jest', 'UI/UX Design'],
        educations: [
          {
            school: 'Da Nang University of Science and Technology',
            degree: 'Engineer Degree',
            fieldOfStudy: 'Information Technology',
            startDate: new Date('2017-09-01'),
            endDate: new Date('2021-06-30'),
            current: false,
          },
        ],
        workExperiences: [
          {
            company: 'PixelCraft Studio',
            position: 'Senior Frontend Developer',
            description: 'Built high-converting landing pages and design system components.',
            startDate: new Date('2022-01-01'),
            endDate: null,
            current: true,
          },
        ],
        certifications: [],
      },
      {
        userId: candidate3._id,
        headline: 'DevOps & Site Reliability Engineer',
        phone: '+84 988 765 432',
        location: 'Hanoi, Vietnam',
        summary: 'Cloud infrastructure architect specializing in Kubernetes, CI/CD pipelines, Terraform, and zero-downtime deployments.',
        skills: ['Kubernetes', 'Docker', 'AWS', 'Terraform', 'CI/CD GitHub Actions', 'Linux', 'Python'],
        educations: [
          {
            school: 'Hanoi University of Science and Technology (HUST)',
            degree: 'Bachelor of Engineering',
            fieldOfStudy: 'Telecommunications & Networks',
            startDate: new Date('2016-09-01'),
            endDate: new Date('2020-06-30'),
            current: false,
          },
        ],
        workExperiences: [
          {
            company: 'CloudMatrix Technologies',
            position: 'DevOps Engineer',
            description: 'Managed multi-region AWS EKS clusters and automated GitOps workflows with ArgoCD.',
            startDate: new Date('2020-08-01'),
            endDate: null,
            current: true,
          },
        ],
        certifications: [
          {
            name: 'Certified Kubernetes Administrator (CKA)',
            issuer: 'Cloud Native Computing Foundation',
            issueDate: new Date('2023-01-10'),
            expiresAt: new Date('2026-01-10'),
          },
        ],
      },
    ]);
    console.log('Created 3 Candidate Profiles.');

    // 6. Create CVs for candidates
    const cv1 = await CV.create({
      candidateId: candidate1._id,
      fileName: 'Alex_Morgan_Senior_FullStack_Resume.pdf',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'application/pdf',
      fileSize: 245800,
      isPrimary: true,
    });

    const cv2 = await CV.create({
      candidateId: candidate2._id,
      fileName: 'David_Chen_Frontend_Engineer_CV.pdf',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'application/pdf',
      fileSize: 198400,
      isPrimary: true,
    });

    const cv3 = await CV.create({
      candidateId: candidate3._id,
      fileName: 'Emily_Watson_DevOps_Cloud_Resume.pdf',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'application/pdf',
      fileSize: 312000,
      isPrimary: true,
    });
    console.log('Created Primary CVs for candidates.');

    // 7. Create Test Jobs
    const jobReact = await Job.create({
      recruiterId: recruiterUser._id,
      title: 'Senior React Developer',
      department: 'Frontend Engineering',
      description: 'We are seeking an experienced React Engineer to design and deliver high-performance user interfaces for our core financial analytics dashboard. You will work alongside UX designers and backend engineers to craft responsive, scalable features.',
      requirements: [
        '5+ years of experience with modern React, JavaScript/TypeScript, and state management',
        'Strong knowledge of web performance tuning, responsive design, and CSS in JS / modern CSS',
        'Hands-on experience with unit testing (Jest, React Testing Library)',
        'Good communication skills and ability to mentor junior team members',
      ],
      responsibilities: [
        'Build and maintain key user-facing features on our flagship React web application',
        'Participate in code reviews, technical architecture design, and sprint planning',
        'Collaborate with Product and QA to ensure seamless feature delivery',
      ],
      location: 'Ho Chi Minh City, Vietnam',
      employmentType: 'FULL_TIME',
      workplaceType: 'HYBRID',
      experienceLevel: 'SENIOR',
      salaryMin: 2800,
      salaryMax: 4200,
      currency: 'USD',
      status: 'PUBLISHED',
      publishedAt: new Date(),
    });

    const jobFullstack = await Job.create({
      recruiterId: recruiterUser._id,
      title: 'Full Stack Node & React Engineer',
      department: 'Platform Engineering',
      description: 'Looking for a talented Full Stack Developer to build robust microservices and interactive dashboards. Join a fast-paced environment where your code directly impacts hundreds of thousands of daily transactions.',
      requirements: [
        '3+ years of experience with Node.js, Express, and React',
        'Familiarity with MongoDB or PostgreSQL, schema modeling, and indexing',
        'Understanding of RESTful APIs, JWT authentication, and secure coding practices',
      ],
      responsibilities: [
        'Develop end-to-end features spanning React client and Node.js backend',
        'Optimize API endpoints and database queries for low latency and high availability',
      ],
      location: 'Remote, Vietnam',
      employmentType: 'FULL_TIME',
      workplaceType: 'REMOTE',
      experienceLevel: 'MID_LEVEL',
      salaryMin: 45000000,
      salaryMax: 65000000,
      currency: 'VND',
      status: 'PUBLISHED',
      publishedAt: new Date(),
    });

    const jobDevOps = await Job.create({
      recruiterId: recruiterUser._id,
      title: 'DevOps & Cloud Infrastructure Specialist',
      department: 'Infrastructure & SRE',
      description: 'Lead our AWS cloud operations and continuous deployment infrastructure. Implement automated CI/CD pipelines, container orchestration with Kubernetes, and enterprise-grade observability.',
      requirements: [
        'Proven experience administering AWS infrastructure with Terraform',
        'Deep knowledge of Kubernetes, Docker containerization, and Helm',
        'Proficiency in Prometheus, Grafana, and ELK/Loki log aggregation',
      ],
      responsibilities: [
        'Ensure 99.99% system reliability across multi-region production workloads',
        'Maintain automated deployment pipelines with GitHub Actions and ArgoCD',
      ],
      location: 'Hanoi / Remote',
      employmentType: 'FULL_TIME',
      workplaceType: 'REMOTE',
      experienceLevel: 'SENIOR',
      salaryMin: 3200,
      salaryMax: 4800,
      currency: 'USD',
      status: 'PUBLISHED',
      publishedAt: new Date(),
    });

    const jobJunior = await Job.create({
      recruiterId: recruiterUser._id,
      title: 'Junior Frontend Developer',
      department: 'Frontend Engineering',
      description: 'Great opportunity for an ambitious junior developer with good foundation in JavaScript and modern UI frameworks to grow fast in a supportive senior-led environment.',
      requirements: ['Basic proficiency in JavaScript, HTML5, CSS3, and React', 'Passion for clean code and problem solving'],
      responsibilities: ['Assist senior engineers in building UI components and fixing bugs'],
      location: 'Ho Chi Minh City',
      employmentType: 'FULL_TIME',
      workplaceType: 'ONSITE',
      experienceLevel: 'ENTRY_LEVEL',
      salaryMin: 12000000,
      salaryMax: 20000000,
      currency: 'VND',
      status: 'PUBLISHED',
      publishedAt: new Date(),
    });
    console.log('Created 4 Published Jobs.');

    // 8. Create Applications across stages in Pipeline
    // App 1: SHORTLISTED (Alex Morgan -> Senior React Developer) -> READY TO TEST SCHEDULE INTERVIEW!
    const appShortlisted = await Application.create({
      candidateId: candidate1._id,
      jobId: jobReact._id,
      cvId: cv1._id,
      submittedCvName: cv1.fileName,
      submittedCvUrl: cv1.fileUrl,
      coverLetter: 'Dear Hiring Team, with over 6 years of deep React and TypeScript experience, I am excited about the Senior React Developer opening at TechCorp Vietnam. Looking forward to discussing how my background aligns with your architectural goals.',
      status: 'SHORTLISTED',
      appliedAt: new Date(Date.now() - 86400000 * 5),
    });

    await ApplicationStatusHistory.create([
      {
        applicationId: appShortlisted._id,
        fromStatus: null,
        toStatus: 'SUBMITTED',
        changedByUserId: candidate1._id,
        note: 'Application submitted online',
        changedAt: new Date(Date.now() - 86400000 * 5),
      },
      {
        applicationId: appShortlisted._id,
        fromStatus: 'SUBMITTED',
        toStatus: 'UNDER_REVIEW',
        changedByUserId: recruiterUser._id,
        note: 'Resume profile and portfolio reviewed',
        changedAt: new Date(Date.now() - 86400000 * 3),
      },
      {
        applicationId: appShortlisted._id,
        fromStatus: 'UNDER_REVIEW',
        toStatus: 'SHORTLISTED',
        changedByUserId: recruiterUser._id,
        note: 'Candidate shortlisted for technical round. Ready to schedule interview.',
        changedAt: new Date(Date.now() - 86400000 * 1),
      },
    ]);

    // App 2: INTERVIEW (David Chen -> Full Stack Engineer) -> With existing SCHEDULED Interview!
    const appInterview = await Application.create({
      candidateId: candidate2._id,
      jobId: jobFullstack._id,
      cvId: cv2._id,
      submittedCvName: cv2.fileName,
      submittedCvUrl: cv2.fileUrl,
      coverLetter: 'I am excited to apply for the Full Stack position. My strong React and Node background makes me a great fit.',
      status: 'INTERVIEW',
      appliedAt: new Date(Date.now() - 86400000 * 7),
    });

    await ApplicationStatusHistory.create([
      {
        applicationId: appInterview._id,
        fromStatus: null,
        toStatus: 'SUBMITTED',
        changedByUserId: candidate2._id,
        note: 'Application submitted',
        changedAt: new Date(Date.now() - 86400000 * 7),
      },
      {
        applicationId: appInterview._id,
        fromStatus: 'SUBMITTED',
        toStatus: 'UNDER_REVIEW',
        changedByUserId: recruiterUser._id,
        note: 'Under initial screening',
        changedAt: new Date(Date.now() - 86400000 * 5),
      },
      {
        applicationId: appInterview._id,
        fromStatus: 'UNDER_REVIEW',
        toStatus: 'SHORTLISTED',
        changedByUserId: recruiterUser._id,
        note: 'Shortlisted for technical interview',
        changedAt: new Date(Date.now() - 86400000 * 3),
      },
      {
        applicationId: appInterview._id,
        fromStatus: 'SHORTLISTED',
        toStatus: 'INTERVIEW',
        changedByUserId: recruiterUser._id,
        note: 'Technical round scheduled via Google Meet',
        changedAt: new Date(Date.now() - 86400000 * 1),
      },
    ]);

    // Create Scheduled Interview for App 2
    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() + 3);
    scheduledDate.setHours(10, 0, 0, 0);

    const interview2 = await Interview.create({
      applicationId: appInterview._id,
      candidateId: candidate2._id,
      recruiterId: recruiterUser._id,
      jobId: jobFullstack._id,
      scheduledAt: scheduledDate,
      durationMinutes: 60,
      type: 'ONLINE',
      meetingLink: 'https://meet.google.com/tc-interview-2026',
      location: null,
      status: 'SCHEDULED',
      notes: 'Technical coding assessment and system design interview.',
    });

    // App 3: SUBMITTED (Emily Watson -> DevOps Specialist)
    const appSubmitted = await Application.create({
      candidateId: candidate3._id,
      jobId: jobDevOps._id,
      cvId: cv3._id,
      submittedCvName: cv3.fileName,
      submittedCvUrl: cv3.fileUrl,
      coverLetter: 'I am interested in taking charge of your cloud operations and Kubernetes infrastructure.',
      status: 'SUBMITTED',
      appliedAt: new Date(Date.now() - 86400000 * 1),
    });

    await ApplicationStatusHistory.create({
      applicationId: appSubmitted._id,
      fromStatus: null,
      toStatus: 'SUBMITTED',
      changedByUserId: candidate3._id,
      note: 'Application received',
      changedAt: new Date(Date.now() - 86400000 * 1),
    });

    // App 4: UNDER_REVIEW (Emily Watson -> Full Stack Engineer)
    const appUnderReview = await Application.create({
      candidateId: candidate3._id,
      jobId: jobFullstack._id,
      cvId: cv3._id,
      submittedCvName: cv3.fileName,
      submittedCvUrl: cv3.fileUrl,
      coverLetter: 'Applying for backend cloud role.',
      status: 'UNDER_REVIEW',
      appliedAt: new Date(Date.now() - 86400000 * 4),
    });

    await ApplicationStatusHistory.create([
      {
        applicationId: appUnderReview._id,
        fromStatus: null,
        toStatus: 'SUBMITTED',
        changedByUserId: candidate3._id,
        note: 'Submitted application',
        changedAt: new Date(Date.now() - 86400000 * 4),
      },
      {
        applicationId: appUnderReview._id,
        fromStatus: 'SUBMITTED',
        toStatus: 'UNDER_REVIEW',
        changedByUserId: recruiterUser._id,
        note: 'Profile passed initial screening',
        changedAt: new Date(Date.now() - 86400000 * 2),
      },
    ]);

    // App 5: OFFER (David Chen -> Junior Developer)
    const appOffer = await Application.create({
      candidateId: candidate2._id,
      jobId: jobJunior._id,
      cvId: cv2._id,
      submittedCvName: cv2.fileName,
      submittedCvUrl: cv2.fileUrl,
      coverLetter: 'Applying to kickstart my career.',
      status: 'OFFER',
      appliedAt: new Date(Date.now() - 86400000 * 14),
    });

    await ApplicationStatusHistory.create([
      {
        applicationId: appOffer._id,
        fromStatus: null,
        toStatus: 'SUBMITTED',
        changedByUserId: candidate2._id,
        note: 'Submitted',
        changedAt: new Date(Date.now() - 86400000 * 14),
      },
      {
        applicationId: appOffer._id,
        fromStatus: 'SUBMITTED',
        toStatus: 'SHORTLISTED',
        changedByUserId: recruiterUser._id,
        note: 'Fast tracked',
        changedAt: new Date(Date.now() - 86400000 * 10),
      },
      {
        applicationId: appOffer._id,
        fromStatus: 'SHORTLISTED',
        toStatus: 'INTERVIEW',
        changedByUserId: recruiterUser._id,
        note: 'Passed interview with flying colors',
        changedAt: new Date(Date.now() - 86400000 * 5),
      },
      {
        applicationId: appOffer._id,
        fromStatus: 'INTERVIEW',
        toStatus: 'OFFER',
        changedByUserId: recruiterUser._id,
        note: 'Official offer extended: 18,000,000 VND / month',
        changedAt: new Date(Date.now() - 86400000 * 1),
      },
    ]);

    // App 6: HIRED (Alex Morgan -> Full Stack Engineer)
    const appHired = await Application.create({
      candidateId: candidate1._id,
      jobId: jobFullstack._id,
      cvId: cv1._id,
      submittedCvName: cv1.fileName,
      submittedCvUrl: cv1.fileUrl,
      coverLetter: 'Looking forward to working together.',
      status: 'HIRED',
      appliedAt: new Date(Date.now() - 86400000 * 20),
    });

    await ApplicationStatusHistory.create([
      {
        applicationId: appHired._id,
        fromStatus: 'OFFER',
        toStatus: 'HIRED',
        changedByUserId: recruiterUser._id,
        note: 'Candidate accepted offer. Onboarding date scheduled.',
        changedAt: new Date(Date.now() - 86400000 * 2),
      },
    ]);

    // App 7: REJECTED (Emily Watson -> Senior React)
    const appRejected = await Application.create({
      candidateId: candidate3._id,
      jobId: jobReact._id,
      cvId: cv3._id,
      submittedCvName: cv3.fileName,
      submittedCvUrl: cv3.fileUrl,
      coverLetter: 'Cross applying from DevOps.',
      status: 'REJECTED',
      appliedAt: new Date(Date.now() - 86400000 * 10),
    });

    await ApplicationStatusHistory.create([
      {
        applicationId: appRejected._id,
        fromStatus: 'SUBMITTED',
        toStatus: 'REJECTED',
        changedByUserId: recruiterUser._id,
        note: 'Candidate skill profile focuses heavily on DevOps rather than React frontend.',
        changedAt: new Date(Date.now() - 86400000 * 8),
      },
    ]);

    console.log('Created Applications across all 7 pipeline stages.');

    // 9. Create Messaging Conversation between Alex & Sarah
    const conversation = await Conversation.create({
      candidateId: candidate1._id,
      recruiterId: recruiterUser._id,
      jobId: jobReact._id,
      applicationId: appShortlisted._id,
      lastMessageAt: new Date(),
    });

    await Message.create([
      {
        conversationId: conversation._id,
        senderUserId: candidate1._id,
        content: 'Hi Sarah, thank you for considering my application for the Senior React Developer role!',
        sentAt: new Date(Date.now() - 3600000 * 5),
        readAt: new Date(Date.now() - 3600000 * 4),
      },
      {
        conversationId: conversation._id,
        senderUserId: recruiterUser._id,
        content: 'Hi Alex! We were very impressed with your portfolio and experience. We have shortlisted you and will schedule the technical interview shortly!',
        sentAt: new Date(Date.now() - 3600000 * 2),
        readAt: null,
      },
    ]);
    console.log('Created Conversation and Messages.');

    // 10. Create Notifications
    await Notification.create([
      {
        userId: candidate1._id,
        type: 'APPLICATION_STATUS_CHANGED',
        title: 'Application Shortlisted',
        message: 'Congratulations! Your application for Senior React Developer at TechCorp Vietnam has been shortlisted.',
        referenceType: 'APPLICATION',
        referenceId: appShortlisted._id,
        isRead: false,
      },
      {
        userId: candidate2._id,
        type: 'INTERVIEW_SCHEDULED',
        title: 'Interview Scheduled',
        message: 'Your interview for Full Stack Node & React Engineer has been scheduled for 10:00 AM.',
        referenceType: 'INTERVIEW',
        referenceId: interview2._id,
        isRead: false,
      },
      {
        userId: recruiterUser._id,
        type: 'APPLICATION_SUBMITTED',
        title: 'New Application Received',
        message: 'Emily Watson has applied for DevOps & Cloud Infrastructure Specialist.',
        referenceType: 'APPLICATION',
        referenceId: appSubmitted._id,
        isRead: false,
      },
    ]);
    console.log('Created Notifications for Candidate and Recruiter.');

    console.log('\n======================================================');
    console.log(`Connected database: ${mongoose.connection.name}`);
    console.log(`✅ ALL TEST DATA SEEDED SUCCESSFULLY INTO: ${mongoose.connection.name}`);
    console.log('======================================================');
    console.log('\n🔑 TEST LOGIN CREDENTIALS:');
    console.log('------------------------------------------------------');
    console.log('1. RECRUITER:');
    console.log('   Email:    recruiter@example.com');
    console.log('   Password: 123456');
    console.log('   Company:  TechCorp Vietnam');
    console.log('');
    console.log('2. CANDIDATES:');
    console.log('   - Alex Morgan:   candidate@example.com / 123456 (Status: SHORTLISTED -> Ready for Schedule Interview!)');
    console.log('   - David Chen:    david@example.com     / 123456 (Status: INTERVIEW & OFFER)');
    console.log('   - Emily Watson:  emily@example.com     / 123456 (Status: SUBMITTED & UNDER_REVIEW)');
    console.log('');
    console.log('3. ADMIN:');
    console.log('   Email:    admin@example.com');
    console.log('   Password: 123456');
    console.log('------------------------------------------------------\n');

    await mongoose.connection.close();
    console.log('Database connection closed gracefully.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
