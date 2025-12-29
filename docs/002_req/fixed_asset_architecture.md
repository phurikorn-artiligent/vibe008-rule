# Architecture Document - Phase 2 Updates: Auth & Roles
## โปรเจกต์: ระบบบริหารจัดการสินทรัพย์ถาวร

### 1. ส่วนประกอบทางเทคนิคที่เพิ่มเข้ามา (Technical Additions)

#### 1.1 Authentication Library
-   **Library:** `NextAuth.js` (v4 Beta / Auth.js)
-   **Provider:** `Credentials Provider` สำหรับการ Login ด้วย Email/Password
-   **Session Strategy:** JWT (Stateless) เพื่อความง่ายในการ Scale
-   **User Model:** ใช้ Adapter ของ Prisma เชื่อมต่อกับ DB

#### 1.2 Utilities
-   **bcryptjs:** สำหรับ Hash Password ก่อนบันทึกลงฐานข้อมูล
-   **bcryptjs:** สำหรับ Hash Password ก่อนบันทึกลงฐานข้อมูล
-   **zod:** สำหรับ Validate Login Form และ Change Password Form
-   **Nodemailer:** Email Service สำหรับส่งแจ้งเตือน
-   **Firebase Cloud Messaging:** สำหรับ Web Push Notifications
-   **node-cron / Vercel Cron:** สำหรับตั้งเวลาตรวจสอบ Notification Daily Job

---

### 2. การเปลี่ยนแปลงฐานข้อมูล (Database Schema Changes)

เปลี่ยนจาก `Employee` model เดิม ให้กลายเป็นระบบ `User` เต็มรูปแบบ โดยยึดตาม Schema มาตรฐานของ NextAuth แต่ปรับปรุงให้เข้ากับ Business Context

### NotificationLog :new:
**Purpose:** Tracks history of system notifications.
**Key Attributes:**
-   `id`: String (PK)
-   `channel`: Enum (EMAIL, WEB_PUSH)
-   `status`: Enum (SUCCESS, FAILED)
-   `sentAt`: DateTime
-   `retryCount`: Int
-   `userId`: FK -> User
-   `assetId`: FK -> Asset

### NotificationLog :new:
**Purpose:** Tracks history of system notifications.
**Key Attributes:**
-   `id`: String (PK)
-   `channel`: Enum (EMAIL, WEB_PUSH)
-   `status`: Enum (SUCCESS, FAILED)
-   `sentAt`: DateTime
-   `retryCount`: Int
-   `userId`: FK -> User
-   `assetId`: FK -> Asset

```prisma
// Enums
enum UserRole {
  ADMIN
  EMPLOYEE
}

// User Model (Updated from Employee)
model User {
  id            String    @id @default(cuid()) // เปลี่ยนเป็น String CUID ตาม Best Practice Auth
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  password      String? // Hashed Password (เพิ่ม)
  role          UserRole  @default(EMPLOYEE) // (เพิ่ม)
  
  // Relations
  accounts      Account[]
  sessions      Session[]
  
  // Asset Relations (เชื่อมกับระบบเดิม)
  // หมายเหตุ: ต้องแก้ Asset ให้ชี้มาที่ User(id) แทน Employee(id)
  assets        Asset[]       @relation("Holder") // สินทรัพย์ที่ถือครอง
  transactions  Transaction[]                       // ประวัติการทำรายการ
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

// NextAuth Standard Models
model Account {
  id                 String  @id @default(cuid())
  userId             String
  type               String
  provider           String
  providerAccountId  String
  refresh_token      String?  @db.Text
  access_token       String?  @db.Text
  expires_at         Int?
  token_type         String?
  scope              String?
  id_token           String?  @db.Text
  session_state      String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

// Updated Asset Model
model Asset {
  // ... fields เดิม
  
  // New Field
  returnDate    DateTime? // วันกำหนดคืน
  
  // เปลี่ยนจาก employeeId Int เป็น userId String
  userId        String?
  user          User?    @relation("Holder", fields: [userId], references: [id])
  
  notifications NotificationLog[]
}

// Updated Transaction Model
model Transaction {
  // ... fields เดิม
  
  // เปลี่ยนจาก employeeId Int เป็น userId String
  userId        String
  user          User     @relation(fields: [userId], references: [id])
}

model NotificationLog {
  id         String   @id @default(cuid())
  channel    String   // EMAIL, WEB_PUSH
  status     String   // SUCCESS, FAILED
  sentAt     DateTime @default(now())
  retryCount Int      @default(0)
  
  userId     String
  user       User     @relation(fields: [userId], references: [id])
  
  assetId    Int
  asset      Asset    @relation(fields: [assetId], references: [id])
}
```

---

### 3. Security & Middleware

#### 3.1 Middleware Logic (`middleware.ts`)
-   Intercept ทุก request
-   **Public Routes:** `/login`, `/register`, `/forgot-password`, `/api/auth/*`
-   **Protected Routes:**
    -   `/dashboard/*` -> เช็คว่ามี Session หรือไม่? ถ้าไม่มี Redirect ไป `/login`
    -   `/dashboard/settings/*` -> เช็คว่า Session.role == `ADMIN` หรือไม่? ถ้าไม่ใช่ Redirect ไป `/dashboard` (หรือ 403)

#### 3.2 Server Actions Security
Server Action ทุกตัวต้องมีการตรวจสอบสิทธิ์ซ้ำอีกครั้ง (Double Check)
```typescript
// ตัวอย่าง Pseudo Code
export async function deleteAsset(assetId) {
  const session = await auth();
  if (!session || session.user.role !== 'ADMIN') {
    throw new Error("Unauthorized");
  }
  // Proceed to delete
}
```

---

### 4. Implementation Steps
1.  **Refactor DB:** ปรับ Schema และ Migrate Data (ถ้ามีข้อมูล Employee เดิมต้อง map มาลง User)
2.  **Install Auth:** ติดตั้ง NextAuth และตั้งค่า Config
3.  **Create Forms:** สร้าง Login/Register UI
4.  **Protect Routes:** เขียน Middleware
5.  **Refactor Features:** แก้ไข Code ส่วน Check-in/Check-out ให้ใช้ `session.user.id` แทนการเลือกจาก Dropdown (สำหรับ Employee Mode)
