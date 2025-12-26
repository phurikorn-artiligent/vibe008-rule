# UI/UX Specification - Phase 2: Auth & Identity
## โปรเจกต์: ระบบบริหารจัดการสินทรัพย์ถาวร

### 1. ภาพรวมการออกแบบ (Design Overview)
Phase 2 เน้นการเพิ่มหน้าจอสำหรับการยืนยันตัวตนและการปรับเปลี่ยน Interface ตามบทบาทผู้ใช้ (Role-based Interface) โดยยังคงใช้ Design Language เดิม (Clean, Minimal, Standard Tailwind)

---

### 2. Sitemap ใหม่ (New Sitemap)

```
/ (Root) -> Redirect to /login
/login (Login Page)
/forgot-password (Request Reset)
/reset-password (New Password Form)

/dashboard
  ├── (Admin Only) Overview Stats
  ├── Notification Logs (Admin Only) :new:
  ├── /assets (Asset List)
  │     ├── [View All]
  │     ├── [Create/Edit] (Admin Only)
  ├── /my-assets (Employee Focus)
  ├── /settings (Admin Only)
  │     ├── /asset-types
  │     ├── /users (Future)
```

---

### 3. รายละเอียดหน้าจอ (Core Screens)

#### 3.1 หน้าเข้าสู่ระบบ (Login Page)
**URL:** `/login`
**Layout:** Centered Card on simple background
**Elements:**
-   **Logo/Title:** ชื่อระบบ "Fixed Asset Management"
-   **Email Input:** (Required, Type: email)
-   **Password Input:** (Required, Type: password)
-   **Login Button:** (Primary Width: Full)
-   **Forgot Password Link:** (Text Link, Small)
-   **Sign Up Link:** (Optional - ถ้าเปิดให้สมัครเอง แต่ Phase นี้เน้น Employee ใช้งาน อาจจะไม่มี Register หน้าบ้าน ให้ Admin สร้าง)

#### Notification Logs (Admin Only) :new:

**Purpose:** ตรวจสอบประวัติการส่งแจ้งเตือน

**Key Elements:**
-   **Filter:** Date Range, Status (Sent/Failed), User
-   **Table:**
    -   Timestamp
    -   Asset Info
    -   Employee Name
    -   Channel (Email/WebPush)
    -   Status (Success/Failed)
    -   Retry Action (if failed)

#### 3.2 หน้ารายการสินทรัพย์ (Asset List) - ปรับปรุงตาม Role
**Role Admin:**
-   เห็นปุ่ม **"+ Add Asset"**
-   ในตาราง เห็นปุ่ม Action: **Edit**, **Delete**
-   เห็นทุกสถานะ และกด Filter ได้อิสระ

**Role Employee:**
-   **ไม่เห็น** ปุ่ม Add Asset
-   **ไม่เห็น** ปุ่ม Edit/Delete
-   **Self-Service Actions:**
    -   หากสินทรัพย์สถานะ `Available`: เห็นปุ่ม **"Check-out"** (ยืม/เบิก)
    -   หากสินทรัพย์สถานะ `In Use` (โดยตัวเอง): เห็นปุ่ม **"Return"** (คืน)
    -   หากสินทรัพย์สถานะ `In Use` (โดยคนอื่น): ปุ่ม Disabled หรือไม่แสดง

#### 3.3 หน้าสินทรัพย์ของฉัน (My Assets)
**URL:** `/my-assets` (หรือ Filter พิเศษใน Asset List)
**Role:** Employee (และ Admin ก็ดูของตัวเองได้)
**Purpose:** แสดงรายการที่ User คนนั้นถือครองอยู่ปัจจุบัน
**Elements:**
-   **List/Grid:** การ์ดสินทรัพย์ที่สถานะ = In Use AND Holder = Current User
-   **Quick Action:** ปุ่ม "Return" บนการ์ด เพื่อกดคืนของได้ทันที

---

### 4. Interactive States

#### 4.1 Check-out Flow (Employee)
1.  User กดปุ่ม "Check-out" ที่รายการสินทรัพย์
2.  **Confirmation Modal:**
    -   Title: "ยืนยันการเบิกสินทรัพย์"
    -   Content: แสดงชื่อรุ่น/รหัส
    -   Buttons: [Cancel] [Confirm]
3.  **Success:** Toast แจ้งเตือน "เบิกสำเร็จ" -> รายการย้ายไปอยู่ My Assets

#### 4.2 Check-in Flow (Employee)
1.  User กดปุ่ม "Return" ที่รายการใน My Assets
2.  **Confirmation Modal:**
    -   Title: "ยืนยันการคืนสินทรัพย์"
    -   Input (Optional): สภาพสินค้า / หมายเหตุ
    -   Buttons: [Cancel] [Confirm Return]
3.  **Success:** สินทรัพย์หายจาก My Assets -> สถานะเปลี่ยนกลับเป็น Available

---

### 5. Responsive Considerations
-   **Mobile Login:** Form ต้องเต็มความกว้าง แต่มี padding เหมาะสม
-   **Employee Mobile View:** เน้น "My Assets" เป็นหน้าแรกหลัง Login เพื่อให้ดูง่ายว่าตัวเองถืออะไรอยู่ และกดคืนง่ายๆ
