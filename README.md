# 8D Report System

ระบบติดตามและแก้ไขปัญหาคุณภาพด้วยหลัก **8D (Eight Disciplines Problem Solving)** สำหรับงานผลิตและซัพพลายเชน
สร้างด้วย **Next.js (App Router) + TypeScript + Tailwind CSS** พร้อมข้อมูล Mock และที่เก็บข้อมูล 3 โหมด
(localStorage / TiDB Cloud / Supabase)

## เริ่มใช้งาน

```bash
bun install
bun run dev
```

เปิด http://localhost:3000

- โหมดเริ่มต้นใช้ **Mock Data + localStorage** จึงทดสอบได้ทันทีโดยไม่ต้องตั้งค่าใด ๆ
- ข้อมูลตัวอย่าง 9 รายงาน ครอบคลุมสถานะ Draft / In Progress / Pending Approval / Closed / Overdue

คำสั่งอื่น:

```bash
bun run typecheck   # ตรวจ TypeScript
bun run build       # production build
bun run start       # รัน production build
```

## ฟีเจอร์

### Dashboard (`/`)
- การ์ดสรุปจำนวนรายงานแยกตามสถานะ (Draft, In Progress, Pending Approval, Closed, Overdue) — กดการ์ดเพื่อกรองได้
- ตารางรายงาน ค้นหา และกรองตามสถานะ / แผนก / ลูกค้า / กำหนดส่ง (เกินกำหนด, 7 วัน, 30 วัน)
- แสดงความคืบหน้า D0–D8, ความรุนแรง, วันครบกำหนด และปุ่มเปิด/พิมพ์รายงาน
- ปุ่ม "+ สร้างรายงาน 8D ใหม่"

### หน้าแก้ไขรายงาน (`/reports/[id]`, `/reports/new`)
- Tabs ครบ 9 ขั้น D0–D8 พร้อมแถบความคืบหน้ารวมและตัวบ่งชี้ว่าขั้นตอนใดยังขาดข้อมูล
- State ของฟอร์มทั้งหมดอยู่ใน object `Report` เดียว จึงไม่หายเมื่อสลับแท็บ
- Autosave (debounce 0.9 วินาที) + ปุ่ม Save Draft / Submit / Print
- ตรวจฟิลด์สำคัญก่อนส่งอนุมัติ และเปิด modal สรุปข้อมูลที่ยังขาดพร้อมปุ่มไปยังขั้นตอนนั้น
- D1 เพิ่ม/ลบสมาชิกทีมและบทบาท, D3 ตาราง ICA, D4 5-Why ทั้ง Occurrence และ Escape,
  D5 PCA ผูกกับสาเหตุ D4, D6 เปรียบเทียบก่อน/หลัง, D7 เช็กลิสต์เอกสารพร้อม Revision,
  D8 สรุปบทเรียนและอนุมัติปิดรายงาน
- อัปโหลดรูปภาพ/ไฟล์แนบแยกตามขั้นตอน D0–D8 (localStorage data URL หรือ Supabase Storage)
- Print / Export PDF ผ่านหน้า `/reports/[id]/print` ซึ่งจัดรูปแบบ A4 และแบ่งหน้าให้อัตโนมัติ

## โครงสร้างโฟลเดอร์

```
app/
  layout.tsx                  # App shell + สถานะการเชื่อมต่อข้อมูล
  page.tsx                    # Dashboard
  globals.css                 # Tailwind + print stylesheet
  api/                        # API ฝั่งเซิร์ฟเวอร์ (reports, attachments) สำหรับโหมด TiDB Cloud
  reports/new/page.tsx        # สร้างรายงานใหม่
  reports/[id]/page.tsx       # แก้ไขรายงาน
  reports/[id]/print/page.tsx # Print layout / PDF
components/
  ui/                         # Button, inputs, Badge, Card, ProgressBar, icons
  dashboard/                  # SummaryCards, FilterBar, ReportsTable, DashboardClient
  report/
    ReportEditor.tsx          # State, autosave, workflow (save/submit/close/print)
    ReportHeaderForm.tsx      # ข้อมูลส่วนหัวรายงาน
    StepTabs.tsx, StepPanel.tsx, StepLayout.tsx
    AttachmentsPanel.tsx      # ไฟล์แนบแยกตามขั้นตอน
    SubmitChecklist.tsx       # แจ้งเตือนฟิลด์สำคัญที่ขาด
    PrintView.tsx             # หน้ารายงานสำหรับพิมพ์/PDF
    TeamEditor.tsx, ContainmentEditor.tsx, FiveWhyEditor.tsx,
    CorrectiveEditor.tsx, DocumentsEditor.tsx
    steps/D0Step.tsx ... D8Step.tsx
lib/
  types.ts                    # โมเดล Report และข้อมูลทุกขั้นตอน
  constants.ts                # Steps, labels, ตัวเลือกต่าง ๆ
  report-template.ts          # โครงรายงานเปล่า + deep merge
  mock-data.ts                # Mock Data 9 รายงาน
  utils.ts                    # validation, progress, overdue, format
  repository/                 # ชั้นข้อมูล (local + TiDB + Supabase adapter)
  server/                     # mysql2 pool + query สำหรับ TiDB (server-only)
db/schema.sql                 # ตาราง TiDB Cloud (MySQL compatible)
supabase/schema.sql           # ตาราง, RLS และ Storage bucket
scripts/db-init.ts            # bun run db:init — สร้าง database/ตาราง/seed บน TiDB Cloud
scripts/db-cleanup.ts         # bun run db:cleanup — ลบไฟล์แนบกำพร้า (มี --dry-run)
```

## เชื่อมต่อ TiDB Cloud

ใช้ TiDB Cloud (MySQL compatible) เป็นฐานข้อมูลกลาง — credential อยู่ฝั่งเซิร์ฟเวอร์เท่านั้น
เบราว์เซอร์เรียกผ่าน API routes `/api/reports` และ `/api/attachments`

1. ใน TiDB Cloud Console ของคลัสเตอร์ ไปที่ **Connect** แล้วคัดลอก host, port (`4000`), user และ password
2. คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ค่า:

```bash
NEXT_PUBLIC_DATA_BACKEND=tidb
TIDB_HOST=gateway01.<region>.prod.aws.tidbcloud.com
TIDB_PORT=4000
TIDB_USER=<prefix>.root
TIDB_PASSWORD=<password>
TIDB_DATABASE=8d_report
```

3. สร้างฐานข้อมูล ตาราง และข้อมูลตัวอย่าง (ถ้าตารางว่าง):

```bash
bun run db:init            # สร้าง 8d_report + 2 ตาราง + seed 9 รายงาน
bun run db:init --no-seed  # สร้างตารางอย่างเดียว
```

หรือเปิด **SQL Editor** ของคลัสเตอร์ สร้าง database `8d_report` แล้วรัน `db/schema.sql`

4. รีสตาร์ท `bun run dev` — badge บน header จะแสดง "TiDB Cloud connected"

ตารางที่สร้าง:

| ตาราง | ใช้ทำอะไร |
| --- | --- |
| `reports` | 1 แถว = 1 รายงาน 8D; คอลัมน์ `data` (JSON) เก็บ D0–D8 ทั้งก้อน ส่วน `report_no`, `status`, `customer`, `department`, `due_date` ใช้กรองบน Dashboard |
| `report_attachments` | ไฟล์แนบแยกขั้น D0–D8 เก็บไบต์ใน `LONGBLOB` (≤ 4 MB/ไฟล์) เสิร์ฟผ่าน `/api/attachments/[id]` |

หมายเหตุ:
- ใช้ `mysql2` + parameterized query (ไม่มี ORM) ใน `lib/server/reports-store.ts`
- TiDB ไม่ enforce foreign key — การลบรายงานจะลบไฟล์แนบให้ในโค้ด (`DELETE FROM report_attachments WHERE report_id = ?`)
- กดลบไฟล์แนบในฟอร์มจะเรียก `DELETE /api/attachments/[id]` ลบไบต์ออกจาก DB ทันที ถ้าลบไม่สำเร็จไฟล์จะยังอยู่ในฟอร์มเพื่อให้กดซ้ำ
- ตัวแปร `TIDB_*` เป็นความลับฝั่งเซิร์ฟเวอร์ อย่าใส่ในไฟล์ที่ commit (`.env.local` ถูก ignore อยู่แล้ว)
- `NEXT_PUBLIC_DATA_BACKEND` ถูกฝังตอน build — เปลี่ยนค่าแล้วต้อง build ใหม่ (โหมด dev อ่านค่าใหม่เมื่อรีสตาร์ท)

### ลบไฟล์แนบกำพร้า (`bun run db:cleanup`)

ไฟล์แนบกำพร้า = แถวใน `report_attachments` ที่ `report_id` ไม่มีรายงานอยู่ใน `reports` แล้ว
(เช่นรายงานถูกลบผ่าน SQL โดยตรง หรือข้อมูลจากโค้ดรุ่นก่อนที่ยังไม่มี endpoint สำหรับลบ)
ไบต์ของไฟล์จะค้างกินพื้นที่ใน TiDB โดยไม่มีใครเปิดถึง

```bash
bun run db:cleanup --dry-run   # ดูรายการที่จะลบ (id, ขั้น, ขนาด, report_id) — ไม่แตะข้อมูล
bun run db:cleanup             # ลบจริง แล้วรายงานจำนวนแถวที่ลบ
```

- ตรวจด้วย `LEFT JOIN reports … WHERE r.id IS NULL` ชุดเดียวกับที่ใช้ลบ แถวที่ยังผูกกับรายงานจริงจึงไม่ถูกแตะ
- ถ้าไม่มีอะไรให้ลบจะพิมพ์ `✅ ไม่มีไฟล์แนบกำพร้า — ไม่ต้องลบอะไร`
- ถ้ายังไม่ได้รัน `db:init` จะได้ error พร้อม hint ให้รัน `bun run db:init` (ไม่ลบอะไรทั้งสิ้น)

**ควรใช้เมื่อไหร่:** หลังลบรายงานด้วย SQL เอง (แอปจะลบไฟล์แนบให้เฉพาะเมื่อลบผ่าน `DELETE /api/reports/[id]`),
หลังย้าย/นำเข้าข้อมูลข้าม environment, หรือเป็นงานประจำ (เช่นเดือนละครั้ง) เพื่อกันข้อมูลขยะสะสม

### แก้ปัญหาที่พบบ่อย (TiDB)

API และหน้าเว็บจะแสดงข้อความ `error` + `hint` ตามตารางนี้โดยตรง:

| อาการที่เห็น | สาเหตุ | วิธีแก้ |
| --- | --- | --- |
| `ฐานข้อมูล "8d_report" ยังไม่มีตารางของแอป` | ยังไม่ได้รัน schema | `bun run db:init` หรือรัน `db/schema.sql` ใน SQL Editor |
| `ไม่พบฐานข้อมูล "8d_report"` | ยังไม่สร้าง database | `bun run db:init` (สร้างให้อัตโนมัติ) |
| `TiDB ปฏิเสธการเข้าสู่ระบบ` | user/password ไม่ตรง | คัดลอกจากหน้า Connect ใหม่ใน `.env.local` แล้วรีสตาร์ท dev |
| `ต่อ TiDB Cloud ไม่ได้: ...` | host/port ผิด หรือ IP ไม่อยู่ใน allowlist | ตรวจ `TIDB_HOST` / `TIDB_PORT=4000` และ Add current IP ในหน้า Connect |
| `ตรวจสอบ certificate ของ TiDB Cloud ไม่ผ่าน` | CA ขององค์กร | ตั้ง `TIDB_SSL_VERIFY=false` ใน `.env.local` |
| `เลขที่รายงานซ้ำ` | `report_no` ซ้ำ | เปลี่ยนเลขที่รายงานในส่วนหัวแล้วบันทึกใหม่ |
| `เซิร์ฟเวอร์ยังไม่ได้ตั้งค่าการเชื่อมต่อ TiDB` | ไม่มี `TIDB_*` ใน `.env.local` | ใส่ค่าแล้วรีสตาร์ท `bun run dev` |

## เชื่อมต่อ Supabase

1. สร้างโปรเจกต์ Supabase แล้วรัน `supabase/schema.sql` ใน SQL Editor
   (สร้างตาราง `reports`, `report_attachments`, trigger `updated_at`, RLS และ bucket `8d-attachments`)
2. คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ค่า:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
NEXT_PUBLIC_SUPABASE_BUCKET=8d-attachments
```

3. รีสตาร์ท dev server — `lib/repository/index.ts` จะสลับไปใช้ `supabaseRepository` อัตโนมัติ
   และ badge บน header จะแสดง "Supabase connected"

หมายเหตุ:
- รายงานถูกเก็บเป็น JSONB (`reports.data`) เพื่อให้โครง D0–D8 ปรับได้โดยไม่ต้อง migrate ทุกฟิลด์
  ส่วนคอลัมน์ `report_no`, `status`, `customer`, `department`, `due_date` ใช้สำหรับ query/กรอง
- RLS ใน schema ตั้งต้นให้ผู้ใช้ที่ล็อกอินเห็นเฉพาะรายงานของตนเอง (`created_by = auth.uid()`)
  ปรับ policy ตามโครงสร้างทีม/โรงงานได้
- ไฟล์แนบอัปโหลดเข้า Storage bucket แบบ private และสร้าง signed URL อายุ 7 วัน
- ตัวแปร `NEXT_PUBLIC_*` ถูกฝังตอน build — หากเปลี่ยนค่าให้ build ใหม่

## Workflow สถานะ

```
Draft ──(Save Draft เมื่อมีข้อมูล)──▶ In Progress ──(ส่งอนุมัติ + ครบทุกขั้น)──▶ Pending Approval
                                                                                    │
                                             D8: ผลอนุมัติ = อนุมัติ + ปุ่มปิดรายงาน ▼
                                                                                 Closed
```

`Overdue` เป็นสถานะที่คำนวณจาก `dueDate < วันนี้` และยังไม่ Closed ใช้แสดงบน Dashboard
