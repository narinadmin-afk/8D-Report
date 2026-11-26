-- 8D Report System — TiDB Cloud schema (MySQL compatible)
--
-- วิธีใช้แบบเร็ว (ไม่ต้องใช้ CLI):
--   1) เปิด TiDB Cloud Console > SQL Editor ของคลัสเตอร์
--   2) เลือก/สร้าง database ชื่อ 8d_report แล้วรันไฟล์นี้ทั้งไฟล์
-- หรือใช้คำสั่ง `bun run db:init` (สร้าง database + ตาราง + ข้อมูลตัวอย่างให้อัตโนมัติ)
--
-- โครงสร้าง: ข้อมูล D0–D8 ทั้งก้อนเก็บเป็น JSON ในคอลัมน์ data
-- ส่วนคอลัมน์ที่ต้องค้นหา/กรอง (สถานะ, ลูกค้า, แผนก, กำหนดส่ง) แยกออกมาเป็นคอลัมน์จริง
-- เพื่อให้ dashboard กรองได้โดยไม่ต้อง parse JSON

CREATE DATABASE IF NOT EXISTS `8d_report`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE `8d_report`;

CREATE TABLE IF NOT EXISTS `reports` (
  `id`            CHAR(36)     NOT NULL,
  `report_no`     VARCHAR(64)  NOT NULL,
  `title`         VARCHAR(255) NOT NULL DEFAULT '',
  `status`        ENUM('draft','in_progress','pending_approval','closed') NOT NULL DEFAULT 'draft',
  `severity`      ENUM('low','medium','high','critical') NOT NULL DEFAULT 'medium',
  `customer`      VARCHAR(120) NULL,
  `department`    VARCHAR(120) NULL,
  `owner`         VARCHAR(120) NULL,
  `part_no`       VARCHAR(120) NULL,
  `lot_no`        VARCHAR(120) NULL,
  `due_date`      DATE         NULL,
  `defect_qty`    INT          NOT NULL DEFAULT 0,
  `data`          JSON         NOT NULL,
  `submitted_at`  DATETIME(3)  NULL,
  `closed_at`     DATETIME(3)  NULL,
  `created_at`    DATETIME(3)  NOT NULL,
  `updated_at`    DATETIME(3)  NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reports_report_no` (`report_no`),
  KEY `idx_reports_status` (`status`),
  KEY `idx_reports_customer` (`customer`),
  KEY `idx_reports_department` (`department`),
  KEY `idx_reports_due_date` (`due_date`),
  KEY `idx_reports_updated_at` (`updated_at`)
);

-- ไฟล์แนบแยกขั้น D0–D8 เก็บไบต์จริงใน TiDB (สูงสุด 4 MB ต่อไฟล์ ตามที่แอปจำกัด)
CREATE TABLE IF NOT EXISTS `report_attachments` (
  `id`          CHAR(36)     NOT NULL,
  `report_id`   CHAR(36)     NOT NULL,
  `step`        VARCHAR(8)   NOT NULL,
  `file_name`   VARCHAR(255) NOT NULL,
  `mime_type`   VARCHAR(120) NOT NULL DEFAULT 'application/octet-stream',
  `size_bytes`  INT          NOT NULL,
  `content`     LONGBLOB     NOT NULL,
  `uploaded_at` DATETIME(3)  NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_attachments_report` (`report_id`),
  KEY `idx_attachments_report_step` (`report_id`, `step`)
);
