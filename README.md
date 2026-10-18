# TalentPulse – Đặc tả Backend, API, Entity và Luồng nghiệp vụ

> **Bản chốt cuối theo đúng 54 Use Case hiện tại của TalentPulse.**
>
> Tài liệu này là nguồn tham chiếu chính khi viết backend, thiết kế database, tạo API và thay thế toàn bộ mock/localStorage hiện tại bằng backend thật.

---

# 1. Phạm vi dự án

TalentPulse hiện có 3 vai trò:

- **Candidate**
- **Recruiter**
- **Admin**

Hệ thống hiện được chốt với **54 Use Case (UC01–UC54)**.

Các chức năng **đang nằm ngoài phạm vi**:

- Recruiter/Admin self-registration
- Email verification
- Application draft/edit/withdraw UI
- Schedule/Reschedule Interview
- Interview evaluation/score/result
- Additional Documents
- Recruiter Reports

---

# 2. Use Case cuối cùng

## Authentication

| UC | Use Case | Actor |
|---|---|---|
| UC01 | Login | Candidate / Recruiter / Admin |
| UC02 | Register Candidate | Candidate |
| UC03 | Logout | Candidate / Recruiter / Admin |
| UC04 | Request Password Reset | Candidate / Recruiter / Admin |
| UC05 | Reset Password by Token | Candidate / Recruiter / Admin |

## Candidate

| UC | Use Case |
|---|---|
| UC06 | View Candidate Dashboard |
| UC07 | View Candidate Profile |
| UC08 | Edit Candidate Profile |
| UC09 | View Candidate CV List |
| UC10 | Upload Candidate CV |
| UC11 | Set Primary CV |
| UC12 | Delete Candidate CV |
| UC13 | Browse & Search Jobs |
| UC14 | Filter Jobs |
| UC15 | View Job Details |
| UC16 | Save Job |
| UC17 | View Saved Jobs |
| UC18 | Remove Saved Job |
| UC19 | View Recommended Jobs |
| UC20 | Apply for Job |
| UC21 | View My Applications |
| UC22 | View Application Details |
| UC23 | View Application Status History |
| UC24 | View Candidate Interviews |
| UC25 | Join / Open Interview Location |
| UC26 | View Candidate Conversations |
| UC27 | Send / Reply Message |
| UC28 | View Candidate Notifications |

## Recruiter

| UC | Use Case |
|---|---|
| UC29 | View Recruiter Dashboard |
| UC30 | View Recruiter Jobs |
| UC31 | Create Job |
| UC32 | Edit Job |
| UC33 | View Recruiter Job Details |
| UC34 | Update Job Status |
| UC35 | View Recruiter Applications |
| UC36 | Search & Filter Applications |
| UC37 | View Recruiter Application Details |
| UC38 | Update Application Status |
| UC39 | View Recruitment Pipeline |
| UC40 | Search & Filter Pipeline |
| UC41 | View Candidate List |
| UC42 | View Candidate Details |
| UC43 | Review Candidate CV |
| UC44 | View Recruiter Interviews |
| UC45 | Complete Interview |
| UC46 | Cancel Interview |
| UC47 | View Recruiter Conversations |
| UC27 | Send / Reply Message |
| UC48 | View Recruiter Notifications |
| UC49 | Update Recruiter Settings |

## Admin

| UC | Use Case |
|---|---|
| UC50 | View Admin Dashboard |
| UC51 | View, Search & Filter Users |
| UC52 | Activate / Deactivate User |
| UC53 | View, Search & Filter Jobs |
| UC54 | Force Close Job |

---

# 3. Kiến trúc tổng quát

```text
React Frontend
    |
    | REST API + JWT
    v
Backend
    |
    +-- Auth
    +-- User
    +-- Candidate
    +-- Recruiter
    +-- Job
    +-- CV
    +-- Saved Job
    +-- Application
    +-- Interview
    +-- Messaging
    +-- Notification
    +-- Admin
    |
    v
Database
```

Base URL:

```text
/api/*
```

Frontend service hiện tại sẽ được giữ lại nhưng đổi implementation:

```text
authService
candidateService
jobService
applicationService
recruiterService
interviewService
messageService
adminService
```

Từ:

```text
Frontend Service → localStorage
```

sang:

```text
Frontend Service → HTTP Client → REST API
```

---

# 4. Entity cuối cùng

Backend nên có **13 entity cốt lõi**:

```text
User
CandidateProfile
RecruiterProfile
CV
Job
SavedJob
Application
ApplicationStatusHistory
Interview
Conversation
Message
Notification
PasswordResetToken
```

Không tạo entity riêng cho:

```text
Dashboard
Pipeline
Recommended Jobs
Search Result
```

vì đây là query/aggregation.

---

# 5. Quan hệ Entity

```text
User
 ├── CandidateProfile
 │    ├── CV
 │    ├── SavedJob ─────── Job
 │    └── Application ─── Job
 │          ├── ApplicationStatusHistory
 │          ├── Interview
 │          └── Conversation
 │                └── Message
 │
 ├── RecruiterProfile
 │    └── Job
 │
 ├── Notification
 │
 └── PasswordResetToken
```

Quan hệ chính:

```text
User 1 ---- 0..1 CandidateProfile
User 1 ---- 0..1 RecruiterProfile
User 1 ---- N Notification
User 1 ---- N PasswordResetToken

CandidateProfile 1 ---- N CV
CandidateProfile 1 ---- N SavedJob
Job              1 ---- N SavedJob

RecruiterProfile 1 ---- N Job

CandidateProfile 1 ---- N Application
Job              1 ---- N Application

Application 1 ---- N ApplicationStatusHistory
Application 1 ---- N Interview
Application 0..1 ---- 1 Conversation

Conversation 1 ---- N Message
```

---

# 6. Định nghĩa Entity

## 6.1 User

**Table:** `users`

| Field | Type | Required | Ghi chú |
|---|---|---:|---|
| id | UUID / Long | Yes | PK |
| email | varchar | Yes | Unique |
| passwordHash | varchar | Yes | Không trả về frontend |
| role | enum | Yes | CANDIDATE / RECRUITER / ADMIN |
| firstName | varchar | Yes | |
| lastName | varchar | Yes | |
| avatarUrl | varchar | No | |
| isActive | boolean | Yes | default true |
| createdAt | datetime | Yes | |
| updatedAt | datetime | Yes | |

### UserRole

```text
CANDIDATE
RECRUITER
ADMIN
```

Rule:

- email unique
- inactive user không được login
- chỉ Candidate được self-register
- Recruiter/Admin account phải được provision theo cách khác
- không trả `passwordHash` ra client

---

## 6.2 PasswordResetToken

**Table:** `password_reset_tokens`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| userId | FK User | Yes |
| tokenHash | varchar | Yes |
| expiresAt | datetime | Yes |
| usedAt | datetime | No |
| createdAt | datetime | Yes |

### Rule

- reset token phải random an toàn
- backend nên lưu **hash của token**, không lưu raw token nếu có thể
- token chỉ dùng một lần
- token hết hạn sau khoảng **15 phút** theo flow hiện tại
- khi reset thành công phải invalidate token
- có thể invalidate các token cũ của cùng user khi tạo token mới
- public API không được tiết lộ email có tồn tại hay không

---

## 6.3 CandidateProfile

**Table:** `candidate_profiles`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| userId | FK User | Yes |
| headline | varchar | No |
| phone | varchar | No |
| location | varchar | No |
| summary | text | No |
| skills | JSON / relation | No |
| experience | JSON / relation | No |
| education | JSON / relation | No |
| createdAt | datetime | Yes |
| updatedAt | datetime | Yes |

---

## 6.4 RecruiterProfile

**Table:** `recruiter_profiles`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| userId | FK User | Yes |
| position | varchar | No |
| phone | varchar | No |
| companyName | varchar | No |
| companyDescription | text | No |
| companyLocation | varchar | No |
| companyLogoUrl | varchar | No |
| createdAt | datetime | Yes |
| updatedAt | datetime | Yes |

---

## 6.5 CV

**Table:** `cvs`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| candidateId | FK CandidateProfile | Yes |
| fileName | varchar | Yes |
| fileUrl | varchar | Yes |
| fileSize | bigint | No |
| mimeType | varchar | No |
| isPrimary | boolean | Yes |
| uploadedAt | datetime | Yes |

Rule:

- một Candidate có nhiều CV
- tối đa 1 primary CV
- Candidate chỉ thao tác CV của mình

---

## 6.6 Job

**Table:** `jobs`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| recruiterId | FK RecruiterProfile | Yes |
| title | varchar | Yes |
| companyName | varchar | No |
| description | text | Yes |
| requirements | text / JSON | No |
| responsibilities | text / JSON | No |
| location | varchar | No |
| employmentType | enum | No |
| workType | enum | No |
| experienceLevel | enum | No |
| salaryMin | decimal | No |
| salaryMax | decimal | No |
| currency | varchar | No |
| status | enum | Yes |
| createdAt | datetime | Yes |
| updatedAt | datetime | Yes |
| publishedAt | datetime | No |
| closedAt | datetime | No |

### JobStatus

```text
DRAFT
PUBLISHED
CLOSED
```

### EmploymentType

```text
FULL_TIME
PART_TIME
CONTRACT
INTERNSHIP
FREELANCE
```

### WorkplaceType

```text
ONSITE
HYBRID
REMOTE
```

### ExperienceLevel

```text
ENTRY_LEVEL
MID_LEVEL
SENIOR
LEAD
```

---

## 6.7 SavedJob

**Table:** `saved_jobs`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| candidateId | FK CandidateProfile | Yes |
| jobId | FK Job | Yes |
| savedAt | datetime | Yes |

Constraint:

```text
UNIQUE(candidateId, jobId)
```

---

## 6.8 Application

**Table:** `applications`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| candidateId | FK CandidateProfile | Yes |
| jobId | FK Job | Yes |
| cvId | FK CV | No |
| submittedCvName | varchar | No |
| submittedCvUrl | varchar | No |
| coverLetter | text | No |
| status | enum | Yes |
| appliedAt | datetime | Yes |
| updatedAt | datetime | Yes |

### ApplicationStatus

```text
SUBMITTED
UNDER_REVIEW
SHORTLISTED
INTERVIEW
OFFER
HIRED
REJECTED
WITHDRAWN
```

Constraint đề xuất:

```text
UNIQUE(candidateId, jobId)
```

Lưu snapshot CV:

```text
cvId
submittedCvName
submittedCvUrl
```

để Application cũ không thay đổi nếu Candidate sau này đổi CV.

---

## 6.9 ApplicationHistory

**Table:** `application_history`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| applicationId | FK Application | Yes |
| fromStatus | enum | No |
| toStatus | enum | Yes |
| changedByUserId | FK User | Yes |
| note | text | No |
| changedAt | datetime | Yes |

Transition chính:

```text
SUBMITTED -> UNDER_REVIEW / REJECTED
UNDER_REVIEW -> SHORTLISTED / REJECTED
SHORTLISTED -> INTERVIEW / REJECTED
INTERVIEW -> OFFER / REJECTED
OFFER -> HIRED / REJECTED
```

Backend là nơi validate cuối cùng.

---

## 6.10 Interview

**Table:** `interviews`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| applicationId | FK Application | Yes |
| candidateId | FK CandidateProfile | Yes |
| recruiterId | FK RecruiterProfile | Yes |
| jobId | FK Job | Yes |
| scheduledAt | datetime | Yes |
| type | enum | No |
| location | varchar | No |
| meetingLink | varchar | No |
| status | enum | Yes |
| cancellationReason | text | No |
| createdAt | datetime | Yes |
| updatedAt | datetime | Yes |

### InterviewStatus

```text
SCHEDULED
COMPLETED
CANCELLED
```

### InterviewType

```text
ONLINE
ONSITE
PHONE
```

Final UC hiện chỉ yêu cầu:

```text
View
Join/Open Location
Complete
Cancel
```

---

## 6.11 Conversation

**Table:** `conversations`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| candidateId | FK CandidateProfile | Yes |
| recruiterId | FK RecruiterProfile | Yes |
| applicationId | FK Application | No |
| jobId | FK Job | No |
| createdAt | datetime | Yes |
| updatedAt | datetime | Yes |
| lastMessageAt | datetime | No |

---

## 6.12 Message

**Table:** `messages`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| conversationId | FK Conversation | Yes |
| senderUserId | FK User | Yes |
| content | text | Yes |
| sentAt | datetime | Yes |
| readAt | datetime | No |

---

## 6.13 Notification

**Table:** `notifications`

| Field | Type | Required |
|---|---|---:|
| id | UUID / Long | Yes |
| userId | FK User | Yes |
| type | enum / varchar | Yes |
| title | varchar | Yes |
| message | text | Yes |
| referenceType | varchar | No |
| referenceId | UUID / Long | No |
| isRead | boolean | Yes |
| createdAt | datetime | Yes |

Notification type gợi ý:

```text
APPLICATION_STATUS_CHANGED
INTERVIEW_UPDATED
NEW_MESSAGE
JOB_CLOSED
SYSTEM
```

---

# 7. Quy ước Response

## Success

```json
{
  "success": true,
  "data": {},
  "message": "Success"
}
```

## Paginated

```json
{
  "success": true,
  "data": {
    "items": [],
    "page": 1,
    "pageSize": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

## Error

```json
{
  "success": false,
  "message": "Application not found",
  "code": "APPLICATION_NOT_FOUND",
  "errors": null
}
```

---

# 8. Authentication API

## UC01 – Login

```http
POST /api/v1/auth/login
```

Request:

```json
{
  "email": "candidate@example.com",
  "password": "password"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "user": {
      "id": "1",
      "email": "candidate@example.com",
      "role": "CANDIDATE",
      "firstName": "John",
      "lastName": "Doe"
    }
  }
}
```

---

## UC02 – Register Candidate

```http
POST /api/v1/auth/register
```

Request:

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "0900000000",
  "targetTitle": "Frontend Developer",
  "password": "Password123!"
}
```

Rule:

- chỉ tạo `CANDIDATE`
- email unique
- backend không cho client truyền `role=ADMIN` hoặc `role=RECRUITER`
- theo UI hiện tại có thể trả token ngay để auto-login

Response có thể giống Login.

---

## UC03 – Logout

```http
POST /api/v1/auth/logout
```

---

## Current User

```http
GET /api/v1/auth/me
```

---

## Refresh Token

```http
POST /api/v1/auth/refresh
```

---

## UC04 – Request Password Reset

```http
POST /api/v1/auth/forgot-password
```

Request:

```json
{
  "email": "user@example.com"
}
```

Response public luôn nên trung tính:

```json
{
  "success": true,
  "message": "Nếu tài khoản tồn tại, liên kết đặt lại mật khẩu đã được gửi."
}
```

Backend flow:

```text
find user by email
→ generate secure random token
→ store tokenHash + userId + expiresAt
→ send email:
   https://frontend-domain/reset-password?token=<raw-token>
```

Không trả raw token cho frontend production.

---

## UC05 – Reset Password by Token

```http
POST /api/v1/auth/reset-password
```

Request:

```json
{
  "token": "raw-token-from-email-link",
  "newPassword": "NewPassword123!"
}
```

Backend:

```text
hash incoming token
→ find PasswordResetToken
→ verify unused
→ verify not expired
→ update User.passwordHash
→ set usedAt
→ optionally revoke other reset tokens
```

Sau đó frontend redirect `/login`.

---

# 9. Candidate API

## UC06 – Dashboard

```http
GET /api/v1/candidate/dashboard
```

---

## UC07 / UC08 – Profile

```http
GET /api/v1/candidate/profile
PUT /api/v1/candidate/profile
```

---

## UC09–UC12 – CV

```http
GET    /api/v1/candidate/cvs
POST   /api/v1/candidate/cvs
PATCH  /api/v1/candidate/cvs/{cvId}/primary
DELETE /api/v1/candidate/cvs/{cvId}
```

---

## UC13 / UC14 – Browse, Search, Filter Jobs

```http
GET /api/v1/jobs
```

Query:

```text
search
location
employmentType
workplaceType
experienceLevel
page
pageSize
sort
```

Candidate chỉ nhận `PUBLISHED`.

---

## UC15 – Job Detail

```http
GET /api/v1/jobs/{jobId}
```

---

## UC16–UC18 – Saved Jobs

```http
POST   /api/v1/candidate/saved-jobs/{jobId}
GET    /api/v1/candidate/saved-jobs
DELETE /api/v1/candidate/saved-jobs/{jobId}
```

---

## UC19 – Recommended Jobs

```http
GET /api/v1/candidate/recommended-jobs
```

Ban đầu có thể dùng rule-based matching, chưa cần AI.

---

## UC20 – Apply Job

```http
POST /api/v1/jobs/{jobId}/applications
```

Request:

```json
{
  "cvId": "cv-1",
  "coverLetter": "..."
}
```

Transaction:

```text
validate Candidate
validate Job PUBLISHED
validate no duplicate
validate CV ownership
create Application(SUBMITTED)
create status history
save CV snapshot
```

---

## UC21 – My Applications

```http
GET /api/v1/candidate/applications
```

---

## UC22 / UC23 – Application Detail + History

```http
GET /api/v1/candidate/applications/{applicationId}
```

Khuyến nghị response trả luôn `statusHistory`.

---

## UC24 – Candidate Interviews

```http
GET /api/v1/candidate/interviews
```

---

## UC25 – Join / Open Location

Không cần mutation API.

Interview response trả:

```text
type
meetingLink
location
```

---

## UC26 – Candidate Conversations

```http
GET /api/v1/conversations
```

---

## UC27 – Send / Reply Message

```http
GET   /api/v1/conversations/{conversationId}/messages
POST  /api/v1/conversations/{conversationId}/messages
PATCH /api/v1/conversations/{conversationId}/read
```

---

## UC28 – Candidate Notifications

```http
GET   /api/v1/notifications
PATCH /api/v1/notifications/{notificationId}/read
PATCH /api/v1/notifications/read-all
```

---

# 10. Recruiter API

## UC29 – Recruiter Dashboard

```http
GET /api/v1/recruiter/dashboard
```

---

## UC30–UC34 – Recruiter Jobs

```http
GET    /api/v1/recruiter/jobs
POST   /api/v1/recruiter/jobs
GET    /api/v1/recruiter/jobs/{jobId}
PUT    /api/v1/recruiter/jobs/{jobId}
PATCH  /api/v1/recruiter/jobs/{jobId}/status
```

---

## UC35 / UC36 – Applications List/Search/Filter

```http
GET /api/v1/recruiter/applications
```

Query:

```text
search
jobId
status
page
pageSize
```

---

## UC37 – Recruiter Application Detail

```http
GET /api/v1/recruiter/applications/{applicationId}
```

---

## UC38 – Update Application Status

```http
PATCH /api/v1/recruiter/applications/{applicationId}/status
```

Request:

```json
{
  "status": "SHORTLISTED",
  "note": "Strong profile"
}
```

Transaction:

```text
verify recruiter owns job
validate transition
update application
insert status history
create candidate notification
```

---

## UC39 / UC40 – Pipeline

```http
GET /api/v1/recruiter/pipeline
```

Query:

```text
search
jobId
```

Pipeline không phải table riêng.

---

## UC41 – Candidate List

```http
GET /api/v1/recruiter/candidates
```

---

## UC42 – Candidate Detail

```http
GET /api/v1/recruiter/candidates/{candidateId}
```

---

## UC43 – Review Candidate CV

Không bắt buộc endpoint riêng.

CV link có thể nằm trong:

```text
Candidate Detail
Application Detail
```

---

## UC44 – Recruiter Interviews

```http
GET /api/v1/recruiter/interviews
```

---

## UC45 / UC46 – Complete / Cancel Interview

```http
PATCH /api/v1/recruiter/interviews/{interviewId}/status
```

Complete:

```json
{
  "status": "COMPLETED"
}
```

Cancel:

```json
{
  "status": "CANCELLED",
  "reason": "Cancelled by recruiter"
}
```

---

## UC47 – Recruiter Conversations

```http
GET /api/v1/conversations
```

---

## UC48 – Recruiter Notifications

```http
GET /api/v1/notifications
```

---

## UC49 – Recruiter Settings

```http
GET /api/v1/recruiter/profile
PUT /api/v1/recruiter/profile
```

---

# 11. Admin API

## UC50 – Admin Dashboard

```http
GET /api/v1/admin/dashboard
```

---

## UC51 – View/Search/Filter Users

```http
GET /api/v1/admin/users
```

Query:

```text
search
role
isActive
page
pageSize
```

---

## UC52 – Activate / Deactivate User

```http
PATCH /api/v1/admin/users/{userId}/status
```

Request:

```json
{
  "isActive": false
}
```

Rule:

- Admin không deactivate chính mình
- nên bảo vệ last active admin

---

## UC53 – View/Search/Filter Jobs

```http
GET /api/v1/admin/jobs
```

---

## UC54 – Force Close Job

```http
PATCH /api/v1/admin/jobs/{jobId}/close
```

Backend:

```text
status = CLOSED
closedAt = now
```

Không xóa historical Application/Interview/Message.

---

# 12. Mapping UC → API

| UC | Endpoint chính |
|---|---|
| UC01 | POST `/auth/login` |
| UC02 | POST `/auth/register` |
| UC03 | POST `/auth/logout` |
| UC04 | POST `/auth/forgot-password` |
| UC05 | POST `/auth/reset-password` |
| UC06 | GET `/candidate/dashboard` |
| UC07 | GET `/candidate/profile` |
| UC08 | PUT `/candidate/profile` |
| UC09 | GET `/candidate/cvs` |
| UC10 | POST `/candidate/cvs` |
| UC11 | PATCH `/candidate/cvs/{id}/primary` |
| UC12 | DELETE `/candidate/cvs/{id}` |
| UC13 | GET `/jobs` |
| UC14 | GET `/jobs?...filters` |
| UC15 | GET `/jobs/{id}` |
| UC16 | POST `/candidate/saved-jobs/{jobId}` |
| UC17 | GET `/candidate/saved-jobs` |
| UC18 | DELETE `/candidate/saved-jobs/{jobId}` |
| UC19 | GET `/candidate/recommended-jobs` |
| UC20 | POST `/jobs/{jobId}/applications` |
| UC21 | GET `/candidate/applications` |
| UC22 | GET `/candidate/applications/{id}` |
| UC23 | Application detail trả history |
| UC24 | GET `/candidate/interviews` |
| UC25 | Không cần mutation API |
| UC26 | GET `/conversations` |
| UC27 | POST `/conversations/{id}/messages` |
| UC28 | GET `/notifications` |
| UC29 | GET `/recruiter/dashboard` |
| UC30 | GET `/recruiter/jobs` |
| UC31 | POST `/recruiter/jobs` |
| UC32 | PUT `/recruiter/jobs/{id}` |
| UC33 | GET `/recruiter/jobs/{id}` |
| UC34 | PATCH `/recruiter/jobs/{id}/status` |
| UC35 | GET `/recruiter/applications` |
| UC36 | GET `/recruiter/applications?...filters` |
| UC37 | GET `/recruiter/applications/{id}` |
| UC38 | PATCH `/recruiter/applications/{id}/status` |
| UC39 | GET `/recruiter/pipeline` |
| UC40 | GET `/recruiter/pipeline?...filters` |
| UC41 | GET `/recruiter/candidates` |
| UC42 | GET `/recruiter/candidates/{id}` |
| UC43 | Candidate/Application detail trả CV URL |
| UC44 | GET `/recruiter/interviews` |
| UC45 | PATCH `/recruiter/interviews/{id}/status` |
| UC46 | PATCH `/recruiter/interviews/{id}/status` |
| UC47 | GET `/conversations` |
| UC48 | GET `/notifications` |
| UC49 | GET/PUT `/recruiter/profile` |
| UC50 | GET `/admin/dashboard` |
| UC51 | GET `/admin/users` |
| UC52 | PATCH `/admin/users/{id}/status` |
| UC53 | GET `/admin/jobs` |
| UC54 | PATCH `/admin/jobs/{id}/close` |

---

# 13. Luồng Authentication hoàn chỉnh

## 13.1 Register

```text
/register
  ↓
Candidate nhập thông tin
  ↓
POST /auth/register
  ↓
Tạo User(role=CANDIDATE)
  ↓
Tạo CandidateProfile
  ↓
Trả session/token
  ↓
/candidate/dashboard
```

---

## 13.2 Login

```text
/login
  ↓
POST /auth/login
  ↓
check email/password
  ↓
check isActive
  ↓
role redirect
```

```text
CANDIDATE -> /candidate/dashboard
RECRUITER -> /recruiter/dashboard
ADMIN     -> /admin/dashboard
```

---

## 13.3 Forgot Password

```text
/login
  ↓
Forgot password?
  ↓
/forgot-password
  ↓
nhập email
  ↓
POST /auth/forgot-password
  ↓
generate secure token
  ↓
save tokenHash + expiresAt
  ↓
send email reset link
```

Email:

```text
https://frontend-domain/reset-password?token=<raw-token>
```

---

## 13.4 Reset Password

```text
User click email link
  ↓
/reset-password?token=...
  ↓
nhập new password + confirm
  ↓
POST /auth/reset-password
  ↓
verify token
  ↓
verify not expired
  ↓
verify not used
  ↓
update passwordHash
  ↓
invalidate token
  ↓
/login
```

---

# 14. Luồng Candidate Apply Job

```text
Candidate Login
  ↓
Dashboard
  ↓
Find Jobs
  ↓
Job Detail
  ↓
Apply
  ↓
Primary CV
  ↓
Submit
  ↓
Application = SUBMITTED
  ↓
My Applications
  ↓
Application Detail + Status History
```

---

# 15. Luồng Candidate → Recruiter

```text
Candidate Apply
  ↓
Application được tạo
  ↓
Recruiter Applications / Pipeline thấy record
  ↓
Recruiter mở Application Detail
  ↓
Recruiter mở Candidate Detail / CV
  ↓
Recruiter Update Status
  ↓
ApplicationStatusHistory được thêm
  ↓
Notification Candidate
  ↓
Candidate thấy status mới
```

---

# 16. Luồng Interview

```text
Candidate / Recruiter đọc cùng Interview
  ↓
Candidate Join/Open Location
  ↓
Recruiter Complete hoặc Cancel
  ↓
Backend update cùng Interview record
  ↓
Candidate thấy status mới
```

---

# 17. Luồng Messaging

```text
Candidate / Recruiter mở cùng Conversation
  ↓
A gửi Message
  ↓
Backend persist Message
  ↓
B tải lại Conversation
  ↓
thấy Message
  ↓
B reply
  ↓
A thấy reply
```

---

# 18. Luồng Admin Force Close

```text
Admin Jobs
  ↓
Force Close
  ↓
Job.status = CLOSED
  ↓
Candidate active Job query không trả Job đó
  ↓
Recruiter vẫn thấy Job CLOSED
  ↓
Application history cũ vẫn còn
```

---

# 19. RBAC

## Candidate

Được:

```text
register
login
own profile
own CV
published jobs
saved jobs
own applications
own interviews
own conversations
own notifications
```

## Recruiter

Được:

```text
own profile/settings
own jobs
applications of own jobs
candidates related to own jobs
pipeline
interviews of own applications
allowed conversations
own notifications
```

## Admin

Được:

```text
system dashboard
all user moderation
all job moderation
force close
```

---

# 20. Database Constraints

```sql
UNIQUE users(email);

UNIQUE saved_jobs(candidate_id, job_id);

UNIQUE applications(candidate_id, job_id);

INDEX password_reset_tokens(user_id);
INDEX password_reset_tokens(expires_at);

INDEX jobs(status);
INDEX jobs(recruiter_id);

INDEX applications(job_id);
INDEX applications(candidate_id);
INDEX applications(status);

INDEX application_status_history(application_id);

INDEX interviews(candidate_id);
INDEX interviews(recruiter_id);
INDEX interviews(application_id);
INDEX interviews(status);

INDEX conversations(candidate_id);
INDEX conversations(recruiter_id);
INDEX conversations(application_id);

INDEX messages(conversation_id, sent_at);

INDEX notifications(user_id, is_read, created_at);
```

---

# 21. Thứ tự nên viết Backend

## Phase 1 – Authentication

```text
1. User
2. Candidate registration
3. Login / JWT
4. Refresh / Logout
5. PasswordResetToken
6. Forgot Password email
7. Reset Password
8. RBAC
```

## Phase 2 – Profile & Job

```text
9. CandidateProfile
10. RecruiterProfile
11. CV
12. Job
13. SavedJob
```

## Phase 3 – Recruitment

```text
14. Application
15. ApplicationStatusHistory
16. Recruiter Application views
17. Pipeline aggregation
```

## Phase 4 – Cross-role

```text
18. Interview
19. Conversation
20. Message
21. Notification
```

## Phase 5 – Admin / Aggregates

```text
22. Candidate Dashboard
23. Recruiter Dashboard
24. Admin Users
25. Admin Jobs
26. Admin Dashboard
27. Recommended Jobs
```

---

# 22. Danh sách Endpoint chốt cuối

## Auth

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/logout
POST /api/v1/auth/refresh
GET  /api/v1/auth/me
POST /api/v1/auth/forgot-password
POST /api/v1/auth/reset-password
```

## Candidate

```text
GET    /api/v1/candidate/dashboard
GET    /api/v1/candidate/profile
PUT    /api/v1/candidate/profile

GET    /api/v1/candidate/cvs
POST   /api/v1/candidate/cvs
PATCH  /api/v1/candidate/cvs/{cvId}/primary
DELETE /api/v1/candidate/cvs/{cvId}

GET    /api/v1/jobs
GET    /api/v1/jobs/{jobId}
GET    /api/v1/candidate/recommended-jobs

POST   /api/v1/candidate/saved-jobs/{jobId}
GET    /api/v1/candidate/saved-jobs
DELETE /api/v1/candidate/saved-jobs/{jobId}

POST   /api/v1/jobs/{jobId}/applications
GET    /api/v1/candidate/applications
GET    /api/v1/candidate/applications/{applicationId}

GET    /api/v1/candidate/interviews
```

## Recruiter

```text
GET    /api/v1/recruiter/dashboard
GET    /api/v1/recruiter/profile
PUT    /api/v1/recruiter/profile

GET    /api/v1/recruiter/jobs
POST   /api/v1/recruiter/jobs
GET    /api/v1/recruiter/jobs/{jobId}
PUT    /api/v1/recruiter/jobs/{jobId}
PATCH  /api/v1/recruiter/jobs/{jobId}/status

GET    /api/v1/recruiter/applications
GET    /api/v1/recruiter/applications/{applicationId}
PATCH  /api/v1/recruiter/applications/{applicationId}/status

GET    /api/v1/recruiter/pipeline

GET    /api/v1/recruiter/candidates
GET    /api/v1/recruiter/candidates/{candidateId}

GET    /api/v1/recruiter/interviews
PATCH  /api/v1/recruiter/interviews/{interviewId}/status
```

## Messaging

```text
GET    /api/v1/conversations
GET    /api/v1/conversations/{conversationId}
GET    /api/v1/conversations/{conversationId}/messages
POST   /api/v1/conversations/{conversationId}/messages
PATCH  /api/v1/conversations/{conversationId}/read
```

## Notifications

```text
GET    /api/v1/notifications
PATCH  /api/v1/notifications/{notificationId}/read
PATCH  /api/v1/notifications/read-all
```

## Admin

```text
GET    /api/v1/admin/dashboard

GET    /api/v1/admin/users
PATCH  /api/v1/admin/users/{userId}/status

GET    /api/v1/admin/jobs
PATCH  /api/v1/admin/jobs/{jobId}/close
```

---

# 23. Definition of Done

Backend được coi là khớp hoàn toàn với frontend khi:

- [ ] UC01–UC54 đều được hỗ trợ.
- [ ] Candidate có thể self-register.
- [ ] Register xong auto-login đúng Candidate.
- [ ] Login redirect đúng role.
- [ ] Inactive account bị chặn login.
- [ ] Forgot Password gửi reset link qua email.
- [ ] Reset link có token hết hạn.
- [ ] Token chỉ dùng một lần.
- [ ] Reset password xong password cũ không dùng được.
- [ ] Candidate profile/CV persist.
- [ ] Primary CV được dùng khi Apply.
- [ ] Saved Jobs persist.
- [ ] Candidate Apply → Recruiter thấy Application.
- [ ] Recruiter Update Status → Candidate thấy status/history.
- [ ] Interviews dùng chung dữ liệu Candidate ↔ Recruiter.
- [ ] Messages đồng bộ hai chiều.
- [ ] Notifications đúng user.
- [ ] Recruiter chỉ thao tác dữ liệu thuộc scope của mình.
- [ ] Admin activate/deactivate hoạt động.
- [ ] Admin Force Close làm Job thành CLOSED.
- [ ] Candidate không còn thấy CLOSED Job như active.
- [ ] Historical Applications không bị xóa khi Job CLOSED.
- [ ] Refresh/re-login không mất dữ liệu.
- [ ] Backend enforce authorization.
- [ ] Không còn localStorage là source of truth sau khi migrate backend.

---

# 24. Phạm vi cuối cùng đã chốt

Nguồn tham chiếu chính của backend từ giờ trở đi:

```text
TalentPulse_Final_UC_Catalogue_v2.xlsx
README_TalentPulse_Final_Backend.md
```

Tổng số Use Case:

```text
54
```

Tổng số Entity cốt lõi:

```text
13
```

Trong đó entity mới được bổ sung sau khi hoàn thiện auth flow:

```text
PasswordResetToken
```

Đây là bản chốt để triển khai backend và đưa lên GitHub.
