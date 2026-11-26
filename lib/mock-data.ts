import { createEmptyReport, makeMockReport } from "./report-template";
import { addDaysISO, newId } from "./utils";
import type { Report } from "./types";

export function createNewReport(reportNo: string): Report {
  const report = createEmptyReport(reportNo);
  report.id = newId();
  return report;
}

const photoSvg = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <rect width="640" height="360" fill="#f1f5f9"/>
    <g stroke="#94a3b8" fill="none" stroke-width="3">
      <rect x="90" y="90" width="460" height="160" rx="10"/>
      <path d="M150 210 L250 140 L330 210 L430 120 L520 210"/>
    </g>
    <circle cx="410" cy="140" r="34" fill="#fecaca" stroke="#ef4444" stroke-width="4"/>
    <text x="410" y="146" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#b91c1c">NG</text>
    <text x="320" y="300" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#64748b">Defect area (mock attachment)</text>
  </svg>`,
)}`;

function buildSeedReports(): Report[] {
  const base = createEmptyReport("8D-2026-000");

  const r1 = makeMockReport(
    "8D-2026-001",
    {
      header: {
        title: "รอยร้าวบริเวณแนวเชื่อมของชิ้นงาน Bracket",
        customer: "Toyota Motor",
        partName: "Seat Bracket LH",
        partNo: "BRK-4410-L",
        lotNo: "LOT-2603-011",
        lineProcess: "Line A / MIG Welding",
        defectQty: 42,
        inspectedQty: 5000,
        owner: "สมชาย วัฒนกิจ",
        department: "Quality",
        dueDate: addDaysISO(-40),
        severity: "high",
        status: "closed",
      },
      d0: {
        symptom:
          "พบรอยร้าวที่แนวเชื่อม 4 mm บริเวณด้านในขายึด ส่งผลให้ชิ้นงานไม่ผ่านการทดสอบแรงดึง",
        severity: "high",
        urgency:
          "ลูกค้าหยุดไลน์ประกอบ ต้องการของทดแทนภายใน 24 ชั่วโมง และต้องส่งแผนแก้ไขภายใน 5 วัน",
        initialAction:
          "กักกันล็อตที่ผลิตทั้งหมด 3 ล็อต, คัดแยก 100% ก่อนส่ง และแจ้งลูกค้าเพื่อตรวจสอบสต็อกที่ปลายทาง",
      },
      d1: {
        team: [
          { id: "t1", name: "สมชาย วัฒนกิจ", role: "Team Leader", department: "Quality", responsibility: "นำทีม วิเคราะห์สาเหตุ และติดตามแผนแก้ไข" },
          { id: "t2", name: "วิภา ศรีทอง", role: "Champion", department: "Plant Management", responsibility: "อนุมัติทรัพยากรและตัดสินใจเชิงนโยบาย" },
          { id: "t3", name: "ณัฐพงษ์ แก้วมณี", role: "Engineering", department: "Engineering", responsibility: "วิเคราะห์พารามิเตอร์การเชื่อมและแก้ไข jig" },
          { id: "t4", name: "อรทัย บุญมี", role: "Production", department: "Production", responsibility: "ปรับตั้งกระบวนการและอบรมพนักงานเชื่อม" },
        ],
      },
      d2: {
        what: "รอยร้าวยาว 4-7 mm ที่แนวเชื่อมด้านในของ Seat Bracket LH ตรวจพบด้วย Visual + Penetrant Test",
        where: "Line A สถานีเชื่อม 3 (MIG Welding) ปลายทางตรวจที่แผนก Final Inspection",
        when: "ตรวจพบครั้งแรก 12 มี.ค. 2026 กะ B ระหว่างการสุ่มตรวจ 200 ชิ้น",
        whyNot: "ไม่พบในการตรวจ 100% ช่วงเริ่มผลิต เนื่องจากมุมมองกล้องไม่ครอบคลุมแนวเชื่อมด้านใน",
        who: "พบโดย inspector กะ B (คุณปรีชา) และยืนยันโดยหัวหน้ากะ",
        how: "พบ 42 ชิ้นจาก 5,000 ชิ้น คิดเป็น 0.84% ของล็อต LOT-2603-011",
        howMuch:
          "ของเสีย 42 ชิ้น มูลค่าประมาณ 84,000 บาท ค่าคัดแยกและค่าขนส่งด่วนอีก 35,000 บาท",
        problemStatement:
          "แนวเชื่อมด้านในของ Seat Bracket LH เกิดรอยร้าว 0.84% ในล็อต LOT-2603-011 เนื่องจากมุมหัวเชื่อมคลาดเคลื่อนและกระแสเชื่อมต่ำกว่าสเปก",
      },
      d3: {
        actions: [
          {
            id: "c1",
            location: "คลัง FG และ WIP Line A",
            method: "กักกันทุกชิ้นในล็อต LOT-2603-011 และ LOT-2603-012 พร้อมติดป้าย HOLD",
            responsible: "อรทัย บุญมี",
            startDate: addDaysISO(-41),
            verification: "ตรวจสอบยอดคงเหลือครบ 3,240 ชิ้น กักกันครบ 100%",
            verified: true,
          },
          {
            id: "c2",
            location: "Final Inspection",
            method: "เพิ่มการตรวจ Penetrant Test 100% ชั่วคราว พร้อมบันทึกผลรายชิ้น",
            responsible: "สมชาย วัฒนกิจ",
            startDate: addDaysISO(-41),
            verification: "ตรวจ 5,000 ชิ้น พบของเสียเพิ่ม 3 ชิ้น ถูกกักกันทั้งหมด",
            verified: true,
          },
        ],
      },
      d4: {
        occurrence: {
          problem: "ทำไมแนวเชื่อมจึงเกิดรอยร้าว",
          whys: [
            "กระแสเชื่อมต่ำกว่าสเปก ทำให้ penetration ไม่พอ",
            "พนักงานปรับกระแสเชื่อมตามความรู้สึก ไม่ได้ตรวจกับ WPS",
            "ไม่มี gauges ตรวจสอบกระแสที่สถานีเชื่อม",
            "Procedure ไม่กำหนดให้ตรวจสอบกระแสทุกต้นกะ",
            "ระบบควบคุมพารามิเตอร์การเชื่อมไม่มีอยู่ใน Control Plan",
          ],
          rootCause:
            "Control Plan และ WI ไม่ได้กำหนดการตรวจสอบกระแสเชื่อมรายกะ และสถานีไม่มีเครื่องวัดกระแส ทำให้ตั้งค่าต่ำกว่าสเปกได้",
        },
        escape: {
          problem: "ทำไมของเสียจึงหลุดถึงลูกค้า",
          whys: [
            "รอยร้าวด้านในมองไม่เห็นจากมุมตรวจปกติ",
            "จุดตรวจ Final Inspection ไม่มีกระจกหรือกล้องส่องแนวเชื่อมด้านใน",
            "มาตรฐานการตรวจไม่ได้ระบุให้ตรวจแนวเชื่อมด้านใน",
            "FMEA ไม่ได้ประเมินโหมดความล้มเหลวของการมองไม่เห็น",
            "การทบทวน PFMEA ไม่ได้ทำเมื่อเปลี่ยน layout สถานี",
          ],
          rootCause:
            "มาตรฐานการตรวจและ PFMEA ไม่ครอบคลุมการตรวจแนวเชื่อมด้านใน และไม่มีการทบทวนเมื่อเปลี่ยน layout",
        },
        evidence:
          "ผลทดสอบแรงดึง 42 ชิ้นไม่ผ่าน (ค่าเฉลี่ย 3.1 kN เทียบสเปก ≥ 4.5 kN), ภาพถ่ายรอยร้าว, บันทึกกระแสเชื่อมย้อนหลัง 3 วัน, ผลทดลองเชื่อมด้วยกระแส 110A พบรอยร้าว 100%",
      },
      d5: {
        actions: [
          {
            id: "p1",
            rootCauseRef: "Occurrence: ไม่มีการตรวจสอบกระแสเชื่อม",
            action: "ติดตั้ง welding current monitor พร้อม interlock และกำหนดตรวจสอบทุกล็อต",
            owner: "ณัฐพงษ์ แก้วมณี",
            dueDate: addDaysISO(-30),
            testPlan: "ทดลอง تولید 3 ล็อต ตรวจกระแสทุกชิ้น และสุ่มทดสอบแรงดึง 30 ชิ้น/ล็อต",
            status: "done",
          },
          {
            id: "p2",
            rootCauseRef: "Escape: มาตรฐานการตรวจไม่ครอบคลุมแนวเชื่อมด้านใน",
            action: "ติดตั้งกระจกส่องตรวจและเพิ่มขั้นตอนตรวจแนวเชื่อมด้านในใน WI พร้อมอบรม inspector",
            owner: "สมชาย วัฒนกิจ",
            dueDate: addDaysISO(-32),
            testPlan: "ทำ MSA ด้วยชิ้นงาน NG 50 ชิ้น ต้องตรวจพบ ≥ 95%",
            status: "done",
          },
        ],
      },
      d6: {
        implementationDate: addDaysISO(-33),
        beforeResult: "อัตราของเสียจากรอยร้าว 0.84% (42/5,000 ชิ้น) ในล็อตก่อนแก้ไข",
        afterResult: "อัตราของเสีย 0.00% (0/6,000 ชิ้น) ต่อเนื่อง 3 ล็อตหลังแก้ไข",
        validationStatus: "validated",
        validationNotes:
          "ทดสอบแรงดึง 90 ชิ้นผ่านทั้งหมด ค่าเฉลี่ย 5.2 kN และ MSA ตรวจพบ NG 49/50 ชิ้น (98%)",
      },
      d7: {
        documents: [
          { id: "doc1", docType: "Control Plan", docNo: "CP-WLD-014", revision: "Rev.05", owner: "สมชาย วัฒนกิจ", updated: true, note: "เพิ่มจุดตรวจกระแสเชื่อมและความถี่รายล็อต" },
          { id: "doc2", docType: "PFMEA", docNo: "FMEA-WLD-014", revision: "Rev.04", owner: "ณัฐพงษ์ แก้วมณี", updated: true, note: "เพิ่มโหมดความล้มเหลวของกระแสเชื่อมต่ำ" },
          { id: "doc3", docType: "Work Instruction (WI)", docNo: "WI-WLD-031", revision: "Rev.03", owner: "อรทัย บุญมี", updated: true, note: "เพิ่มขั้นตอนตรวจแนวเชื่อมด้านในด้วยกระจก" },
        ],
        otherActions:
          "อบรมพนักงานเชื่อม 12 คน และ inspector 6 คน เมื่อ 20 มี.ค. 2026 พร้อมทดสอบทักษะผ่าน 100%",
      },
      d8: {
        summary:
          "ปัญหาลดลงเหลือ 0% ต่อเนื่อง 3 ล็อต ลูกค้ายอมรับผลการแก้ไขและปิด SCAR เมื่อ 5 เม.ย. 2026",
        lessonsLearned:
          "ควรมีระบบตรวจสอบพารามิเตอร์สำคัญแบบ real-time และทบทวน PFMEA ทุกครั้งที่มีการเปลี่ยน layout หรือเครื่องจักร",
        approval: {
          approverName: "วิภา ศรีทอง",
          decision: "approved",
          comment: "ข้อมูลครบถ้วน ผลทวนสอบน่าเชื่อถือ อนุมัติปิดรายงาน",
          closureDate: addDaysISO(-35),
          approvedAt: new Date().toISOString(),
        },
      },
      attachments: [
        {
          id: "att-mock-1",
          step: "D2",
          name: "defect-photo.svg",
          size: 18_400,
          type: "image/svg+xml",
          url: photoSvg,
          uploadedAt: new Date().toISOString(),
        },
      ],
    },
    48,
  );
  r1.closedAt = addDaysISO(-35);

  const r2 = makeMockReport(
    "8D-2026-002",
    {
      header: {
        title: "สีผิวชิ้นงานเป็นเม็ด (Orange Peel) บริเวณฝากระโปรงหน้า",
        customer: "Honda Trading",
        partName: "Hood Panel",
        partNo: "HDP-2210",
        lotNo: "LOT-2605-088",
        lineProcess: "Line B / Paint Booth 2",
        defectQty: 120,
        inspectedQty: 2400,
        owner: "ปิยะดา จันทร์เพ็ญ",
        department: "Quality",
        dueDate: addDaysISO(-2),
        severity: "medium",
        status: "pending_approval",
      },
      d0: {
        symptom: "ผิวสีไม่เรียบเป็นเม็ดคล้ายเปลือกส้มบริเวณขอบฝากระโปรง ตรวจพบหลังอบสี",
        severity: "medium",
        urgency: "ลูกค้าต้องการของส่งภายในสัปดาห์หน้า และขอแผนแก้ไขก่อนอนุมัติรับของ",
        initialAction: "กักกันล็อตที่พบ, คัดแยกด้วยสายตา 100%, และหยุดเดินสีสูตรใหม่ชั่วคราว",
      },
      d1: {
        team: [
          { id: "b1", name: "ปิยะดา จันทร์เพ็ญ", role: "Team Leader", department: "Quality", responsibility: "ประสานงานและสรุปรายงาน 8D" },
          { id: "b2", name: "ธนกร ภูษา", role: "Engineering", department: "Paint Engineering", responsibility: "ตรวจสอบพารามิเตอร์ห้องพ่นสี" },
          { id: "b3", name: "มานะ ทองสุข", role: "Production", department: "Production", responsibility: "ปรับตั้งเกมสเปรย์และตรวจสอบหัวพ่น" },
        ],
      },
      d2: {
        what: "ผิวสีเป็นเม็ด (Orange Peel) ระดับRa 2.8 μm สูงกว่าสเปก 1.5 μm",
        where: "Line B ห้องพ่นสี 2 บริเวณขอบฝากระโปรงหน้า",
        when: "เริ่มพบหลังเปลี่ยนผู้จำหน่ายสีเมื่อ 2 พ.ค. 2026",
        whyNot: "ตรวจพบช้าเพราะการสุ่มตรวจผิวทำเฉพาะกลางชิ้นงาน",
        who: "ทีม QC ปลายไลน์และลูกค้าปลายทาง",
        how: "120 ชิ้น จาก 2,400 ชิ้น (5%) ในล็อต LOT-2605-088",
        howMuch: "ของเสีย 120 ชิ้น มูลค่า 168,000 บาท และค่าทำสีใหม่ 45,000 บาท",
        problemStatement:
          "ผิวสีฝากระโปรงหน้าเกิด Orange Peel 5% ในล็อต LOT-2605-088 หลังเปลี่ยนผู้จำหน่ายสี โดยวัดความเรียบได้ 2.8 μm เทียบสเปก 1.5 μm",
      },
      d3: {
        actions: [
          {
            id: "b-c1",
            location: "คลัง FG และห้องพ่นสี 2",
            method: "กักกันสีล็อตใหม่ทั้งหมดและคัดแยก 100% ด้วยเครื่องวัดความเรียบ",
            responsible: "มานะ ทองสุข",
            startDate: addDaysISO(-6),
            verification: "คัดแยก 2,400 ชิ้น คัดออก 120 ชิ้น และยืนยันยอดคงเหลือครบ",
            verified: true,
          },
        ],
      },
      d4: {
        occurrence: {
          problem: "ทำไมผิวสีจึงเป็นเม็ด",
          whys: [
            "ความหนืดสีสูงกว่าช่วงที่กำหนด",
            "ตัวทำละลายระเหยเร็วในห้องพ่นที่อุณหภูมิสูง",
            "ไม่ได้ปรับสูตรตามอุณหภูมิห้อง",
            "ข้อกำหนดผู้จำหน่ายสีไม่ได้ระบุช่วงอุณหภูมิใช้งาน",
            "การอนุมัติเปลี่ยนผู้จำหน่ายไม่ได้ประเมินพารามิเตอร์กระบวนการ",
          ],
          rootCause:
            "สีจากผู้จำหน่ายใหม่มีความหนืดสูงกว่าเดิม และไม่มีข้อกำหนดการปรับสูตรตามอุณหภูมิห้องพ่น",
        },
        escape: {
          problem: "ทำไมของเสียจึงหลุดถึงลูกค้า",
          whys: [
            "การสุ่มตรวจผิวไม่ได้ตรวจขอบชิ้นงาน",
            "จุดตรวจไม่มีเครื่องวัดความเรียบ",
            "มาตรฐานการตรวจระบุเฉพาะการตรวจด้วยสายตากลางชิ้น",
          ],
          rootCause:
            "มาตรฐานการตรวจผิวไม่ครอบคลุมขอบชิ้นงานและไม่มีเครื่องมือวัดเชิงปริมาณ",
        },
        evidence:
          "ผลวัดความเรียบ 30 ชิ้น (เฉลี่ย 2.8 μm), ใบรับรองสีล็อตใหม่, บันทึกอุณหภูมิห้องพ่น",
      },
      d5: {
        actions: [
          {
            id: "b-p1",
            rootCauseRef: "Occurrence: ความหนืดสีสูงกว่าสเปก",
            action: "เพิ่มขั้นตอนวัดความหนืดก่อนใช้งานและปรับตามตารางอุณหภูมิ",
            owner: "ธนกร ภูษา",
            dueDate: addDaysISO(-3),
            testPlan: "ทดลองพ่น 200 ชิ้น วัดความเรียบทุก 20 ชิ้น ต้องผ่าน ≥ 95%",
            status: "done",
          },
          {
            id: "b-p2",
            rootCauseRef: "Escape: มาตรฐานตรวจผิวไม่ครอบคลุม",
            action: "เพิ่มจุดตรวจขอบชิ้นงานและใช้เครื่องวัดความเรียบแบบพกพา",
            owner: "ปิยะดา จันทร์เพ็ญ",
            dueDate: addDaysISO(-1),
            testPlan: "MSA กับชิ้นงาน NG 30 ชิ้น ต้องตรวจพบ ≥ 90%",
            status: "done",
          },
        ],
      },
      d6: {
        implementationDate: addDaysISO(-4),
        beforeResult: "Orange Peel 5.0% (120/2,400) และความเรียบเฉลี่ย 2.8 μm",
        afterResult: "Orange Peel 0.4% (10/2,400) และความเรียบเฉลี่ย 1.3 μm",
        validationStatus: "validated",
        validationNotes: "ติดตาม 3 ล็อต ผลคงที่ ผ่านสเปก และลูกค้ายอมรับตัวอย่าง",
      },
      d7: {
        documents: [
          { id: "b-doc1", docType: "Control Plan", docNo: "CP-PNT-006", revision: "Rev.07", owner: "ปิยะดา จันทร์เพ็ญ", updated: true, note: "เพิ่มการวัดความหนืดสีและความเรียบทุกล็อต" },
          { id: "b-doc2", docType: "มาตรฐานการตรวจสอบ", docNo: "QI-PNT-012", revision: "Rev.02", owner: "ปิยะดา จันทร์เพ็ญ", updated: true, note: "กำหนดตรวจขอบชิ้นงานด้วยเครื่องวัด" },
        ],
        otherActions: "อบรมพนักงานพ่นสี 8 คนเรื่องการปรับความหนืดตามอุณหภูมิ",
      },
      d8: {
        summary: "อัตราของเสียลดจาก 5% เหลือ 0.4% และผ่านการยอมรับตัวอย่างจากลูกค้า",
        lessonsLearned:
          "การเปลี่ยนผู้จำหน่ายวัตถุดิบต้องประเมินพารามิเตอร์กระบวนการและทดลองก่อนใช้งานเต็มรูปแบบ",
        approval: {
          approverName: "วิภา ศรีทอง",
          decision: "pending",
          comment: "รอผลยืนยันจากลูกค้าปลายทางก่อนปิดรายงาน",
          closureDate: "",
        },
      },
    },
    16,
  );
  r2.submittedAt = addDaysISO(-3);

  const r3 = makeMockReport(
    "8D-2026-003",
    {
      header: {
        title: "ขนาดรูเจาะเกินพิกัด (Out of Tolerance) ชิ้นงาน Housing",
        customer: "Denso Thailand",
        partName: "Sensor Housing",
        partNo: "SH-7781",
        lotNo: "LOT-2405-119",
        lineProcess: "Line C / CNC Drilling",
        defectQty: 18,
        inspectedQty: 1200,
        owner: "ณัฐพงษ์ แก้วมณี",
        department: "Engineering",
        dueDate: addDaysISO(6),
        severity: "high",
        status: "in_progress",
      },
      d0: {
        symptom: "เส้นผ่านศูนย์กลางรูเกินพิกัด +0.08 mm (สเปก 10.00 ± 0.05 mm)",
        severity: "high",
        urgency: "เสี่ยงต่อการประกอบไม่ได้ที่สายลูกค้า ต้องแก้ไขก่อนล็อตถัดไป",
        initialAction: "หยุดเครื่อง CNC-03 ชั่วคราวและกักกันล็อตที่ผลิตวันเดียวกัน",
      },
      d1: {
        team: [
          { id: "c1", name: "ณัฐพงษ์ แก้วมณี", role: "Team Leader", department: "Engineering", responsibility: "วิเคราะห์พารามิเตอร์เครื่องจักร" },
          { id: "c2", name: "สุรีย์พร กลิ่นหอม", role: "Quality", department: "Quality", responsibility: "ตรวจวัดและวิเคราะห์ข้อมูล Cpk" },
          { id: "c3", name: "ทวีศักดิ์ นาคทอง", role: "Production", department: "Production", responsibility: "ตรวจสอบการตั้งเครื่องและดอกสว่าน" },
        ],
      },
      d2: {
        what: "รูเจาะมีขนาด 10.08 mm เกินพิกัดบน 10.05 mm",
        where: "Line C เครื่อง CNC-03 สถานีเจาะรู 2",
        when: "ตรวจพบในการสุ่มตรวจ 5 ชิ้น เมื่อ 18 พ.ค. 2026",
        whyNot: "การตรวจครั้งก่อนวัดเฉพาะชิ้นแรกของล็อต",
        who: "พนักงานตรวจสอบขั้นสุดท้าย",
        how: "18 ชิ้นจาก 1,200 ชิ้น (1.5%)",
        howMuch: "มูลค่าของเสีย 54,000 บาท เสี่ยงค่าปรับส่งล่าช้า 20,000 บาท",
        problemStatement:
          "รูเจาะ Housing มีขนาดเกินพิกัด 1.5% ในล็อต LOT-2405-119 จากดอกสว่านสึกก่อนกำหนด",
      },
      d3: {
        actions: [
          {
            id: "c-c1",
            location: "เครื่อง CNC-03 และ WIP",
            method: "กักกันชิ้นงานทั้งหมดที่ผลิตหลังเปลี่ยนดอกสว่านครั้งล่าสุด",
            responsible: "ทวีศักดิ์ นาคทอง",
            startDate: addDaysISO(-3),
            verification: "ตรวจวัด 100% ด้วย CMM พบของเสีย 18 ชิ้น ถูกกักกันครบ",
            verified: true,
          },
        ],
      },
      d4: {
        occurrence: {
          problem: "ทำไมขนาดรูจึงเกินพิกัด",
          whys: [
            "ดอกสว่านสึกเร็วกว่าที่คาด",
            "ไม่ได้เปลี่ยนดอกสว่านตามจำนวนชิ้นที่กำหนด",
            "ไม่มีระบบนับจำนวนชิ้นต่อดอกสว่าน",
          ],
          rootCause: "ไม่มีระบบนับจำนวนชิ้นต่อดอกสว่านและไม่ได้กำหนดอายุการใช้งาน",
        },
        escape: {
          problem: "ทำไมของเสียจึงหลุด",
          whys: [
            "สุ่มตรวจเพียงชิ้นแรกของล็อต",
            "SPC ยังไม่ได้ตั้งค่า control limit สำหรับขนาดรู",
          ],
          rootCause: "แผนสุ่มตรวจและ SPC ไม่ครอบคลุมขนาดรู",
        },
        evidence: "ผลวัด CMM 18 ชิ้น, ประวัติการเปลี่ยนดอกสว่าน, กราฟ SPC ย้อนหลัง",
      },
      d5: {
        actions: [
          {
            id: "c-p1",
            rootCauseRef: "Occurrence: ไม่มีระบบนับจำนวนชิ้นต่อดอกสว่าน",
            action: "ติดตั้งตัวนับชิ้นอัตโนมัติและกำหนดเปลี่ยนดอกสว่านทุก 800 ชิ้น",
            owner: "ณัฐพงษ์ แก้วมณี",
            dueDate: addDaysISO(3),
            testPlan: "ทดลอง 3 ล็อต วัดขนาดทุก 50 ชิ้น",
            status: "in_progress",
          },
          {
            id: "c-p2",
            rootCauseRef: "Escape: แผนสุ่มตรวจไม่ครอบคลุม",
            action: "ปรับแผนสุ่มตรวจเป็น 5 ชิ้น/ชั่วโมง และตั้ง SPC ขนาดรู",
            owner: "สุรีย์พร กลิ่นหอม",
            dueDate: addDaysISO(2),
            testPlan: "ทวนสอบแผนใหม่ 1 สัปดาห์",
            status: "planned",
          },
        ],
      },
      d6: {
        implementationDate: "",
        beforeResult: "ขนาดเฉลี่ย 10.06 mm, Cpk 0.82",
        afterResult: "",
        validationStatus: "pending",
        validationNotes: "อยู่ระหว่างทดลอง 3 ล็อต",
      },
      d7: { documents: [] },
      d8: { summary: "", lessonsLearned: "" },
    },
    9,
  );

  const r4 = makeMockReport(
    "8D-2026-004",
    {
      header: {
        title: "ชิ้นงานเสียหายจาก ESD ระหว่างการประกอบ",
        customer: "Sony Semiconductor",
        partName: "Controller PCB",
        partNo: "PCB-X920",
        lotNo: "LOT-2506-004",
        lineProcess: "Line D / SMT Assembly",
        defectQty: 35,
        inspectedQty: 3000,
        owner: "สุรีย์พร กลิ่นหอม",
        department: "Quality",
        dueDate: addDaysISO(-5),
        severity: "critical",
        status: "in_progress",
      },
      d0: {
        symptom: "พบ IC บน PCB เสียหายหลังประกอบ สงสัยจากไฟฟ้าสถิตย์",
        severity: "critical",
        urgency: "ลูกค้ากำหนดให้ส่งผลวิเคราะห์ภายใน 7 วัน",
        initialAction: "กักกันล็อต 2506-004 และตรวจสอบสายรัดข้อมือ ESD ทุกสถานี",
      },
      d1: {
        team: [
          { id: "d1", name: "สุรีย์พร กลิ่นหอม", role: "Team Leader", department: "Quality", responsibility: "ประสานงานและวิเคราะห์ข้อมูล" },
          { id: "d2", name: "กิตติศักดิ์ พูลผล", role: "Engineering", department: "Process Engineering", responsibility: "ตรวจสอบอุปกรณ์ ESD" },
          { id: "d3", name: "นภาพร ใจดี", role: "Production", department: "Production", responsibility: "ควบคุมการปฏิบัติงานหน้างาน" },
        ],
      },
      d2: {
        what: "IC บน PCB ทำงานผิดปกติหลังประกอบ อัตรา 1.17%",
        where: "Line D สถานีประกอบมือ 4 และ 5",
        when: "เริ่มพบหลังเปลี่ยนชุดสายรัดข้อมือ ESD รุ่นใหม่",
        whyNot: "การตรวจ ESD ประจำวันบันทึกผลแต่ไม่ตรวจสอบค่าความต้านทานจริง",
        who: "ทีมทดสอบปลายไลน์",
        how: "35 ชิ้นจาก 3,000 ชิ้น",
        howMuch: "มูลค่า 210,000 บาท และความเสี่ยงต่อความเชื่อมั่นลูกค้า",
        problemStatement:
          "PCB 1.17% เสียหายจาก ESD หลังเปลี่ยนสายรัดข้อมือรุ่นใหม่ และการตรวจสอบประจำวันไม่ได้วัดค่าจริง",
      },
      d3: {
        actions: [
          {
            id: "d-c1",
            location: "Line D ทั้งไลน์",
            method: "กักกันและคัดแยก PCB 100% ด้วยเครื่องทดสอบฟังก์ชัน",
            responsible: "นภาพร ใจดี",
            startDate: addDaysISO(-6),
            verification: "คัดแยก 3,000 ชิ้น พบของเสีย 35 ชิ้น",
            verified: true,
          },
        ],
      },
      d4: {
        occurrence: {
          problem: "ทำไม PCB จึงเสียหาย",
          whys: [
            "เกิด discharge ที่สถานีประกอบมือ",
            "สายรัดข้อมือรุ่นใหม่มีความต้านทานสูงเกินไป",
            "ไม่ได้ตรวจวัดค่าความต้านทานก่อนใช้งาน",
            "ขั้นตอนรับเข้าอุปกรณ์ ESD ไม่มีการสุ่มวัด",
          ],
          rootCause: "ขั้นตอนรับเข้าอุปกรณ์ ESD ไม่มีการวัดค่าความต้านทานตามมาตรฐาน ANSI/ESD S20.20",
        },
        escape: {
          problem: "ทำไมของเสียจึงหลุด",
          whys: [
            "การทดสอบปลายไลน์สุ่มเพียง 10%",
            "อาการเสียแสดงเฉพาะเมื่อใช้งานต่อเนื่อง",
          ],
          rootCause: "แผนทดสอบปลายไลน์ไม่ครอบคลุมความเสียหายจาก ESD",
        },
        evidence: "ผลวัดความต้านทานสายรัดข้อมือ, บันทึก ESD audit, ผลทดสอบ IC",
      },
      d5: {
        actions: [
          {
            id: "d-p1",
            rootCauseRef: "Occurrence: ไม่มีการวัดค่าอุปกรณ์ ESD",
            action: "เพิ่มการวัดสายรัดข้อมือและพื้นสัมผัสทุกวันพร้อมบันทึกในระบบ",
            owner: "กิตติศักดิ์ พูลผล",
            dueDate: addDaysISO(-1),
            testPlan: "ตรวจ 30 จุด/วัน เป็นเวลา 2 สัปดาห์",
            status: "in_progress",
          },
        ],
      },
      d6: {
        implementationDate: addDaysISO(-2),
        beforeResult: "อัตราเสียจาก ESD 1.17%",
        afterResult: "อยู่ระหว่างเก็บข้อมูล",
        validationStatus: "pending",
        validationNotes: "ติดตามผล 2 สัปดาห์",
      },
      d7: { documents: [] },
      d8: { summary: "", lessonsLearned: "" },
    },
    7,
  );

  const r5 = makeMockReport(
    "8D-2026-005",
    {
      header: {
        title: "ฉลากสินค้าผิดรุ่น (Label Mismatch) บนกล่องบรรจุ",
        customer: "Panasonic Solutions",
        partName: "Power Module",
        partNo: "PM-3320",
        lotNo: "LOT-2606-021",
        lineProcess: "Packing Line",
        defectQty: 6,
        inspectedQty: 600,
        owner: "มานะ ทองสุข",
        department: "Supply Chain",
        dueDate: addDaysISO(10),
        severity: "medium",
        status: "draft",
      },
      d0: {
        symptom: "ฉลากบนกล่องระบุรุ่น PM-3320 แต่สินค้าภายในเป็น PM-3321",
        severity: "medium",
        urgency: "",
        initialAction: "กักกันกล่องที่เหลือและตรวจสอบย้อนหลัง 3 ล็อต",
      },
      d1: {
        team: [
          { id: "e1", name: "มานะ ทองสุข", role: "Team Leader", department: "Supply Chain", responsibility: "ตรวจสอบกระบวนการบรรจุ" },
          { id: "e2", name: "รัชนี กรรณิกา", role: "Quality", department: "Quality", responsibility: "ตรวจสอบบันทึกการตรวจ" },
        ],
      },
      d2: { what: "", where: "", when: "", whyNot: "", who: "", how: "", howMuch: "", problemStatement: "" },
      d3: { actions: [] },
      d4: {
        occurrence: { problem: "", whys: ["", "", "", "", ""], rootCause: "" },
        escape: { problem: "", whys: ["", "", "", "", ""], rootCause: "" },
        evidence: "",
      },
      d5: { actions: [] },
      d6: { implementationDate: "", beforeResult: "", afterResult: "", validationStatus: "pending", validationNotes: "" },
      d7: { documents: [] },
      d8: { summary: "", lessonsLearned: "" },
    },
    2,
  );

  const r6 = makeMockReport(
    "8D-2026-006",
    {
      header: {
        title: "ชิ้นงานประกอบขาดสกรูยึด 2 ตัว (Missing Screw)",
        customer: "Internal",
        partName: "Motor Assembly",
        partNo: "MA-1102",
        lotNo: "LOT-2604-078",
        lineProcess: "Line A / Assembly Station 6",
        defectQty: 9,
        inspectedQty: 800,
        owner: "อรทัย บุญมี",
        department: "Production",
        dueDate: addDaysISO(-9),
        severity: "high",
        status: "in_progress",
      },
      d0: {
        symptom: "ตรวจพบชิ้นงานที่ขาดสกรูยึดฝาครอบ 2 ตัวหลังประกอบเสร็จ",
        severity: "high",
        urgency: "อาจทำให้ฝาครอบหลุดระหว่างใช้งาน ต้องคัดแยกก่อนส่งมอบ",
        initialAction: "กักกันล็อตและคัดแยก 100% ทุกสถานีประกอบ",
      },
      d1: {
        team: [
          { id: "f1", name: "อรทัย บุญมี", role: "Team Leader", department: "Production", responsibility: "ตรวจสอบขั้นตอนประกอบ" },
          { id: "f2", name: "พรเทพ สุขสม", role: "Engineering", department: "Engineering", responsibility: "ออกแบบ poka-yoke" },
          { id: "f3", name: "รัชนี กรรณิกา", role: "Quality", department: "Quality", responsibility: "ทวนสอบผลการคัดแยก" },
        ],
      },
      d2: {
        what: "ขาดสกรูยึดฝาครอบ M4 จำนวน 2 ตัวต่อชิ้น",
        where: "Line A สถานีประกอบ 6",
        when: "พบเมื่อ 14 เม.ย. 2026 ในกะเช้า",
        whyNot: "จุดตรวจปลายไลน์ไม่ได้ตรวจแรงขันสกรู",
        who: "พนักงานประกอบและ QC ปลายไลน์",
        how: "9 ชิ้นจาก 800 ชิ้น (1.1%)",
        howMuch: "มูลค่า 27,000 บาท และความเสี่ยงต่อการเรียกคืน",
        problemStatement: "ชิ้นงาน Motor Assembly ขาดสกรูยึด 1.1% ในล็อต LOT-2604-078 จากระบบป้อนสกรูติดขัด",
      },
      d3: {
        actions: [
          {
            id: "f-c1",
            location: "คลัง FG",
            method: "คัดแยก 100% ด้วยการตรวจแรงขันและน้ำหนักชิ้นงาน",
            responsible: "รัชนี กรรณิกา",
            startDate: addDaysISO(-10),
            verification: "คัดแยก 800 ชิ้น พบของเสีย 9 ชิ้น",
            verified: true,
          },
        ],
      },
      d4: {
        occurrence: {
          problem: "ทำไมสกรูจึงขาด",
          whys: [
            "เครื่องป้อนสกรูติดขัดเป็นระยะ",
            "ไม่มีเซนเซอร์ตรวจว่าสกรูถูกป้อนครบ",
            "ระบบไม่หยุดเมื่อป้อนสกรูไม่ครบ",
          ],
          rootCause: "เครื่องป้อนสกรูไม่มีเซนเซอร์ตรวจจำนวนและไม่มีระบบหยุดอัตโนมัติ",
        },
        escape: {
          problem: "ทำไมของเสียจึงหลุด",
          whys: [
            "จุดตรวจปลายไลน์ตรวจเพียงภาพลักษณ์ภายนอก",
            "ไม่มีขั้นตอนตรวจแรงขัน",
          ],
          rootCause: "มาตรฐานการตรวจปลายไลน์ไม่รวมการตรวจแรงขันสกรู",
        },
        evidence: "ภาพถ่ายชิ้นงาน NG, ประวัติการซ่อมเครื่องป้อนสกรู, ผลตรวจแรงขัน",
      },
      d5: {
        actions: [
          {
            id: "f-p1",
            rootCauseRef: "Occurrence: เครื่องป้อนสกรูไม่มีเซนเซอร์",
            action: "ติดตั้งเซนเซอร์นับสกรูและระบบหยุดอัตโนมัติเมื่อป้อนไม่ครบ",
            owner: "พรเทพ สุขสม",
            dueDate: addDaysISO(-2),
            testPlan: "ทดลอง 1,000 ชิ้น ต้องตรวจจับได้ 100%",
            status: "in_progress",
          },
        ],
      },
      d6: {
        implementationDate: "",
        beforeResult: "ของเสีย 1.1% (9/800)",
        afterResult: "",
        validationStatus: "pending",
        validationNotes: "รอติดตั้งเซนเซอร์",
      },
      d7: { documents: [] },
      d8: { summary: "", lessonsLearned: "" },
    },
    12,
  );

  const r7 = makeMockReport(
    "8D-2026-007",
    {
      header: {
        title: "บรรจุภัณฑ์เสียหายระหว่างขนส่ง (Packaging Damage)",
        customer: "Toyota Motor",
        partName: "Radiator Core",
        partNo: "RC-5510",
        lotNo: "LOT-2606-033",
        lineProcess: "Packing / Logistics",
        defectQty: 24,
        inspectedQty: 1200,
        owner: "รัชนี กรรณิกา",
        department: "Warehouse",
        dueDate: addDaysISO(-1),
        severity: "medium",
        status: "pending_approval",
      },
      d0: {
        symptom: "มุมกล่องบุบและชิ้นงานมีรอยขีดข่วนหลังขนส่งถึงลูกค้า",
        severity: "medium",
        urgency: "ลูกค้าขอเปลี่ยนของและกำหนดแผนป้องกันภายใน 2 สัปดาห์",
        initialAction: "เปลี่ยนบรรจุภัณฑ์ใหม่สำหรับล็อตถัดไปและขอภาพจากลูกค้า",
      },
      d1: {
        team: [
          { id: "g1", name: "รัชนี กรรณิกา", role: "Team Leader", department: "Warehouse", responsibility: "ตรวจสอบการจัดเรียงและขนส่ง" },
          { id: "g2", name: "ทวีศักดิ์ นาคทอง", role: "Production", department: "Packing", responsibility: "ปรับปรุงขั้นตอนบรรจุ" },
        ],
      },
      d2: {
        what: "มุมกล่องบุบ 24 กล่อง และชิ้นงานมีรอยขีดข่วน 6 ชิ้น",
        where: "เส้นทางขนส่ง กรุงเทพฯ - ระยอง และคลังลูกค้า",
        when: "แจ้งโดยลูกค้าเมื่อ 5 มิ.ย. 2026",
        whyNot: "ไม่มี SOP การจัดเรียงบนรถและไม่ได้ทดสอบ ISTA",
        who: "ทีมโลจิสติกส์และลูกค้า",
        how: "24 กล่องจาก 1,200 กล่อง (2%)",
        howMuch: "ค่าชดเชย 36,000 บาท และค่าขนส่งด่วน 12,000 บาท",
        problemStatement:
          "บรรจุภัณฑ์ Radiator Core เสียหาย 2% ระหว่างขนส่ง เนื่องจากไม่มี SOP การจัดเรียงและไม่ได้ทดสอบมาตรฐาน ISTA",
      },
      d3: {
        actions: [
          {
            id: "g-c1",
            location: "คลังสินค้า",
            method: "ตรวจสภาพบรรจุภัณฑ์ 100% ก่อนโหลด",
            responsible: "รัชนี กรรณิกา",
            startDate: addDaysISO(-8),
            verification: "ตรวจ 1,200 กล่อง พบกล่องบุบก่อนส่ง 5 กล่อง",
            verified: true,
          },
        ],
      },
      d4: {
        occurrence: {
          problem: "ทำไมบรรจุภัณฑ์จึงเสียหาย",
          whys: [
            "กล่องวางซ้อนสูงเกินกำหนด",
            "ไม่มีข้อกำหนดการจัดเรียงบนรถ",
            "ไม่ได้ทดสอบความแข็งแรงของบรรจุภัณฑ์",
          ],
          rootCause: "ไม่มี SOP การจัดเรียงและไม่ได้ทดสอบ ISTA 3A สำหรับเส้นทางขนส่ง",
        },
        escape: {
          problem: "ทำไมของเสียจึงหลุด",
          whys: [
            "การตรวจก่อนโหลดตรวจเพียงจำนวน",
            "ไม่มีเกณฑ์ตรวจสภาพกล่อง",
          ],
          rootCause: "เกณฑ์ตรวจรับก่อนโหลดไม่รวมการตรวจสภาพบรรจุภัณฑ์",
        },
        evidence: "ภาพถ่ายจากลูกค้า, บันทึกการโหลด, ผลทดสอบ ISTA",
      },
      d5: {
        actions: [
          {
            id: "g-p1",
            rootCauseRef: "Occurrence: ไม่มี SOP การจัดเรียง",
            action: "จัดทำ SOP การจัดเรียงและทดสอบ ISTA 3A พร้อมเปลี่ยนวัสดุกันกระแทก",
            owner: "ทวีศักดิ์ นาคทอง",
            dueDate: addDaysISO(-2),
            testPlan: "ทดสอบ ISTA 3A 1 ครั้ง และติดตามการขนส่ง 5 เที่ยว",
            status: "done",
          },
        ],
      },
      d6: {
        implementationDate: addDaysISO(-4),
        beforeResult: "ความเสียหาย 2% (24/1,200)",
        afterResult: "ความเสียหาย 0.25% (3/1,200)",
        validationStatus: "validated",
        validationNotes: "ติดตาม 3 เที่ยวขนส่ง พบเสียหาย 3 กล่อง ลดลงอย่างมีนัยสำคัญ",
      },
      d7: {
        documents: [
          { id: "g-doc1", docType: "Standard Operating Procedure", docNo: "SOP-LOG-022", revision: "Rev.02", owner: "รัชนี กรรณิกา", updated: true, note: "กำหนดการจัดเรียงและความสูงซ้อนสูงสุด" },
        ],
        otherActions: "อบรมพนักงานคลัง 10 คนเรื่องการจัดเรียง",
      },
      d8: {
        summary: "ความเสียหายลดจาก 2% เหลือ 0.25% หลังใช้ SOP ใหม่",
        lessonsLearned: "ควรทดสอบบรรจุภัณฑ์ตามมาตรฐาน ISTA ทุกครั้งที่เปลี่ยนวัสดุหรือเส้นทางขนส่ง",
        approval: { approverName: "วิภา ศรีทอง", decision: "pending", comment: "", closureDate: "" },
      },
    },
    20,
  );
  r7.submittedAt = addDaysISO(-1);

  const r8 = makeMockReport(
    "8D-2026-008",
    {
      header: {
        title: "ชิ้นงานปะปนกันระหว่างรุ่น (Mixed Part)",
        customer: "Honda Trading",
        partName: "Clip Fastener",
        partNo: "CF-1108",
        lotNo: "LOT-2602-045",
        lineProcess: "Line B / Assembly",
        defectQty: 15,
        inspectedQty: 4000,
        owner: "ทวีศักดิ์ นาคทอง",
        department: "Production",
        dueDate: addDaysISO(-60),
        severity: "high",
        status: "closed",
      },
      d0: {
        symptom: "พบ Clip Fastener รุ่น CF-1109 ปะปนในกล่อง CF-1108",
        severity: "high",
        urgency: "ลูกค้าหยุดประกอบชั่วคราวและขอ 8D ภายใน 3 วัน",
        initialAction: "กักกันทุกกล่องในล็อตและคัดแยกด้วยสายตา 100%",
      },
      d1: {
        team: [
          { id: "h1", name: "ทวีศักดิ์ นาคทอง", role: "Team Leader", department: "Production", responsibility: "ควบคุมกระบวนการคัดแยก" },
          { id: "h2", name: "พรเทพ สุขสม", role: "Engineering", department: "Engineering", responsibility: "ออกแบบระบบป้องกันการปะปน" },
        ],
      },
      d2: {
        what: "ชิ้นงาน CF-1109 ปะปนในกล่อง CF-1108 จำนวน 15 ชิ้น",
        where: "Line B สถานีบรรจุ 2",
        when: "ลูกค้าแจ้งเมื่อ 20 ก.พ. 2026",
        whyNot: "จุดบรรจุใช้ถาดเดียวกันทั้งสองรุ่นและเปลี่ยนรุ่นโดยไม่เคลียร์ไลน์",
        who: "พนักงานบรรจุกะบ่าย",
        how: "15 ชิ้นจาก 4,000 ชิ้น (0.375%)",
        howMuch: "ค่าชดเชย 45,000 บาท และค่าคัดแยก 20,000 บาท",
        problemStatement:
          "ชิ้นงาน CF-1109 ปะปน 0.375% ในล็อต CF-1108 เพราะไม่มีการเคลียร์ไลน์เมื่อเปลี่ยนรุ่น",
      },
      d3: {
        actions: [
          {
            id: "h-c1",
            location: "คลัง FG",
            method: "คัดแยก 100% ด้วยการชั่งน้ำหนักและตรวจสายตา",
            responsible: "ทวีศักดิ์ นาคทอง",
            startDate: addDaysISO(-61),
            verification: "คัดแยก 4,000 ชิ้น พบปะปน 15 ชิ้น",
            verified: true,
          },
        ],
      },
      d4: {
        occurrence: {
          problem: "ทำไมชิ้นงานจึงปะปน",
          whys: [
            "ใช้ถาดบรรจุร่วมกันสองรุ่น",
            "ไม่มีการเคลียร์ไลน์เมื่อเปลี่ยนรุ่น",
            "ไม่มีขั้นตอน Line Clearance ใน WI",
          ],
          rootCause: "ไม่มีขั้นตอน Line Clearance และใช้ภาชนะร่วมกันโดยไม่แยกสี",
        },
        escape: {
          problem: "ทำไมของเสียจึงหลุด",
          whys: [
            "การตรวจปลายไลน์สุ่มเพียง 5%",
            "ไม่มีจุดตรวจน้ำหนัก",
          ],
          rootCause: "แผนสุ่มตรวจไม่ครอบคลุมการปะปนของรุ่น",
        },
        evidence: "ภาพถ่ายชิ้นงานปะปน, บันทึกการเปลี่ยนรุ่น, ผลชั่งน้ำหนัก",
      },
      d5: {
        actions: [
          {
            id: "h-p1",
            rootCauseRef: "Occurrence: ไม่มี Line Clearance",
            action: "เพิ่มขั้นตอน Line Clearance พร้อม checklist และแยกถาดตามรุ่นด้วยสี",
            owner: "พรเทพ สุขสม",
            dueDate: addDaysISO(-55),
            testPlan: "ตรวจสอบ checklist 20 ครั้งการเปลี่ยนรุ่น",
            status: "done",
          },
        ],
      },
      d6: {
        implementationDate: addDaysISO(-57),
        beforeResult: "พบการปะปน 0.375%",
        afterResult: "ไม่พบการปะปน 0 ครั้งใน 20 ครั้งการเปลี่ยนรุ่น",
        validationStatus: "validated",
        validationNotes: "ติดตาม 20 ครั้งการเปลี่ยนรุ่น ผ่านทุกครั้ง",
      },
      d7: {
        documents: [
          { id: "h-doc1", docType: "Work Instruction (WI)", docNo: "WI-ASM-044", revision: "Rev.06", owner: "ทวีศักดิ์ นาคทอง", updated: true, note: "เพิ่มขั้นตอน Line Clearance" },
          { id: "h-doc2", docType: "Control Plan", docNo: "CP-ASM-044", revision: "Rev.03", owner: "ทวีศักดิ์ นาคทอง", updated: true, note: "เพิ่มจุดตรวจน้ำหนัก" },
        ],
        otherActions: "จัดทำถาดสีแยกรุ่นและป้ายบ่งชี้ชัดเจน",
      },
      d8: {
        summary: "ไม่พบการปะปนอีกหลังใช้ Line Clearance และถาดแยกสี ลูกค้าปิด SCAR",
        lessonsLearned: "การเปลี่ยนรุ่นต้องมี Checklist และภาชนะแยกสี เพื่อป้องกันการปะปน",
        approval: {
          approverName: "วิภา ศรีทอง",
          decision: "approved",
          comment: "ผลทวนสอบครบถ้วน อนุมัติปิด",
          closureDate: addDaysISO(-50),
          approvedAt: new Date().toISOString(),
        },
      },
    },
    65,
  );
  r8.closedAt = addDaysISO(-50);

  const r9 = makeMockReport(
    "8D-2026-009",
    {
      header: {
        title: "ค่าแรงดันรั่วเกินกำหนดในชุดวาล์ว (Leak Test Fail)",
        customer: "Denso Thailand",
        partName: "Valve Body",
        partNo: "VB-9902",
        lotNo: "LOT-2606-050",
        lineProcess: "Line C / Leak Test",
        defectQty: 7,
        inspectedQty: 400,
        owner: "ปิยะดา จันทร์เพ็ญ",
        department: "Quality",
        dueDate: addDaysISO(18),
        severity: "medium",
        status: "draft",
      },
      d0: {
        symptom: "ผลทดสอบรั่ว 7 ชิ้น ค่าแรงดันลดลงเกิน 0.5 kPa ใน 30 วินาที",
        severity: "medium",
        urgency: "",
        initialAction: "",
      },
    },
    1,
  );

  const reports = [r1, r2, r3, r4, r5, r6, r7, r8, r9];
  // Preserve the base template shape reference so unused var is not flagged.
  void base;
  return reports;
}

export const seedReports = buildSeedReports();
