# Recruitment Candidate Management System - API Specification

## Base URL
```
http://localhost:3000/api
```

## Authentication
- All endpoints require JWT token in header: `Authorization: Bearer {token}`
- Exception: Login, Register, Forgot Password, Reset Password, Verify Email

---

## 1. AUTHENTICATION ENDPOINTS

### 1.1 Register Candidate
**POST** `/auth/register`

**Request Body:**
```json
{
  "email": "string",
  "password": "string",
  "firstName": "string",
  "lastName": "string",
  "role": "CANDIDATE" | "RECRUITER"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "user": {
    "id": "string",
    "email": "string",
    "firstName": "string",
    "lastName": "string",
    "role": "CANDIDATE" | "RECRUITER",
    "status": "INACTIVE",
    "createdAt": "ISO8601"
  }
}
```

---

### 1.2 Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "JWT_TOKEN",
  "user": {
    "id": "string",
    "email": "string",
    "firstName": "string",
    "lastName": "string",
    "role": "CANDIDATE" | "RECRUITER" | "ADMIN",
    "status": "ACTIVE" | "INACTIVE",
    "createdAt": "ISO8601"
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

### 1.3 Logout
**POST** `/auth/logout`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 1.4 Forgot Password
**POST** `/auth/forgot-password`

**Request Body:**
```json
{
  "email": "string"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset link sent to your email"
}
```

---

### 1.5 Reset Password
**POST** `/auth/reset-password`

**Request Body:**
```json
{
  "token": "string",
  "newPassword": "string"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

---

### 1.6 Verify Email
**POST** `/auth/verify-email`

**Request Body:**
```json
{
  "token": "string"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Email verified successfully",
  "user": {
    "id": "string",
    "email": "string",
    "status": "ACTIVE"
  }
}
```

---

## 2. CANDIDATE PROFILE ENDPOINTS

### 2.1 Get Candidate Profile
**GET** `/candidates/profile`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "userId": "string",
    "personalInfo": {
      "firstName": "string",
      "lastName": "string",
      "email": "string",
      "phone": "string",
      "location": "string",
      "dateOfBirth": "YYYY-MM-DD"
    },
    "professionalSummary": {
      "title": "string",
      "summary": "string"
    },
    "education": [
      {
        "id": "string",
        "school": "string",
        "degree": "string",
        "fieldOfStudy": "string",
        "startDate": "YYYY-MM-DD",
        "endDate": "YYYY-MM-DD",
        "current": "boolean"
      }
    ],
    "experience": [
      {
        "id": "string",
        "company": "string",
        "position": "string",
        "description": "string",
        "startDate": "YYYY-MM-DD",
        "endDate": "YYYY-MM-DD",
        "current": "boolean"
      }
    ],
    "skills": [
      {
        "id": "string",
        "name": "string",
        "level": "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT"
      }
    ],
    "certifications": [
      {
        "id": "string",
        "name": "string",
        "issuer": "string",
        "issueDate": "YYYY-MM-DD",
        "expirationDate": "YYYY-MM-DD"
      }
    ],
    "cvs": [
      {
        "id": "string",
        "fileName": "string",
        "fileUrl": "string",
        "isPrimary": "boolean",
        "uploadedAt": "ISO8601"
      }
    ],
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }
}
```

---

### 2.2 Create Candidate Profile
**POST** `/candidates/profile`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "personalInfo": {
    "firstName": "string",
    "lastName": "string",
    "phone": "string",
    "location": "string",
    "dateOfBirth": "YYYY-MM-DD"
  },
  "professionalSummary": {
    "title": "string",
    "summary": "string"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Profile created successfully",
  "data": { ... } // Full profile object
}
```

---

### 2.3 Update Candidate Profile
**PUT** `/candidates/profile`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "personalInfo": { ... },
  "professionalSummary": { ... }
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { ... } // Full profile object
}
```

---

### 2.4 Update Contact Information
**PATCH** `/candidates/profile/contact`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "email": "string",
  "phone": "string",
  "location": "string"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Contact information updated",
  "data": { ... }
}
```

---

### 2.5 Add Education
**POST** `/candidates/profile/education`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "school": "string",
  "degree": "string",
  "fieldOfStudy": "string",
  "startDate": "YYYY-MM-DD",
  "endDate": "YYYY-MM-DD",
  "current": "boolean"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Education added successfully",
  "data": { ... }
}
```

---

### 2.6 Update Education
**PUT** `/candidates/profile/education/{educationId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Education updated successfully",
  "data": { ... }
}
```

---

### 2.7 Delete Education
**DELETE** `/candidates/profile/education/{educationId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Education deleted successfully"
}
```

---

### 2.8 Add Work Experience
**POST** `/candidates/profile/experience`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "company": "string",
  "position": "string",
  "description": "string",
  "startDate": "YYYY-MM-DD",
  "endDate": "YYYY-MM-DD",
  "current": "boolean"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Experience added successfully",
  "data": { ... }
}
```

---

### 2.9 Update Work Experience
**PUT** `/candidates/profile/experience/{experienceId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Experience updated successfully",
  "data": { ... }
}
```

---

### 2.10 Delete Work Experience
**DELETE** `/candidates/profile/experience/{experienceId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Experience deleted successfully"
}
```

---

### 2.11 Add Skill
**POST** `/candidates/profile/skills`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "name": "string",
  "level": "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Skill added successfully",
  "data": { ... }
}
```

---

### 2.12 Delete Skill
**DELETE** `/candidates/profile/skills/{skillId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Skill deleted successfully"
}
```

---

### 2.13 Add Certification
**POST** `/candidates/profile/certifications`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "name": "string",
  "issuer": "string",
  "issueDate": "YYYY-MM-DD",
  "expirationDate": "YYYY-MM-DD"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Certification added successfully",
  "data": { ... }
}
```

---

### 2.14 Update Certification
**PUT** `/candidates/profile/certifications/{certId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Certification updated successfully",
  "data": { ... }
}
```

---

### 2.15 Delete Certification
**DELETE** `/candidates/profile/certifications/{certId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Certification deleted successfully"
}
```

---

## 3. CV MANAGEMENT ENDPOINTS

### 3.1 Upload CV
**POST** `/candidates/cv/upload`

**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`

**Request Body:**
```
file: File (pdf, doc, docx)
isPrimary: boolean (optional, default: false)
```

**Response (201):**
```json
{
  "success": true,
  "message": "CV uploaded successfully",
  "data": {
    "id": "string",
    "fileName": "string",
    "fileUrl": "string",
    "fileSize": "number",
    "isPrimary": "boolean",
    "uploadedAt": "ISO8601"
  }
}
```

---

### 3.2 Get All CVs
**GET** `/candidates/cv/list`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "fileName": "string",
      "fileUrl": "string",
      "isPrimary": "boolean",
      "uploadedAt": "ISO8601"
    }
  ]
}
```

---

### 3.3 Download CV
**GET** `/candidates/cv/{cvId}/download`

**Headers:** `Authorization: Bearer {token}`

**Response:** File (with Content-Disposition header)

---

### 3.4 Set Primary CV
**PATCH** `/candidates/cv/{cvId}/primary`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Primary CV updated successfully",
  "data": { ... }
}
```

---

### 3.5 Delete CV
**DELETE** `/candidates/cv/{cvId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "CV deleted successfully"
}
```

---

## 4. JOB ENDPOINTS

### 4.1 Get All Jobs (Published)
**GET** `/jobs`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20)
search: string (optional)
location: string (optional)
salaryMin: number (optional)
salaryMax: number (optional)
jobType: string (optional) - FULL_TIME, PART_TIME, CONTRACT
experienceLevel: string (optional) - ENTRY, MID, SENIOR
status: string (optional) - PUBLISHED, DRAFT, CLOSED
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "title": "string",
      "company": "string",
      "description": "string",
      "location": "string",
      "salaryRange": "string",
      "jobType": "FULL_TIME" | "PART_TIME" | "CONTRACT",
      "experienceLevel": "ENTRY" | "MID" | "SENIOR",
      "requiredSkills": ["string"],
      "deadline": "ISO8601",
      "status": "PUBLISHED" | "DRAFT" | "CLOSED",
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601"
    }
  ],
  "pagination": {
    "total": "number",
    "page": "number",
    "limit": "number",
    "totalPages": "number"
  }
}
```

---

### 4.2 Get Job Details
**GET** `/jobs/{jobId}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "title": "string",
    "company": "string",
    "description": "string",
    "location": "string",
    "salaryRange": "string",
    "jobType": "string",
    "experienceLevel": "string",
    "requiredSkills": ["string"],
    "deadline": "ISO8601",
    "status": "string",
    "recruiter": {
      "id": "string",
      "name": "string",
      "email": "string"
    },
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }
}
```

---

### 4.3 Save Job (Bookmark)
**POST** `/jobs/{jobId}/save`

**Headers:** `Authorization: Bearer {token}`

**Response (201):**
```json
{
  "success": true,
  "message": "Job saved successfully"
}
```

---

### 4.4 Get Saved Jobs
**GET** `/jobs/saved`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20)
```

**Response (200):**
```json
{
  "success": true,
  "data": [ ... ], // Same job object
  "pagination": { ... }
}
```

---

### 4.5 Remove Saved Job
**DELETE** `/jobs/{jobId}/save`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Job removed from saved jobs"
}
```

---

### 4.6 Get Recommended Jobs
**GET** `/jobs/recommended`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
limit: number (default: 10)
```

**Response (200):**
```json
{
  "success": true,
  "data": [ ... ] // Array of recommended job objects
}
```

---

## 5. APPLICATION ENDPOINTS

### 5.1 Create Job Application (Draft)
**POST** `/applications`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "jobId": "string",
  "coverLetter": "string (optional)",
  "cvId": "string (optional)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Application draft created",
  "data": {
    "id": "string",
    "jobId": "string",
    "candidateId": "string",
    "coverLetter": "string",
    "cvId": "string",
    "status": "DRAFT",
    "appliedAt": null,
    "createdAt": "ISO8601"
  }
}
```

---

### 5.2 Submit Job Application
**POST** `/applications/{applicationId}/submit`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "id": "string",
    "jobId": "string",
    "status": "SUBMITTED",
    "appliedAt": "ISO8601"
  }
}
```

---

### 5.3 Get My Applications
**GET** `/applications`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20)
status: string (optional) - DRAFT, SUBMITTED, SHORTLISTED, INTERVIEW, REJECTED, HIRED, WITHDRAWN
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "jobId": "string",
      "job": {
        "id": "string",
        "title": "string",
        "company": "string",
        "location": "string"
      },
      "status": "DRAFT" | "SUBMITTED" | "SHORTLISTED" | "INTERVIEW" | "REJECTED" | "HIRED" | "WITHDRAWN",
      "appliedAt": "ISO8601",
      "updatedAt": "ISO8601"
    }
  ],
  "pagination": { ... }
}
```

---

### 5.4 Get Application Details
**GET** `/applications/{applicationId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "jobId": "string",
    "job": { ... },
    "candidateId": "string",
    "coverLetter": "string",
    "cvId": "string",
    "status": "string",
    "appliedAt": "ISO8601",
    "statusHistory": [
      {
        "status": "string",
        "updatedAt": "ISO8601",
        "updatedBy": "string"
      }
    ],
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }
}
```

---

### 5.5 Update Application (Draft Only)
**PUT** `/applications/{applicationId}`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "coverLetter": "string",
  "cvId": "string"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Application updated successfully",
  "data": { ... }
}
```

---

### 5.6 Withdraw Application
**POST** `/applications/{applicationId}/withdraw`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "reason": "string (optional)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Application withdrawn successfully",
  "data": {
    "id": "string",
    "status": "WITHDRAWN"
  }
}
```

---

## 6. INTERVIEW ENDPOINTS

### 6.1 Get My Interviews
**GET** `/interviews`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20)
status: string (optional) - SCHEDULED, COMPLETED, CANCELLED, RESCHEDULED
role: string (optional) - CANDIDATE or RECRUITER
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "applicationId": "string",
      "jobId": "string",
      "jobTitle": "string",
      "company": "string",
      "candidateId": "string",
      "date": "ISO8601",
      "type": "PHONE" | "VIDEO" | "IN_PERSON",
      "link": "string (optional)",
      "status": "SCHEDULED" | "COMPLETED" | "CANCELLED" | "RESCHEDULED",
      "notes": "string (optional)",
      "createdAt": "ISO8601"
    }
  ],
  "pagination": { ... }
}
```

---

### 6.2 Get Interview Details
**GET** `/interviews/{interviewId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "applicationId": "string",
    "jobId": "string",
    "candidateId": "string",
    "date": "ISO8601",
    "type": "string",
    "link": "string",
    "status": "string",
    "notes": "string",
    "score": "number (optional)",
    "feedback": "string (optional)",
    "result": "PENDING" | "PASSED" | "FAILED" (optional),
    "createdAt": "ISO8601"
  }
}
```

---

### 6.3 Reschedule Interview
**POST** `/interviews/{interviewId}/reschedule`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "newDate": "ISO8601",
  "reason": "string (optional)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Interview rescheduled successfully",
  "data": { ... }
}
```

---

### 6.4 Cancel Interview
**POST** `/interviews/{interviewId}/cancel`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "reason": "string (optional)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Interview cancelled successfully"
}
```

---

## 7. NOTIFICATION ENDPOINTS

### 7.1 Get My Notifications
**GET** `/notifications`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20)
isRead: boolean (optional)
type: string (optional) - APPLICATION, INTERVIEW, MESSAGE, PROFILE_UPDATE
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "type": "APPLICATION" | "INTERVIEW" | "MESSAGE" | "PROFILE_UPDATE",
      "title": "string",
      "message": "string",
      "relatedId": "string (optional)",
      "isRead": "boolean",
      "createdAt": "ISO8601"
    }
  ],
  "pagination": { ... }
}
```

---

### 7.2 Mark Notification as Read
**PATCH** `/notifications/{notificationId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Notification marked as read",
  "data": { ... }
}
```

---

### 7.3 Mark All Notifications as Read
**PATCH** `/notifications/read-all`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "All notifications marked as read"
}
```

---

## 8. MESSAGING ENDPOINTS

### 8.1 Send Message
**POST** `/messages`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "receiverId": "string",
  "content": "string",
  "attachments": ["string (optional)"]
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "data": {
    "id": "string",
    "senderId": "string",
    "receiverId": "string",
    "content": "string",
    "attachments": ["string"],
    "createdAt": "ISO8601"
  }
}
```

---

### 8.2 Get Conversation
**GET** `/messages/conversation/{userId}`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 50)
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "senderId": "string",
      "receiverId": "string",
      "content": "string",
      "attachments": ["string"],
      "createdAt": "ISO8601"
    }
  ],
  "pagination": { ... }
}
```

---

### 8.3 Get All Conversations
**GET** `/messages/conversations`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "userId": "string",
      "userName": "string",
      "userRole": "CANDIDATE" | "RECRUITER",
      "lastMessage": "string",
      "lastMessageAt": "ISO8601",
      "unreadCount": "number"
    }
  ]
}
```

---

## 9. RECRUITER ENDPOINTS

### 9.1 Create Job (Recruiter)
**POST** `/recruiter/jobs`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "title": "string",
  "description": "string",
  "location": "string",
  "salaryRange": "string",
  "jobType": "FULL_TIME" | "PART_TIME" | "CONTRACT",
  "experienceLevel": "ENTRY" | "MID" | "SENIOR",
  "requiredSkills": ["string"],
  "deadline": "ISO8601",
  "status": "DRAFT" | "PUBLISHED"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Job created successfully",
  "data": { ... }
}
```

---

### 9.2 Get Recruiter's Jobs
**GET** `/recruiter/jobs`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20)
status: string (optional)
```

**Response (200):**
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": { ... }
}
```

---

### 9.3 Update Job
**PUT** `/recruiter/jobs/{jobId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "message": "Job updated successfully",
  "data": { ... }
}
```

---

### 9.4 Get Applications for Job
**GET** `/recruiter/jobs/{jobId}/applications`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20)
status: string (optional)
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "candidateId": "string",
      "candidate": {
        "id": "string",
        "name": "string",
        "email": "string",
        "phone": "string"
      },
      "status": "string",
      "appliedAt": "ISO8601"
    }
  ],
  "pagination": { ... }
}
```

---

### 9.5 Get Candidate Details (Recruiter View)
**GET** `/recruiter/candidates/{candidateId}`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "personalInfo": { ... },
    "professionalSummary": { ... },
    "education": [ ... ],
    "experience": [ ... ],
    "skills": [ ... ],
    "cvs": [ ... ]
  }
}
```

---

### 9.6 Update Application Status (Recruiter)
**PATCH** `/recruiter/applications/{applicationId}/status`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "status": "SUBMITTED" | "SHORTLISTED" | "INTERVIEW" | "REJECTED" | "HIRED" | "WITHDRAWN"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Application status updated",
  "data": { ... }
}
```

---

### 9.7 Schedule Interview (Recruiter)
**POST** `/recruiter/interviews`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "applicationId": "string",
  "date": "ISO8601",
  "type": "PHONE" | "VIDEO" | "IN_PERSON",
  "link": "string (optional)",
  "notes": "string (optional)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Interview scheduled successfully",
  "data": { ... }
}
```

---

### 9.8 Record Interview Result (Recruiter)
**POST** `/recruiter/interviews/{interviewId}/result`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "score": "number (0-100)",
  "feedback": "string",
  "result": "PASSED" | "FAILED"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Interview result recorded",
  "data": { ... }
}
```

---

### 9.9 Get Candidate List (Recruiter)
**GET** `/recruiter/candidates`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20)
search: string (optional)
status: string (optional)
skill: string (optional)
experience: string (optional)
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "name": "string",
      "email": "string",
      "phone": "string",
      "location": "string",
      "title": "string",
      "skills": ["string"],
      "applications": "number"
    }
  ],
  "pagination": { ... }
}
```

---

## 10. ADMIN ENDPOINTS

### 10.1 Get All Users (Admin)
**GET** `/admin/users`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20)
role: string (optional) - CANDIDATE, RECRUITER, ADMIN
status: string (optional) - ACTIVE, INACTIVE
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "email": "string",
      "firstName": "string",
      "lastName": "string",
      "role": "string",
      "status": "ACTIVE" | "INACTIVE",
      "createdAt": "ISO8601"
    }
  ],
  "pagination": { ... }
}
```

---

### 10.2 Update User Status (Admin)
**PATCH** `/admin/users/{userId}/status`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "status": "ACTIVE" | "INACTIVE"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User status updated",
  "data": { ... }
}
```

---

### 10.3 Get System Statistics (Admin)
**GET** `/admin/statistics`

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalCandidates": "number",
    "totalRecruiters": "number",
    "totalJobs": "number",
    "totalApplications": "number",
    "activeInterviews": "number",
    "hiredCount": "number"
  }
}
```

---

## ERROR RESPONSES

### Standard Error Response
```json
{
  "success": false,
  "message": "string",
  "error": "string (optional)"
}
```

### Error Codes
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Internal Server Error

---

## PAGINATION STANDARD
```json
{
  "pagination": {
    "total": "number",
    "page": "number",
    "limit": "number",
    "totalPages": "number"
  }
}
```

---

## NOTES
- All timestamps are in ISO 8601 format (UTC)
- All authenticated endpoints require valid JWT token
- Token should be passed in Authorization header: `Bearer {token}`
- All request/response bodies use JSON format
- File uploads use multipart/form-data
- For filtering and pagination, use query parameters
- Status transitions should be validated on backend
- Notifications are sent automatically on status changes
