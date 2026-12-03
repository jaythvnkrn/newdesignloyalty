# myAIS Privilege — New Loyalty (Prototype)

ต้นแบบ UI หน้า **Home Privilege** และหน้าที่เกี่ยวข้องของแอป myAIS (iOS, iPhone 18 Pro · 402×874)
แนวคิด "Beyond Telco · Beyond Loyalty"

- **GitHub Pages (เปิดที่หน้า Home ทันที):** https://jaythvnkrn.github.io/newdesignloyalty/
- **ดูทุกหน้าจอพร้อมกัน:** https://jaythvnkrn.github.io/newdesignloyalty/screens.html
- บนมือถือแสดงเต็มจอ · กด Share → Add to Home Screen เพื่อเปิดแบบแอป (ไม่มีแถบเบราว์เซอร์)
- **Claude Design canvas:** https://claude.ai/artifact/DnjNQqcXL5NAQqwpyyMz5R

## เปิดเว็บด้วย GitHub Pages

1. Settings → Pages
2. Source: **Deploy from a branch** → Branch: **main** / **(root)** → Save
3. รอ 1–2 นาที แล้วเปิด https://jaythvnkrn.github.io/newdesignloyalty/

หมายเหตุ: repo แบบ Private ต้องใช้แพ็กเกจ GitHub Pro/Team จึงเปิด Pages ได้ ถ้าเป็นบัญชีฟรีต้องเปลี่ยน repo เป็น Public ก่อน

## หน้าจอ

| # | ไฟล์ | หน้าจอ |
|---|------|--------|
| 1 | `project/Main.dc.html` | Home Privilege: การ์ดลูกค้า, เมนูหลัก, Flash Deal, สำหรับคุณ, แบรนด์, แผนที่, สิทธิพิเศษที่น่าสนใจ (filter + sub-category), navbar พร้อมตะกร้า |
| 2 | `project/Scrolled.dc.html` | Home ตอนเลื่อนลง: sticky header ย่อ + navbar ย่อเหลือไอคอน |
| 3 | `project/Switcher.dc.html` | Bottom sheet สลับเบอร์ (5 เบอร์) |
| 4 | `project/TierBenefits.dc.html` | ระดับสมาชิก & สิทธิประโยชน์: บัตรสมาชิก + QR ขยาย, บริการ Serenade (Call Center, จอดรถ, Serenade Club, เลานจ์), นัดหมาย (สาขา/วัน/เวลา, เลื่อน/ยกเลิก), สิทธิ์คงเหลือ, แคมเปญ, เส้นทางสู่ Platinum+, เปรียบเทียบสิทธิ์ |
| 5 | `project/RewardDetail.dc.html` | รายละเอียดสิทธิพิเศษ (หน้าร้าน) — ปุ่ม แลกเลย / ซื้อเลย, คูปอง QR · Barcode · Code |
| 6 | `project/RewardDetailCart.dc.html` | รายละเอียดสิทธิพิเศษ (ออนไลน์) — ปุ่ม เพิ่มลงตะกร้า + แลกเลย |
| 7 | `project/Explore.dc.html` | สิทธิพิเศษ: หมวด/หมวดย่อย, ตัวกรอง, เรียงลำดับ (รวม เซเรเนด), คะแนนคงเหลือติดหัวหน้า, หัวใจไปที่รายการโปรด |
| 8 | `project/Search.dc.html` | ค้นหา: ค้นหาล่าสุด (ชิป), แบรนด์ยอดนิยม, คำแนะนำ, ผลลัพธ์, ไม่พบผลลัพธ์, โหลดไม่สำเร็จ |
| 9 | `project/MyRewards.dc.html` | คูปองของฉัน: คูปองแบบตั๋ว (รูปเต็ม) หรือแนวตั้ง 2 คอลัมน์ (Tweak `couponLayout`), ใกล้หมดอายุพร้อมนับถอยหลัง 24 ชม., พร้อมใช้/ใช้แล้ว/หมดอายุ |
| 10 | `project/Cart.dc.html` | ตะกร้า: หัวหน้าติดด้านบนเมื่อเลื่อน, จำนวน, สรุปการชำระ, คะแนนไม่พอ, ยืนยันชำระ, สั่งซื้อสำเร็จ |
| 11 | `project/History.dc.html` | ประวัติ: แท็บ คะแนน (ย้อนหลัง 3 เดือน) · คำสั่งซื้อ · รายการโปรด |
| 12 | `project/Favorites.dc.html` | รายการโปรด: สิทธิพิเศษที่บันทึกไว้, นำออก (เลิกทำได้), หน้าว่าง |
| 13 | `project/BundleDetail.dc.html` | ดีลสุดคุ้ม: ภาพรวมสองรางวัล, สิ่งที่ได้รับ, มูลค่าแยกรายการ, วิธีชำระเงิน, เพิ่มลงตะกร้า (ข้อมูลตัวอย่าง) |
| 14 | `project/TierSerenade.dc.html` | ระดับสมาชิก แบบลองโทนม่วง Serenade (เทียบกับหน้า 4) |

`project/canvas.json` คือตำแหน่งและชื่อของแต่ละ artboard บน canvas

## หมายเหตุ

- ไฟล์ `.dc.html` เป็นซอร์สของ Claude Design canvas ส่วน `project/support.js` คือตัวรันแบบ standalone ที่ทำให้เปิดบนเว็บทั่วไป (GitHub Pages) ได้ ต้องเปิดผ่านเว็บเซิร์ฟเวอร์ ไม่ใช่ดับเบิลคลิกไฟล์
- `index.html` พาไปหน้า Home Privilege ทันที · `screens.html` คือหน้ารวมทั้ง 6 หน้าจอ
- รูปในไฟล์อ้างอิงเป็น `/_blob/<id>` ที่โฮสต์บน canvas ส่วนสำเนารูปอยู่ในโฟลเดอร์ `assets/`:

| `/_blob/` id | ไฟล์ใน `assets/` |
|---|---|
| `6da7ba0f731b8105e760abe2ec07bafe` | `starbucks-frappe.jpg` |
| `009597054e5ab0d90b1aa9f750c5bac8` | `kfc-chicken.jpg` |
| `2af67b351f1293509854fd8420defe4d` | `hungryhub-logo.jpg` |
| `0ac19b44b43f50e61086988a2e826683` | `pizza.jpg` |
| `28277a3ba8ffba9413c9e35521b1d548` | `ais-5g.jpg` |
| `b5894c5de83d263c0b4ec4fab41f8708` | `airpods-max.jpg` |
| `85c3c3c181c2ea54ce78614627f79c62` | `major-logo.jpg` |
| `2a33d7a44f5806c00744ea51efdee690` | `sf-logo.jpg` |
| `4dcf888501727879c9e7a034c6f68e1f` | `ais-avatar.png` |
| `fa01bc51353aaaa2ecc6a1c4fd2576b1` | `myais-icon.png` |
| `f7c8ce9400f3191c5a97cfbac6509381` | `placeholder-white.svg` (รูปรออัปโหลด สีขาว) |
| `5fc04a2b9b3535974c936348b722dc9a` | `serenade-logo.png` (โลโก้ Serenade) |

- ราคา คะแนน เงื่อนไข สาขา โค้ดคูปอง และจำนวนสิทธิ์ทั้งหมดเป็นข้อมูลตัวอย่าง
- QR code และ Barcode เป็นลายจำลอง สแกนไม่ได้
- ฟอนต์ DB Helvethaica X แสดงเมื่อเครื่องที่เปิดมีฟอนต์ติดตั้งอยู่ ถ้าไม่มี (เช่น Safari บน iPhone) จะใช้ Noto Sans Thai แทน ไม่ใช้ฟอนต์ไทยของระบบ
