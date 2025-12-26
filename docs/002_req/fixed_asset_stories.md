# User Stories & Backlog - Phase 2: Authentication & Roles
## โปรเจกต์: ระบบบริหารจัดการสินทรัพย์ถาวร (Fixed Asset Management System)

---

## Epic 4: การยืนยันตัวตนและจัดการบทบาท (Authentication & Role Management)

### Story 4.1: การเข้าสู่ระบบ (Login)
**สถานะ:** ร่าง (Draft)

**Story:**
**ในฐานะ** ผู้ใช้งานระบบ (ทั้ง Admin และ Employee),
**ฉันต้องการ** เข้าสู่ระบบด้วย Email และ Password,
**เพื่อให้** ฉันสามารถเข้าถึงข้อมูลและฟังก์ชันตามสิทธิ์ของฉันได้อย่างปลอดภัย

**เกณฑ์การยอมรับ (Acceptance Criteria):**
1.  หน้า Login เป็นด่านแรกของการเข้าใช้งาน (Protected Routes)
2.  ผู้ใช้ต้องกรอก Email และ Password
3.  ระบบตรวจสอบความถูกต้อง:
    - หากถูกต้อง: นำทางไปยังหน้าแรกของ Role นั้นๆ (Admin -> Dashboard, Employee -> Asset List)
    - หากผิดพลาด: แสดงข้อความ "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
4.  สิทธิ์การเข้าถึง (Authorization): เมื่อ Login แล้ว ผู้ใช้จะถูกระบุว่าเป็น Admin หรือ Employee และเข้าถึงได้เฉพาะส่วนที่ได้รับอนุญาต

**งานย่อย (Tasks):**
- [ ] ติดตั้งและตั้งค่า NextAuth.js
- [ ] สร้างหน้า Login UI (ออกแบบ Modern Clean)
- [ ] เชื่อมต่อ Provider (Credentials Provider)
- [ ] สร้าง Middleware สำหรับป้องกัน Route (/dashboard สำหรับ Admin)

---

### Story 4.2: การกู้คืนรหัสผ่าน (Password Reset)
**สถานะ:** ร่าง (Draft)

**Story:**
**ในฐานะ** ผู้ใช้งานที่ลืมรหัสผ่าน,
**ฉันต้องการ** ขอรีเซ็ตรหัสผ่านผ่านทางอีเมล,
**เพื่อให้** ฉันสามารถกลับมาใช้งานบัญชีได้อีกครั้ง

**เกณฑ์การยอมรับ (Acceptance Criteria):**
1.  มีลิงก์ "ลืมรหัสผ่าน?" ในหน้า Login
2.  เมื่อกรอก Email และกดส่ง:
    - ระบบส่ง Email พร้อมลิงก์ Unique Token (ใช้ Resend หรือ Nodemailer)
    - หาก Email ไม่มีในระบบ ให้แจ้งว่าส่งแล้ว (เพื่อความปลอดภัย) หรือแจ้งว่าไม่พบ (ตาม Policy)
3.  ผู้ใช้คลิกลิงก์ -> เจอหน้า "ตั้งรหัสผ่านใหม่"
4.  เมื่อตั้งรหัสผ่านใหม่สำเร็จ -> Login ได้ทันทีด้วยรหัสผ่านใหม่
5.  Link Token ต้องมีอายุจำกัด (เช่น 1 ชั่วโมง)

**งานย่อย (Tasks):**
- [ ] สร้างหน้า "Forgot Password" (กรอกอีเมล)
- [ ] สร้างหน้า "Reset Password" (กรอกรหัสใหม่)
- [ ] พัฒนา Server Action สำหรับ Generate Token & Send Email
- [ ] พัฒนา Server Action สำหรับ Update Password

---

### Story 4.3: บทบาทและสิทธิ์ผู้ดูแลระบบ (Admin Role & Privileges)
**สถานะ:** ร่าง (Draft)

**Story:**
**ในฐานะ** Admin,
**ฉันต้องการ** มีเมนูและสิทธิ์ในการจัดการข้อมูลหลักทั้งหมด,
**เพื่อให้** สามารถบริหารจัดการสินทรัพย์ในองค์กรได้

**เกณฑ์การยอมรับ (Acceptance Criteria):**
1.  Admin เห็นเมนู: Dashboard, Asset Inventory, Asset Types, Operations (Check-in/out), User Management (ถ้ามี)
2.  Admin สามารถ Create, Update, Delete ข้อมูล Asset และ AssetType ได้ (ตาม Epic 1 Existing)
3.  Admin สามารถเบิก-จ่ายให้ **ใครก็ได้** (มอบหมายให้พนักงานคนอื่น)
4.  Admin สามารถดู Dashboard ภาพรวมได้

---

### Story 4.4: บทบาทและสิทธิ์พนักงาน (Employee Role & Self-Service)
**สถานะ:** ร่าง (Draft)

**Story:**
**ในฐานะ** Employee,
**ฉันต้องการ** ดูรายการสินทรัพย์และทำรายการเบิก-คืนด้วยตนเอง,
**เพื่อให้** มีความสะดวกและรวดเร็ว ไม่ต้องรอ Admin ทำให้ทุกครั้ง

**เกณฑ์การยอมรับ (Acceptance Criteria):**
1.  Employee เห็นเมนูจำกัด: My Assets (ของที่ถืออยู่), Asset List (ของทั้งหมด)
2.  **View Asset List:**
    - เห็นรายการสินทรัพย์
    - เห็นสถานะ (Available, In Use ฯลฯ)
    - **ไม่สามารถ** ปุ่ม Edit / Delete สินทรัพย์ได้
3.  **Self Check-out (เบิกเอง):**
    - สามารถกด "เบิก (Check-out)" ในสินทรัพย์ที่สถานะ 'Available' ได้
    - เมื่อกด -> ระบบ Assign สินทรัพย์นั้นให้ตนเองทันที (User ID = Current User)
4.  **Self Check-in (คืนเอง):**
    - สามารถกด "คืน (Check-in)" ในสินทรัพย์ที่ตนเองถืออยู่ (My Assets)
    - เมื่อกด -> สินทรัพย์เปลี่ยนสถานะเป็น 'Available' (หรือรอตรวจสอบ - แล้วแต่ Flow แต่ตาม Req นี้คือ Return เลย)

**งานย่อย (Tasks):**
- [ ] ปรับ Logic การแสดงผล UI ตาม Role (Conditional Rendering)
- [ ] เพิ่ม Permission Check ใน Server Actions (เช่น if user != admin throw error for create/edit)
- [ ] เพิ่มปุ่ม "Quick Check-in/out" สำหรับ Employee ในหน้า List

---

### บันทึกเพิ่มเติมทางเทคนิค (Tech Notes)
-   **Schema Change:** ต้องเพิ่ม `Role` enum (ADMIN, EMPLOYEE) ในตาราง `User`
-   **Adaptation:** เปลี่ยน `Employee` model เดิม ให้กลายเป็น `User` หรือใช้ `User` แทน `Employee` โดยสิ้นเชิง เพื่อรองรับ Auth.

---

## Epic 5: การแจ้งเตือนและติดตาม (Notifications & Monitoring)

### Story 5.1: กำหนดวันส่งคืน (Set Return Date)
**สถานะ:** ร่าง (Draft)

**Story:**
**ในฐานะ** Employee (และ Admin),
**ฉันต้องการ** ระบุวันและเวลาที่จะส่งคืนสินทรัพย์เมื่อทำรายการเบิก (Check-out),
**เพื่อให้** ระบบทราบกำหนดการและแจ้งเตือนเมื่อถึงกำหนด

**เกณฑ์การยอมรับ (Acceptance Criteria):**
1.  ในหน้า Check-out (ทั้ง Admin ทำให้ และ Employee ทำเอง) ต้องมีช่องระบุ **"วันและเวลาที่คืน" (Return Date & Time)**
2.  เป็น Field บังคับ (Required)
3.  Admin สามารถดูวันกำหนดคืนของสินทรัพย์ทุกชิ้นได้ในหน้า Asset List

**งานย่อย (Tasks):**
- [ ] เพิ่มคอลัมน์ `returnDate` ในตาราง `Asset` หรือ `Transaction` (ควรเป็น Asset state ปัจจุบัน)
- [ ] อัปเดต UI Check-out Form ให้มี DatePicker
- [ ] อัปเดต Server Action `assignAsset` ให้รับค่า `returnDate`

---

### Story 5.2: ระบบแจ้งเตือนการคืน (Overdue Notifications)
**สถานะ:** ร่าง (Draft)

**Story:**
**ในฐานะ** ระบบ (System),
**ฉันต้องการ** ส่งการแจ้งเตือนไปยังผู้ถือครองสินทรัพย์ที่เกินกำหนดส่งคืน,
**เพื่อให้** ผู้ใช้รับทราบและนำสินทรัพย์มาคืน

**เกณฑ์การยอมรับ (Acceptance Criteria):**
1.  ระบบตรวจสอบทุกวัน (Cron Job) หาสินทรัพย์ที่ `status = IN_USE` และ `returnDate < now`
2.  ส่ง **Email Notification** ไปยังอีเมลของ User นั้น
3.  ส่ง **Web Push Notification** ไปยัง Browser ของ User นั้น (ถ้า Subscribe ไว้)
4.  หากยังไม่คืน ให้ส่งซ้ำทุกวัน (Daily Retry)
5.  ข้อความระบุชัดเจน: ชื่อสินทรัพย์, วันที่ครบกำหนด, ลิงก์ไปหน้าคืนของ

**งานย่อย (Tasks):**
- [ ] Setup Cron Job (e.g., using `node-cron` or Vercel Cron)
- [ ] Implement Email Sending Service (Resend)
- [ ] Implement Web Push Notification (Firebase Messaging)
- [ ] สร้าง Template Email แจ้งเตือน

---

### Story 5.3: ติดตามสถานะการแจ้งเตือน (Notification Monitoring)
**สถานะ:** ร่าง (Draft)

**Story:**
**ในฐานะ** Admin,
**ฉันต้องการ** ดูประวัติการแจ้งเตือนของ User แต่ละคน,
**เพื่อให้** ทราบว่า User ได้รับการติดตามไปแล้วกี่ครั้งและระบบทำงานถูกต้องหรือไม่

**เกณฑ์การยอมรับ (Acceptance Criteria):**
1.  Admin สามารถดู "Notification Logs" ได้ (อาจจะอยู่ในหน้า User Detail หรือ Asset Detail)
2.  แสดงรายการ: วันที่ส่ง, ประเภท (Email/Push), สถานะ (Success/Failed), สินทรัพย์ที่เกี่ยวข้อง
3.  หากสถานะเป็น Failed ระบบควรมีการ Retry หรือ Admin กดส่งใหม่ได้ (Manual Retry - Optional)
4.  หน้า Dashboard หรือ Asset List ควรแสดง Indicator ว่า "Overdue x Days" และ "Notified x Times"

**งานย่อย (Tasks):**
- [ ] สร้างตาราง `NotificationLog`
- [ ] สร้าง UI แสดงประวัติการแจ้งเตือน
- [ ] เชื่อมต่อข้อมูล Log กับหน้า List

---
