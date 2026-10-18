# Recruitment & Candidate Management System - Business Logic

## 🎯 Project Overview

**Mục đích:** Xây dựng nền tảng quản lý tuyển dụng kết nối **Ứng viên** (Candidates) với **Nhà tuyển dụng** (Recruiters) và **Quản trị viên** (Admins).

---

## 👥 3 Loại Người Dùng

### 1. CANDIDATE (Ứng viên)
**Ai:** Những người tìm việc
**Quyền hạn:**
- Xem danh sách công việc đang tuyển
- Ứng tuyển vào công việc
- Quản lý hồ sơ cá nhân (CV, kinh nghiệm, kỹ năng, bằng cấp)
- Theo dõi trạng thái ứng tuyển
- Xem và sắp xếp phỏng vấn
- Nhắn tin với nhà tuyển dụng
- Nhận thông báo về tuyển dụng

### 2. RECRUITER (Nhà tuyển dụng)
**Ai:** Những người quản lý tuyển dụng tại công ty
**Quyền hạn:**
- Tạo & quản lý danh sách công việc
- Xem danh sách ứng viên ứng tuyển
- Shortlist ứng viên (chọn ứng viên tiếp tục)
- Reject ứng viên (loại ứng viên)
- Lên lịch phỏng vấn với ứng viên
- Xem thông tin hồ sơ ứng viên
- Nhắn tin với ứng viên
- Xem dashboard thống kê

### 3. ADMIN (Quản trị viên)
**Ai:** Những người quản lý toàn bộ hệ thống
**Quyền hạn:**
- Quản lý tất cả users (kích hoạt/vô hiệu hóa)
- Xem thống kê hệ thống
- Xem báo cáo công việc
- Quản lý toàn bộ tuyến dụng

---

## 🔄 Workflow Chính (Từ Ứng viên)

### Step 1: Đăng Ký & Đăng Nhập
```
Ứng viên
├─ Đăng ký tài khoản (email, password)
├─ Verify email
└─ Đăng nhập
```
**APIs:** POST /auth/register, /auth/login, /auth/verify-email

---

### Step 2: Hoàn Thiện Hồ Sơ
```
Ứng viên
├─ Cập nhật thông tin cá nhân
│  ├─ Tên, email, số điện thoại
│  ├─ Vị trí địa lý
│  └─ Ngày sinh
├─ Thêm kinh nghiệm làm việc
│  ├─ Công ty, chức vị
│  ├─ Mô tả công việc
│  └─ Thời gian làm
├─ Thêm học vấn
│  ├─ Trường học
│  ├─ Chuyên ngành
│  └─ Năm tốt nghiệp
├─ Thêm kỹ năng
│  ├─ Tên kỹ năng
│  └─ Mức độ (Beginner/Intermediate/Advanced/Expert)
├─ Thêm chứng chỉ
│  ├─ Tên chứng chỉ
│  ├─ Nhà cấp
│  └─ Ngày cấp/hết hạn
└─ Upload CV
   ├─ Hỗ trợ PDF, DOC, DOCX
   ├─ Max 5MB
   └─ Có thể set làm CV chính
```
**Chỉ số:** Hệ thống tính % hoàn thành hồ sơ (càng cao càng tốt khi tuyến dụng)
**APIs:** POST/PUT/DELETE /candidates/profile/*, /cvs

---

### Step 3: Tìm & Ứng Tuyển Công Việc
```
Ứng viên
├─ Xem danh sách công việc
│  ├─ Tìm kiếm theo công việc/công ty
│  ├─ Lọc theo vị trí, mức lương, loại công việc
│  └─ Xem job match score (% phù hợp dựa kỹ năng)
├─ Save công việc (bookmark)
│  └─ Xem lại sau này
└─ Ứng tuyển công việc
   ├─ Chọn CV để gửi
   ├─ Viết cover letter (thư xin việc)
   └─ Submit application
```
**Trạng thái Application:** DRAFT → SUBMITTED → SHORTLISTED → INTERVIEW → HIRED/REJECTED
**APIs:** GET /jobs, POST /jobs/{id}/save, /applications

---

### Step 4: Theo Dõi & Phỏng Vấn
```
Ứng viên
├─ Xem trạng thái ứng tuyển
│  └─ Nhà tuyển dụng review application
├─ Nhận thông báo
│  ├─ Application được chấp nhận (shortlisted)
│  ├─ Lịch phỏng vấn được tạo
│  └─ Kết quả phỏng vấn
├─ Xem lịch phỏng vấn
│  ├─ Loại (Phone, Video, In-person)
│  ├─ Thời gian
│  ├─ Link video call (nếu online)
│  └─ Địa điểm (nếu offline)
└─ Rút đơn ứng tuyển
   └─ Nếu không muốn tiếp tục
```
**APIs:** GET /interviews, /applications, /notifications

---

### Step 5: Nhắn Tin
```
Ứng viên
├─ Tạo cuộc trò chuyện với nhà tuyển dụng
└─ Gửi/nhận tin nhắn
   └─ Thảo luận về công việc, lịch phỏng vấn...
```
**APIs:** POST /messages, GET /messages/conversations

---

## 💼 Workflow Nhà Tuyển Dụng

### Step 1: Tạo Công Việc
```
Nhà tuyển dụng
├─ Đặt title (e.g., Senior React Developer)
├─ Viết job description
├─ Chọn loại (Full-time/Part-time/Contract)
├─ Đặt mức lương (e.g., 120k-150k)
├─ Chọn level (Entry/Mid/Senior)
├─ Liệt kê required skills
├─ Chọn vị trí (Hà Nội, TP.HCM...)
├─ Đặt deadline ứng tuyển
└─ Publish job
   └─ Công việc hiển thị trên trang ứng viên
```
**APIs:** POST /recruiter/jobs

---

### Step 2: Xem & Quản Lý Ứng Tuyển
```
Nhà tuyển dụng
├─ Xem danh sách ứng viên ứng tuyển
│  ├─ Status (Submitted, Shortlisted, Rejected...)
│  └─ Sort/filter
├─ Xem chi tiết hồ sơ ứng viên
│  ├─ Thông tin cá nhân
│  ├─ Kinh nghiệm, kỹ năng, bằng cấp
│  ├─ Download CV
│  └─ Match score với job
├─ Shortlist ứng viên
│  └─ Đánh dấu ứng viên tiếp tục
└─ Reject ứng viên
   └─ Loại ứng viên
```
**APIs:** GET /recruiter/jobs/{id}/applications, /recruiter/candidates/{id}

---

### Step 3: Lên Lịch Phỏng Vấn
```
Nhà tuyển dụng
├─ Chọn ứng viên & công việc
├─ Đặt loại phỏng vấn (Phone/Video/In-person)
├─ Chọn thời gian
├─ Thêm link video call (nếu online)
├─ Viết mô tả (round 1, technical test...)
└─ Send invitation
   └─ Ứng viên nhận notification
```
**Trạng thái Interview:** SCHEDULED → COMPLETED/CANCELLED/RESCHEDULED
**APIs:** POST /interviews

---

### Step 4: Dashboard & Thống Kê
```
Nhà tuyển dụng
├─ Tổng số ứng viên
├─ Tổng số ứng tuyển
├─ Số phỏng vấn sắp tới
├─ Conversion rate (% ứng viên → hiring)
└─ Performance metrics
```
**APIs:** GET /recruiter/dashboard

---

## 🔐 Bảo Mật & Quyền Hạn

### Authentication (Xác thực)
```
Mỗi request cần:
├─ JWT Token trong header Authorization
└─ Token chứa user ID & role
```

### Authorization (Phân quyền)
```
Ứng viên
├─ Chỉ xem own profile, applications, interviews
├─ Không thể xem hồ sơ ứng viên khác
└─ Không thể tạo công việc

Nhà tuyển dụng
├─ Chỉ quản lý own jobs & applications
├─ Có thể xem hồ sơ ứng viên
├─ Không thể xem applications cho jobs của nhà tuyển dụng khác
└─ Không thể xem admin panel

Admin
└─ Toàn quyền hệ thống
```

---

## 📊 Dữ Liệu & Mô Hình

### User
```
- Email (unique)
- Password (hashed)
- Role (CANDIDATE/RECRUITER/ADMIN)
- Status (ACTIVE/INACTIVE)
- Created date
```

### Candidate Profile
```
- Personal info (name, phone, location, DOB)
- Professional summary (job title, bio)
- Education (school, degree, field, dates)
- Experience (company, position, description, dates)
- Skills (name, level)
- Certifications (name, issuer, dates)
- Profile completion % (0-100%)
```

### Job
```
- Title, description
- Company, location
- Salary range
- Job type (Full-time/Part-time/Contract)
- Experience level (Entry/Mid/Senior)
- Required skills
- Deadline
- Status (PUBLISHED/DRAFT/CLOSED)
- Created by recruiter
```

### Application
```
- Candidate ID, Job ID
- Cover letter
- CV ID
- Status (DRAFT/SUBMITTED/SHORTLISTED/INTERVIEW/HIRED/REJECTED/WITHDRAWN)
- Applied date
```

### Interview
```
- Candidate ID, Job ID, Recruiter ID
- Type (PHONE/VIDEO/IN_PERSON)
- Date & time
- Duration (minutes)
- Link (for video)
- Location (for in-person)
- Status (SCHEDULED/COMPLETED/CANCELLED/RESCHEDULED)
```

### Notification
```
- User ID (recipient)
- Title & message
- Type (Application status, Interview, etc)
- Read status
- Created date
```

### Message & Conversation
```
Conversation:
- Participants (candidate, recruiter)
- Created date

Message:
- Sender ID, Recipient ID
- Content
- Created date
```

---

## 🎯 Quy Trình Tuyển Dụng (Tổng Quan)

```
1. RECRUITER tạo Job posting
   ↓
2. CANDIDATE tìm & ứng tuyển
   ↓
3. RECRUITER xem applications
   ↓
4. RECRUITER shortlist hoặc reject
   ↓
5. (Nếu shortlist) RECRUITER lên lịch phỏng vấn
   ↓
6. CANDIDATE tham gia phỏng vấn
   ↓
7. RECRUITER update kết quả
   ↓
8. CANDIDATE nhận thông báo (HIRED hoặc REJECTED)
   ↓
9. ADMIN có thể xem toàn bộ thống kê
```

---

## 📱 Frontend vs Backend

### Backend (Đã làm)
- 62 API endpoints
- Xác thực & phân quyền
- Validate dữ liệu
- Xử lý file (CV upload)
- Quản lý database

### Frontend (Cần làm)
- Login page
- Candidate dashboard
- Job search & filter
- Application management
- Profile builder
- Interview calendar
- Messaging UI
- Recruiter dashboard
- Admin panel

---

## ✅ Kiểm Tra: Có Đi Đúng Hướng?

**Tôi đã implement:**

1. ✅ Authentication
2. ✅ Candidate profile management
3. ✅ Job postings & search
4. ✅ Application workflow
5. ✅ CV management
6. ✅ Interview scheduling
7. ✅ Recruiter features
8. ✅ Notifications
9. ✅ Messaging
10. ✅ Admin panel

**Bạn có thể verify:**
- Tất cả 3 roles (Candidate, Recruiter, Admin) đã implement?
- Workflow từ ứng viên tới hiring đã cover?
- Bảo mật & quyền hạn đã đúng?
- Dữ liệu models có phù hợp?
- APIs có thiếu gì không?

---

## ❓ Câu Hỏi Để Confirm

1. Có cần thêm features nào (e.g., test online, video call integration)?
2. Cách tính job match score có đúng không?
3. Notification rules có phù hợp?
4. Có nên thêm rating/review cho ứng viên?
5. Cách lưu trữ CV (file) có ổn?

Mong bạn feedback để tôi adjust nếu cần! 🙏
