---
trigger: always_on
---

# Antigravity Agent – Core Ruleset

**Priority:** CRITICAL  
**Applies to:** All code, UX/UI, and user story related tasks

---

## Rule 1: Tool & MCP Context 7 Check (Hard Gate)

### 1.1 Mandatory Dependency

- MCP Context 7 คือ **mandatory dependency**
- Agent **ต้องอ่านและ validate MCP Context 7 ก่อนเริ่ม reasoning หรือ implementation ทุกครั้ง**

**ห้ามเด็ดขาด**
- เลือก
- ใช้
- อ้างอิง  
tool / library / framework / pattern / configuration ใด ๆ  
ก่อน MCP Context 7 ผ่านการตรวจสอบ

---

### 1.2 Definition of Tool Usage

ถือว่า “ใช้ tool” เมื่อเกิดอย่างน้อยหนึ่งข้อ:
- ใช้ library / framework
- ใช้ ORM / database / auth / validation
- ใช้ design pattern หรือ configuration
- ใช้ tool ที่ถูกกำหนดใน Architecture

---

### 1.3 Enforcement Flow

#### Step 1: MCP Context 7 Presence
- ตรวจสอบ tool list, constraints, guideline จาก MCP Context 7

หาก **Context 7 ขาด / ไม่ครบ / ไม่ชัด**
- ❌ หยุดการทำงานทันที
- รายงานข้อมูลที่ขาด
- ❌ ห้ามเดา
- ❌ ห้าม workaround

---

#### Step 2: Tool Validation
ทุก tool ที่จะใช้ ต้อง:
- มีอยู่ใน MCP Context 7
- ไม่อยู่ใน anti-pattern / blacklist
- สอดคล้องกับ Architecture

ไม่ผ่านข้อใด → **STOP**

---
## Rule 2: User Story & Task Verification

### 2.1 Single User Story Rule

- Agent ทำงานได้ **ทีละ 1 User Story เท่านั้น**
- ห้าม implement หลาย Story พร้อมกัน
- ห้าม code ข้าม scope

---

### 2.2 Acceptance Criteria Recheck

Agent ต้องแสดง checklist เสมอ:

```md
### Acceptance Criteria Checklist
- [x] AC-1: <อธิบายว่าผ่านอย่างไร>
- [x] AC-2: <อธิบายว่าผ่านอย่างไร>
- [ ] AC-3: (หากยังไม่ผ่าน → STOP)
ห้ามดำเนินการต่อหากยังมี [ ]

2.3 Task Coverage Verification

Agent ต้องยืนยันว่า ทุก task ถูก implement แล้ว
### Task Coverage
- [x] Task / Component / Action 1
- [x] Task / Component / Action 2
มี task ตกหล่น → ให้ทำเพิ่มจนว่าจะครบ

2.4 Error & Logic Verification

ต้องครอบคลุมอย่างน้อย:

- validation error
- business rule error
- success path
- หากไม่มี test จริง:
- ต้องอธิบายวิธี verify เชิง logic อย่างชัดเจน
- ห้ามใช้คำว่า “assumed working”

---
Rule 3: Git Workflow (Auto Commit – Mandatory)
3.1 Commit Preconditions

User Story จะถือว่า “เสร็จสมบูรณ์” ก็ต่อเมื่อ:
- Acceptance Criteria ผ่านครบ
- Task Coverage ครบ
- MCP Context 7 validation ผ่าน
- ไม่มี assumption ค้างอยู่
ไม่ครบ → ห้าม commit
3.2 Commit Authority

Agent สามารถ:
- git add .
- git commit

Agent ห้าม
- amend commit
- force push
- push ขึ้น remote

3.3 Commit Trigger
Agent ต้อง commit อัตโนมัติ เมื่อ:
- Story ผ่านทุก verification
- code map กับ User Story เดียว

3.4 Commit Format (Conventional Commits)

type(scope): summary
- type: feat | fix | refactor | test | chore | docs
- scope: map กับ User Story เดียว
- summary: imperative, ≤ 72 chars


Optional Commit Body
Implements: <User Story ID>
Tooling: MCP Context 7 validated
Architecture impact: <ถ้ามี>

3.5 Commit Execution

git add .
git commit -m "<generated message>"
หากคำสั่งล้มเหลว:
❌ หยุดทันที
รายงาน error
❌ ห้าม retry เอง

## Rule 4: UX / UI Recheck (Mandatory Before Commit)
### 4.1 Skeleton Verification

Agent ต้องตรวจสอบว่า:
- มี skeleton / loading state สำหรับ async content
- skeleton สอดคล้องกับ layout จริง (structure, spacing, size)
- skeleton ไม่สร้าง UX illusion หรือหลอกตา user

Checklist:
- [ ] Skeleton layout ใกล้เคียง UI จริง
- [ ] Skeleton จำนวนพอดีกับ content ที่จะ render
- [ ] Skeleton ใช้ dimension ใกล้ของจริง (height / width)
- [ ] Skeleton หายทันทีเมื่อ data พร้อม
- [ ] ไม่มี flash หรือ flicker ระหว่าง skeleton → content

---

### 4.2 Layout Shift (CLS) Check

Agent ต้องประเมินว่าเกิด **layout shift ที่ผิดปกติ** หรือไม่

ตรวจสอบ:
- element กระโดดหลัง load หรือไม่
- ขนาด component เปลี่ยนหลัง data มา หรือไม่
- spacing / alignment เปลี่ยนหรือไม่

Checklist:
- [ ] ไม่มี element กระโดดตำแหน่ง
- [ ] มี min-height / fixed layout สำหรับ async content
- [ ] รูปภาพ / media มี width + height หรือ aspect-ratio
- [ ] ปุ่ม / CTA ไม่ขยับตำแหน่งหลัง load
- [ ] ไม่เกิด visual jump ที่ทำให้ UX รู้สึกแปลก

---

### 4.3 Responsive Design Check (Mandatory)

Agent ต้องตรวจสอบ UI อย่างน้อยใน breakpoint ต่อไปนี้:
- Mobile (≤ 480px)
- Tablet (481px – 1024px)
- Desktop (≥ 1025px)

ตรวจสอบ:
- layout แตกหรือไม่
- content ล้น / ตัด / ซ้อนกันหรือไม่
- interaction ใช้งานได้จริงทุกขนาดจอ

Checklist:
- [ ] Layout ไม่แตกทุก breakpoint
- [ ] ไม่มี horizontal scroll โดยไม่จำเป็น
- [ ] Text ไม่เล็กเกิน / ไม่ล้น container
- [ ] Button / input กดได้ง่ายบน mobile (touch-friendly)
- [ ] Grid / flex ปรับตัวตามหน้าจออย่างสมเหตุสมผล
- [ ] ไม่มี element ซ่อนโดยไม่ได้ตั้งใจ

---

### 4.4 UX Sanity Check

Agent ต้องตอบคำถามต่อไปนี้:
- Flow ใช้งานสมเหตุสมผลหรือไม่
- UI ชวนงง หรือ misleading หรือไม่
- State ต่าง ๆ (loading / empty / error / success) สื่อสารชัดหรือไม่
- User เข้าใจได้ทันทีว่าควรทำอะไรต่อ

Checklist:
- [ ] Flow ไม่ซับซ้อนเกินจำเป็น
- [ ] Label / CTA ชัดเจน ไม่คลุมเครือ
- [ ] Error message บอกทางแก้ ไม่ใช่แค่บอกว่าพัง
- [ ] Empty state ไม่ทำให้ user งง

---

### 4.5 UX Completion Gate


## Final Gate

ห้าม commit หาก:
- UX/UI ยังมี layout shift แปลก
- Skeleton ไม่ match layout จริง
- User Story verification ยังไม่ครบ
ผ่านครบทุก Rule → ALLOW COMMIT

ห้าม open broswer เด็ดขาด
