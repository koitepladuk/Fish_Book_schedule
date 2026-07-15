// ตัวแปรสำหรับเก็บข้อมูลที่คำนวณล่าสุดเพื่อเตรียมบันทึก
let currentStudyData = null;

// โหลดข้อมูลเมื่อเปิดหน้าเว็บ
document.addEventListener("DOMContentLoaded", () => {
    loadData();
});

/**
 * ฟังก์ชันตรวจสอบความถูกต้องของข้อมูลที่กรอกในฟอร์ม (Validation)
 * @returns {boolean} ส่งค่ากลับเป็น true หากข้อมูลถูกต้อง และ false หากข้อมูลไม่ถูกต้อง
 */
function validateInput() {
    const subject = document.getElementById('subject').value.trim();
    const chapter = parseInt(document.getElementById('chapter').value);
    const time = parseInt(document.getElementById('time').value);

    // ตรวจสอบว่าข้อมูลกรอกครบ และตัวเลขต้องมากกว่า 0
    if (!subject || isNaN(chapter) || chapter <= 0 || isNaN(time) || time <= 0) {
        alert("กรุณากรอกข้อมูลให้ถูกต้อง");
        return false;
    }
    return true;
}

/**
 * ฟังก์ชันคำนวณเวลาเฉลี่ยและประเมินผล
 */
function calculateStudy() {
    // 1. ตรวจสอบข้อมูลก่อนคำนวณ
    if (!validateInput()) {
        return;
    }

    // 2. ดึงค่าจากฟอร์ม
    const subject = document.getElementById('subject').value.trim();
    const chapter = parseInt(document.getElementById('chapter').value);
    const time = parseInt(document.getElementById('time').value);
    const difficulty = document.getElementById('difficulty').value;
    const fish = document.getElementById('fish').value;

    // 3. คำนวณเวลาเฉลี่ยต่อบท (ทศนิยม 2 ตำแหน่ง)
    const averageTime = (time / chapter).toFixed(2);

    // 4. ประเมินผล
    let adviceText = "";
    let adviceClass = "";

    if (averageTime <= 15) {
        adviceText = "🐠 ยอดเยี่ยม คุณอ่านได้รวดเร็วเหมือนปลาที่ว่ายน้ำอย่างคล่องตัว";
        adviceClass = "bg-green";
    } else if (averageTime >= 16 && averageTime <= 30) {
        adviceText = "🐟 ทำได้ดี รักษาความสม่ำเสมอในการอ่านต่อไป";
        adviceClass = "bg-yellow";
    } else if (averageTime >= 31 && averageTime <= 45) {
        adviceText = "🐡 ควรเพิ่มสมาธิในการอ่าน";
        adviceClass = "bg-orange";
    } else {
        adviceText = "🦈 ลองแบ่งเวลาอ่านเป็นช่วงสั้น ๆ เพื่อเพิ่มประสิทธิภาพ";
        adviceClass = "bg-red";
    }

    // 5. เก็บข้อมูลลงตัวแปรชั่วคราวเพื่อเตรียมบันทึก
    const today = new Date();
    // จัดรูปแบบวันที่ (YYYY-MM-DD)
    const dateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    currentStudyData = {
        subject: subject,
        chapter: chapter,
        time: time,
        speed: parseFloat(averageTime),
        difficulty: difficulty,
        fish: fish,
        advice: adviceText.split(" ")[1], // เก็บคำแนะนำสั้น ๆ ลงประวัติ
        date: dateString
    };

    // 6. แสดงผลลัพธ์
    showResult(averageTime, adviceText, adviceClass);
}

/**
 * ฟังก์ชันแสดงผลลัพธ์การคำนวณบนหน้าเว็บ
 * @param {string} average - เวลาเฉลี่ยต่อบท
 * @param {string} text - ข้อความคำแนะนำ
 * @param {string} cssClass - คลาส CSS สำหรับเปลี่ยนสีพื้นหลัง
 */
function showResult(average, text, cssClass) {
    const resultCard = document.getElementById('resultCard');
    const avgTimeResult = document.getElementById('avgTimeResult');
    const adviceBox = document.getElementById('adviceBox');
    const adviceText = document.getElementById('adviceText');
    const saveBtn = document.getElementById('saveBtn');

    // อัปเดตข้อมูล
    avgTimeResult.innerText = average;
    adviceText.innerText = text;

    // ล้างคลาสสีเดิมและเพิ่มคลาสสีใหม่
    adviceBox.className = "advice-box " + cssClass;

    // แสดง Card ผลลัพธ์และเปิดใช้งานปุ่มบันทึก
    resultCard.classList.remove('hidden');
    saveBtn.disabled = false;
}

/**
 * ฟังก์ชันบันทึกข้อมูลลง Local Storage
 */
function saveData() {
    if (!currentStudyData) {
        return;
    }

    // ดึงข้อมูลเดิมจาก Local Storage
    let studyHistory = JSON.parse(localStorage.getItem('aquaStudyHistory')) || [];
    
    // เพิ่มข้อมูลใหม่ลงใน Array
    studyHistory.push(currentStudyData);
    
    // บันทึกกลับลง Local Storage
    localStorage.setItem('aquaStudyHistory', JSON.stringify(studyHistory));
    
    // รีเซ็ตสถานะและอัปเดตตาราง
    currentStudyData = null;
    document.getElementById('saveBtn').disabled = true;
    
    resetForm();
    renderTable();
}

/**
 * ฟังก์ชันโหลดข้อมูลจาก Local Storage
 */
function loadData() {
    renderTable();
}

/**
 * ฟังก์ชันสร้างและแสดงตารางข้อมูลประวัติการอ่าน
 */
function renderTable() {
    const tableBody = document.getElementById('historyTableBody');
    tableBody.innerHTML = ''; // ล้างข้อมูลเดิมในตารางก่อน

    const studyHistory = JSON.parse(localStorage.getItem('aquaStudyHistory')) || [];

    if (studyHistory.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td colspan="8" style="text-align: center;">ยังไม่มีประวัติการอ่าน</td>`;
        tableBody.appendChild(tr);
        return;
    }

    // วนลูปสร้างแถวตารางสำหรับข้อมูลแต่ละรายการ
    studyHistory.forEach((data, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-size: 1.5rem;">${data.fish}</td>
            <td><strong>${data.subject}</strong></td>
            <td>${data.chapter}</td>
            <td>${data.time}</td>
            <td>${data.speed.toFixed(2)}</td>
            <td>${data.difficulty}</td>
            <td>${data.date}</td>
            <td><button class="btn-delete" onclick="deleteData(${index})">ลบ</button></td>
        `;
        tableBody.appendChild(tr);
    });
}

/**
 * ฟังก์ชันลบข้อมูลรายแถว
 * @param {number} index - ตำแหน่งของข้อมูลใน Array
 */
function deleteData(index) {
    let studyHistory = JSON.parse(localStorage.getItem('aquaStudyHistory')) || [];
    
    if (confirm("คุณแน่ใจหรือไม่ว่าต้องการลบประวัตินี้?")) {
        // ลบข้อมูลออกจาก Array
        studyHistory.splice(index, 1);
        
        // บันทึกและแสดงผลใหม่
        localStorage.setItem('aquaStudyHistory', JSON.stringify(studyHistory));
        renderTable();
    }
}

/**
 * ฟังก์ชันล้างข้อมูลประวัติทั้งหมด
 */
function clearAll() {
    const studyHistory = JSON.parse(localStorage.getItem('aquaStudyHistory')) || [];
    
    if (studyHistory.length === 0) {
        alert("ไม่มีข้อมูลให้ลบ");
        return;
    }

    if (confirm("🚨 คำเตือน: คุณต้องการลบประวัติการอ่านทั้งหมดใช่หรือไม่?")) {
        localStorage.removeItem('aquaStudyHistory');
        renderTable();
    }
}

/**
 * ฟังก์ชันล้างข้อมูลในฟอร์มและซ่อนผลลัพธ์
 */
function resetForm() {
    // ล้างค่า input
    document.getElementById('subject').value = '';
    document.getElementById('chapter').value = '';
    document.getElementById('time').value = '';
    document.getElementById('difficulty').selectedIndex = 0;
    document.getElementById('fish').selectedIndex = 0;

    // ซ่อน Card ผลลัพธ์
    document.getElementById('resultCard').classList.add('hidden');
    
    // ปิดปุ่มบันทึก
    document.getElementById('saveBtn').disabled = true;
    
    // เคลียร์ข้อมูลชั่วคราว
    currentStudyData = null;
}