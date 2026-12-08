// dashboard.js
import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { 
    collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, where, setDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let currentUser = null;
let employeesList = [];
let todayAttendanceGlobal = {};
let editEmployeeId = null;

// DOM Elements
const userEmailEl = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout-btn');
const currentDateEl = document.getElementById('current-date');

const viewEmployees = document.getElementById('view-employees');
const viewWages = document.getElementById('view-wages');
const navEmployees = document.getElementById('nav-employees');
const navWages = document.getElementById('nav-wages');

const btnAddEmployee = document.getElementById('btn-add-employee');
const employeeModal = document.getElementById('employee-modal');
const closeModalBtn = document.getElementById('close-modal');
const employeeForm = document.getElementById('employee-form');
const employeesTbody = document.getElementById('employees-tbody');

let advanceEmployeeId = null;
const advanceModal = document.getElementById('advance-modal');
const closeAdvanceBtn = document.getElementById('close-advance');
const advanceForm = document.getElementById('advance-form');

const summaryModal = document.getElementById('summary-modal');
const closeSummaryBtn = document.getElementById('close-summary');

const wageFilterForm = document.getElementById('wage-filter-form');
const wagesTbody = document.getElementById('wages-tbody');
const wageMonthInput = document.getElementById('wage-month');
const attendanceDateInput = document.getElementById('attendance-date');
const employeeSearchInput = document.getElementById('employee-search');

// Format today's date
const today = new Date();
const todayStr = today.toISOString().split('T')[0];
let selectedDateStr = todayStr;

if (attendanceDateInput) {
    attendanceDateInput.value = todayStr;
    attendanceDateInput.addEventListener('change', (e) => {
        selectedDateStr = e.target.value;
        loadEmployees(); // Reload for new date
    });
}

let currentSearchTerm = '';
if (employeeSearchInput) {
    employeeSearchInput.addEventListener('input', (e) => {
        currentSearchTerm = e.target.value.toLowerCase();
        renderEmployeesTable(todayAttendanceGlobal);
    });
}

// Set default month for wage calculation
wageMonthInput.value = todayStr.substring(0, 7); // YYYY-MM

// Authentication Check
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        userEmailEl.textContent = user.email;
        loadEmployees();
    } else {
        window.location.href = 'index.html';
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    signOut(auth);
});

// Navigation
navEmployees.addEventListener('click', (e) => {
    e.preventDefault();
    navEmployees.classList.add('active');
    navWages.classList.remove('active');
    viewEmployees.classList.remove('hidden');
    viewWages.classList.add('hidden');
    loadEmployees();
});

navWages.addEventListener('click', (e) => {
    e.preventDefault();
    navWages.classList.add('active');
    navEmployees.classList.remove('active');
    viewWages.classList.remove('hidden');
    viewEmployees.classList.add('hidden');
});

// Mobile Navigation
const mobileNavEmployees = document.getElementById('mobile-nav-employees');
const mobileNavWages = document.getElementById('mobile-nav-wages');

if (mobileNavEmployees) {
    mobileNavEmployees.addEventListener('click', (e) => {
        e.preventDefault();
        viewEmployees.classList.remove('hidden');
        viewWages.classList.add('hidden');
        navEmployees.classList.add('active');
        navWages.classList.remove('active');
        mobileNavEmployees.classList.add('active');
        mobileNavWages.classList.remove('active');
        loadEmployees();
    });
}

if (mobileNavWages) {
    mobileNavWages.addEventListener('click', (e) => {
        e.preventDefault();
        viewWages.classList.remove('hidden');
        viewEmployees.classList.add('hidden');
        navWages.classList.add('active');
        navEmployees.classList.remove('active');
        mobileNavWages.classList.add('active');
        mobileNavEmployees.classList.remove('active');
    });
}

// Mobile Logout
const mobileLogoutBtn = document.getElementById('mobile-logout-btn');
if (mobileLogoutBtn) {
    mobileLogoutBtn.addEventListener('click', () => {
        signOut(auth);
    });
}

// Modal Logic
btnAddEmployee.addEventListener('click', () => {
    editEmployeeId = null;
    const titleEl = document.getElementById('modal-title');
    if (titleEl) titleEl.textContent = 'Add Employee';
    employeeForm.reset();
    employeeModal.classList.add('active');
});

closeModalBtn.addEventListener('click', () => {
    employeeModal.classList.remove('active');
});

if (closeAdvanceBtn) {
    closeAdvanceBtn.addEventListener('click', () => {
        advanceModal.classList.remove('active');
    });
}
if (closeSummaryBtn) {
    closeSummaryBtn.addEventListener('click', () => {
        summaryModal.classList.remove('active');
    });
}

// Add Advance
if (advanceForm) {
    advanceForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentUser || !advanceEmployeeId) return;

        const date = document.getElementById('adv-date').value;
        const amount = parseFloat(document.getElementById('adv-amount').value);
        const note = document.getElementById('adv-note').value;
        const btn = advanceForm.querySelector('button');
        
        btn.disabled = true;
        btn.textContent = 'Saving...';

        try {
            const advCol = collection(db, `users/${currentUser.uid}/advances`);
            await setDoc(doc(advCol), { employeeId: advanceEmployeeId, date, amount, note, createdAt: new Date() });
            
            advanceModal.classList.remove('active');
            alert('Advance saved successfully!');
        } catch (error) {
            alert("Error saving advance: " + error.message);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Save Advance';
            advanceForm.reset();
        }
    });
}

// Add Employee
employeeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const name = document.getElementById('emp-name').value;
    const contact = document.getElementById('emp-contact').value;
    const location = document.getElementById('emp-location').value;
    
    const wage10 = parseFloat(document.getElementById('emp-wage-10').value) || 0;
    
    let wage05 = document.getElementById('emp-wage-05').value;
    wage05 = wage05 !== '' ? parseFloat(wage05) : (wage10 / 2);
    
    let wage15 = document.getElementById('emp-wage-15').value;
    wage15 = wage15 !== '' ? parseFloat(wage15) : (wage10 * 1.5);
    
    let wage20 = document.getElementById('emp-wage-20').value;
    wage20 = wage20 !== '' ? parseFloat(wage20) : (wage10 * 2);
    
    let wage25 = document.getElementById('emp-wage-25').value;
    wage25 = wage25 !== '' ? parseFloat(wage25) : (wage10 * 2.5);
    
    const btn = employeeForm.querySelector('button');
    
    // UI Feedback
    btn.disabled = true;
    btn.textContent = 'Saving...';

    const empData = { name, contact, location, wage05, wage10, wage15, wage20, wage25 };

    try {
        if (editEmployeeId) {
            // Optimistic update
            const empIndex = employeesList.findIndex(e => e.id === editEmployeeId);
            if (empIndex > -1) {
                employeesList[empIndex] = { ...employeesList[empIndex], ...empData };
            }
            employeeModal.classList.remove('active');
            renderEmployeesTable(todayAttendanceGlobal);
            
            // Background save
            const docRef = doc(db, `users/${currentUser.uid}/employees`, editEmployeeId);
            await updateDoc(docRef, empData);
            editEmployeeId = null;
        } else {
            // Create reference synchronously
            const employeesCol = collection(db, `users/${currentUser.uid}/employees`);
            const newEmpRef = doc(employeesCol);
            
            // Optimistic UI Update - INSTANT
            employeesList.push({ id: newEmpRef.id, ...empData });
            employeeModal.classList.remove('active');
            renderEmployeesTable(todayAttendanceGlobal);
            
            // Background Save
            await setDoc(newEmpRef, { ...empData, createdAt: new Date() });
        }
    } catch (error) {
        alert("Error adding employee: " + error.message);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Save Employee';
        employeeForm.reset();
    }
});

// Load Employees & Today's Attendance
async function loadEmployees() {
    if (!currentUser) return;
    
    employeesTbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Loading...</td></tr>';
    
    try {
        // Fetch Employees
        const empQuery = query(collection(db, `users/${currentUser.uid}/employees`));
        const empSnapshot = await getDocs(empQuery);
        employeesList = empSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Fetch Today's Attendance
        const attQuery = query(
            collection(db, `users/${currentUser.uid}/attendance`), 
            where("date", "==", selectedDateStr)
        );
        const attSnapshot = await getDocs(attQuery);
        
        todayAttendanceGlobal = {};
        attSnapshot.forEach(doc => {
            const data = doc.data();
            todayAttendanceGlobal[data.employeeId] = { id: doc.id, status: data.status };
        });

        renderEmployeesTable(todayAttendanceGlobal);
    } catch (error) {
        console.error("Error loading data:", error);
        employeesTbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--error-color);">Error loading data. Make sure Firebase permissions are configured correctly.</td></tr>';
    }
}

function renderEmployeesTable(todayAttendance) {
    const filteredList = employeesList.filter(emp => {
        if (!currentSearchTerm) return true;
        return (emp.name && emp.name.toLowerCase().includes(currentSearchTerm)) || 
               (emp.contact && emp.contact.includes(currentSearchTerm)) ||
               (emp.location && emp.location.toLowerCase().includes(currentSearchTerm));
    });

    if (filteredList.length === 0) {
        employeesTbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No employees found.</td></tr>';
        return;
    }

    employeesTbody.innerHTML = '';
    
    filteredList.forEach(emp => {
        const att = todayAttendance[emp.id] || { status: 'none' };
        
        const tr = document.createElement('tr');
        
        // Status Badge
        let statusBadge = '<span class="badge badge-none">Not Marked</span>';
        if (att.status === 'absent') statusBadge = '<span class="badge badge-absent">Absent</span>';
        else if (att.status === 'present') statusBadge = '<span class="badge badge-present">1</span>';
        else if (att.status === 'half') statusBadge = '<span class="badge badge-half">0.5</span>';
        else if (att.status && att.status !== 'none') statusBadge = `<span class="badge badge-present">${att.status}</span>`;


        tr.innerHTML = `
            <td data-label="Name"><strong>${emp.name}</strong></td>
            <td data-label="Contact">${emp.contact || 'N/A'}</td>
            <td data-label="Location">${emp.location || 'N/A'}</td>
            <td data-label="Status">${statusBadge}</td>
            <td data-label="Mark Attendance">
                <div class="action-btns">
                    <button class="btn btn-secondary btn-small" onclick="markAttendance('${emp.id}', '0.5', '${att.id || ''}')">0.5</button>
                    <button class="btn btn-secondary btn-small" onclick="markAttendance('${emp.id}', '1', '${att.id || ''}')">1</button>
                    <button class="btn btn-secondary btn-small" onclick="markAttendance('${emp.id}', '1.5', '${att.id || ''}')">1.5</button>
                    <button class="btn btn-secondary btn-small" onclick="markAttendance('${emp.id}', '2', '${att.id || ''}')">2</button>
                    <button class="btn btn-secondary btn-small" onclick="markAttendance('${emp.id}', '2.5', '${att.id || ''}')">2.5</button>
                    <button class="btn btn-secondary btn-small" onclick="markAttendance('${emp.id}', 'absent', '${att.id || ''}')">Absent</button>
                </div>
            </td>
            <td data-label="Actions">
                <div style="display: flex; gap: 8px;">
                    <button class="btn btn-secondary btn-small" style="color: var(--primary-color); border-color: rgba(99, 102, 241, 0.3);" onclick="editEmployee('${emp.id}')">Edit</button>
                    <button class="btn btn-secondary btn-small" style="color: var(--warning-color); border-color: rgba(245, 158, 11, 0.3);" onclick="openAdvanceModal('${emp.id}')">Advance</button>
                    <button class="btn btn-secondary btn-small" style="color: var(--error-color); border-color: rgba(239, 68, 68, 0.3);" onclick="deleteEmployee('${emp.id}')">Delete</button>
                </div>
            </td>
        `;
        employeesTbody.appendChild(tr);
    });
}

window.markAttendance = async function(employeeId, status, existingDocId) {
    if (!currentUser) return;
    
    try {
        if (existingDocId) {
            // Optimistic update instantly
            todayAttendanceGlobal[employeeId] = { id: existingDocId, status };
            renderEmployeesTable(todayAttendanceGlobal); 
            
            // Background save
            const docRef = doc(db, `users/${currentUser.uid}/attendance`, existingDocId);
            await updateDoc(docRef, { status });
        } else {
            // Create a new doc reference synchronously
            const newAttRef = doc(collection(db, `users/${currentUser.uid}/attendance`));
            
            // Optimistic update instantly
            todayAttendanceGlobal[employeeId] = { id: newAttRef.id, status };
            renderEmployeesTable(todayAttendanceGlobal); 
            
            // Background save
            await setDoc(newAttRef, { employeeId, date: selectedDateStr, status });
        }
    } catch (error) {
        alert("Error marking attendance: " + error.message);
    }
};

window.editEmployee = function(employeeId) {
    const emp = employeesList.find(e => e.id === employeeId);
    if (!emp) return;
    
    editEmployeeId = employeeId;
    const titleEl = document.getElementById('modal-title');
    if (titleEl) titleEl.textContent = 'Edit Employee';
    
    document.getElementById('emp-name').value = emp.name;
    document.getElementById('emp-contact').value = emp.contact || '';
    document.getElementById('emp-location').value = emp.location || '';
    
    const fWage = emp.wage10 !== undefined ? emp.wage10 : (emp.fullWage !== undefined ? emp.fullWage : emp.dailyWage);
    const hWage = emp.wage05 !== undefined ? emp.wage05 : (emp.halfWage !== undefined ? emp.halfWage : (emp.dailyWage / 2));
    
    document.getElementById('emp-wage-05').value = emp.wage05 || hWage || '';
    document.getElementById('emp-wage-10').value = emp.wage10 || fWage || '';
    document.getElementById('emp-wage-15').value = emp.wage15 || (fWage + hWage) || '';
    document.getElementById('emp-wage-20').value = emp.wage20 || (fWage * 2) || '';
    document.getElementById('emp-wage-25').value = emp.wage25 || (fWage * 2 + hWage) || '';
    
    employeeModal.classList.add('active');
};

window.openAdvanceModal = function(employeeId) {
    advanceEmployeeId = employeeId;
    const emp = employeesList.find(e => e.id === employeeId);
    document.getElementById('advance-title').textContent = `Advance for ${emp.name}`;
    document.getElementById('adv-date').value = selectedDateStr;
    document.getElementById('adv-amount').value = '';
    document.getElementById('adv-note').value = '';
    advanceModal.classList.add('active');
};

window.deleteEmployee = async function(employeeId) {
    if (!currentUser) return;
    if (!confirm("Are you sure you want to delete this employee? This will not delete past attendance records.")) return;
    
    try {
        // Optimistic delete
        employeesList = employeesList.filter(emp => emp.id !== employeeId);
        renderEmployeesTable(todayAttendanceGlobal); 
        
        // Background delete
        await deleteDoc(doc(db, `users/${currentUser.uid}/employees`, employeeId));
    } catch (error) {
        alert("Error deleting employee: " + error.message);
    }
};

// Calculate Wages
let lastCalculatedAttendanceData = {};

wageFilterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    
    const monthStr = wageMonthInput.value; // YYYY-MM
    wagesTbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Calculating...</td></tr>';
    
    try {
        const attQuery = query(collection(db, `users/${currentUser.uid}/attendance`));
        const attSnapshot = await getDocs(attQuery);
        
        const attendanceData = {}; // { empId: { counts: {}, records: {} } }
        
        const advQuery = query(collection(db, `users/${currentUser.uid}/advances`));
        const advSnapshot = await getDocs(advQuery);
        
        attSnapshot.forEach(doc => {
            const data = doc.data();
            if (data.date.startsWith(monthStr)) {
                if (!attendanceData[data.employeeId]) {
                    attendanceData[data.employeeId] = { counts: { '0.5': 0, '1': 0, '1.5': 0, '2': 0, '2.5': 0 }, records: {}, advancesTotal: 0, advanceRecords: [] };
                }
                
                let s = data.status;
                if (s === 'half') s = '0.5';
                if (s === 'present') s = '1';
                
                if (attendanceData[data.employeeId].counts[s] !== undefined) {
                    attendanceData[data.employeeId].counts[s]++;
                } else if (s !== 'absent' && s !== 'none' && !isNaN(parseFloat(s))) {
                    attendanceData[data.employeeId].counts['1'] += Math.floor(parseFloat(s));
                    if (parseFloat(s) % 1 !== 0) attendanceData[data.employeeId].counts['0.5']++;
                }
                
                attendanceData[data.employeeId].records[data.date] = data.status;
            }
        });
        
        advSnapshot.forEach(doc => {
            const data = doc.data();
            if (data.date.startsWith(monthStr)) {
                if (!attendanceData[data.employeeId]) {
                    attendanceData[data.employeeId] = { counts: { '0.5': 0, '1': 0, '1.5': 0, '2': 0, '2.5': 0 }, records: {}, advancesTotal: 0, advanceRecords: [] };
                }
                attendanceData[data.employeeId].advancesTotal += parseFloat(data.amount) || 0;
                attendanceData[data.employeeId].advanceRecords.push(data);
            }
        });
        
        lastCalculatedAttendanceData = attendanceData;
        renderWagesTable(attendanceData);
    } catch (error) {
        console.error("Error calculating wages:", error);
        wagesTbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--error-color);">Error calculating wages. Check console.</td></tr>';
    }
});

function renderWagesTable(attendanceData) {
    wagesTbody.innerHTML = '';
    let found = false;
    
    employeesList.forEach(emp => {
        const stats = attendanceData[emp.id];
        if (stats) {
            found = true;
            
            const w05 = emp.wage05 !== undefined ? emp.wage05 : (emp.halfWage !== undefined ? emp.halfWage : (emp.dailyWage / 2));
            const w10 = emp.wage10 !== undefined ? emp.wage10 : (emp.fullWage !== undefined ? emp.fullWage : emp.dailyWage);
            const w15 = emp.wage15 !== undefined ? emp.wage15 : (w10 + w05);
            const w20 = emp.wage20 !== undefined ? emp.wage20 : (w10 * 2);
            const w25 = emp.wage25 !== undefined ? emp.wage25 : (w10 * 2 + w05);
            
            const earned = (stats.counts['0.5'] * w05) + 
                           (stats.counts['1'] * w10) + 
                           (stats.counts['1.5'] * w15) + 
                           (stats.counts['2'] * w20) + 
                           (stats.counts['2.5'] * w25);
            
            const advances = stats.advancesTotal || 0;
            const netPayable = earned - advances;
            
            const totalDays = (stats.counts['0.5'] * 0.5) + (stats.counts['1'] * 1) + (stats.counts['1.5'] * 1.5) + (stats.counts['2'] * 2) + (stats.counts['2.5'] * 2.5);
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td data-label="Name"><strong>${emp.name}</strong></td>
                <td data-label="1 Day Wage">₹${w10.toFixed(2)}</td>
                <td data-label="Total Days" colspan="2"><span class="badge badge-present">${totalDays} Days</span></td>
                <td data-label="Total Earnings" style="color: var(--success-color); font-weight: 600; font-size: 16px;">₹${earned.toFixed(2)}</td>
                <td data-label="Advances" style="color: var(--error-color);">₹${advances.toFixed(2)}</td>
                <td data-label="Net Payable" style="color: var(--primary-color); font-weight: 700; font-size: 16px;">₹${netPayable.toFixed(2)}</td>
                <td data-label="Actions">
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-secondary btn-small" onclick="viewCalendar('${emp.id}')">Calendar</button>
                        <button class="btn btn-secondary btn-small" style="color: var(--primary-color); border-color: rgba(99, 102, 241, 0.3);" onclick="viewSummary('${emp.id}')">Summary</button>
                    </div>
                </td>
            `;
            wagesTbody.appendChild(tr);
        }
    });
    
    if (!found) {
        wagesTbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No attendance records found for this month.</td></tr>';
    }
}

window.viewCalendar = function(employeeId) {
    const emp = employeesList.find(e => e.id === employeeId);
    const stats = lastCalculatedAttendanceData[employeeId];
    if (!emp || !stats) return;
    
    const monthStr = wageMonthInput.value; // YYYY-MM
    const [year, month] = monthStr.split('-').map(Number);
    
    document.getElementById('calendar-title').textContent = `${emp.name} - ${monthStr}`;
    
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstDay = new Date(year, month - 1, 1).getDay(); // 0 is Sunday
    
    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';
    
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    daysOfWeek.forEach(d => {
        grid.innerHTML += `<div class="calendar-day-header">${d}</div>`;
    });
    
    for (let i = 0; i < firstDay; i++) {
        grid.innerHTML += `<div class="calendar-day" style="opacity: 0.1; background: transparent; border: none;"></div>`;
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const status = stats.records[dateStr];
        
        let badge = '';
        if (status === 'absent') badge = '<span class="badge badge-absent" style="padding: 4px; font-size: 11px;">Absent</span>';
        else if (status === 'present') badge = '<span class="badge badge-present" style="padding: 4px; font-size: 11px;">1</span>';
        else if (status === 'half') badge = '<span class="badge badge-half" style="padding: 4px; font-size: 11px;">0.5</span>';
        else if (status && status !== 'none') badge = `<span class="badge badge-present" style="padding: 4px; font-size: 11px;">${status}</span>`;
        else badge = '<span style="color: var(--text-muted); font-size: 11px;">-</span>';
        
        grid.innerHTML += `
            <div class="calendar-day">
                <span class="day-num">${i}</span>
                ${badge}
            </div>
        `;
    }
    
    document.getElementById('calendar-modal').classList.add('active');
};

const closeCalendarBtn = document.getElementById('close-calendar');
if (closeCalendarBtn) {
    closeCalendarBtn.addEventListener('click', () => {
        document.getElementById('calendar-modal').classList.remove('active');
    });
}

window.viewSummary = function(employeeId) {
    const emp = employeesList.find(e => e.id === employeeId);
    const stats = lastCalculatedAttendanceData[employeeId];
    if (!emp || !stats) return;
    
    const monthStr = wageMonthInput.value;
    document.getElementById('summary-title').textContent = `Summary: ${emp.name} (${monthStr})`;
    
    let html = `
        <div style="background: var(--bg-color); padding: 16px; border-radius: 8px; margin-bottom: 16px;">
            <h3 style="margin-top: 0;">Attendance Breakdown</h3>
            <ul style="list-style: none; padding: 0; line-height: 1.8;">
                <li>0.5 Day Shifts: <strong>${stats.counts['0.5']}</strong></li>
                <li>1 Day Shifts: <strong>${stats.counts['1']}</strong></li>
                <li>1.5 Day Shifts: <strong>${stats.counts['1.5']}</strong></li>
                <li>2 Day Shifts: <strong>${stats.counts['2']}</strong></li>
                <li>2.5 Day Shifts: <strong>${stats.counts['2.5']}</strong></li>
            </ul>
        </div>
    `;
    
    if (stats.advanceRecords && stats.advanceRecords.length > 0) {
        html += `
            <div style="background: var(--bg-color); padding: 16px; border-radius: 8px;">
                <h3 style="margin-top: 0; color: var(--error-color);">Advances Given</h3>
                <table style="width: 100%; text-align: left; border-collapse: collapse;">
                    <thead>
                        <tr style="border-bottom: 1px solid var(--border-color);">
                            <th style="padding: 8px 0;">Date</th>
                            <th style="padding: 8px 0;">Amount</th>
                            <th style="padding: 8px 0;">Note</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        stats.advanceRecords.forEach(adv => {
            html += `
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                    <td style="padding: 8px 0;">${adv.date}</td>
                    <td style="padding: 8px 0; color: var(--error-color);">₹${adv.amount.toFixed(2)}</td>
                    <td style="padding: 8px 0; color: var(--text-muted);">${adv.note || '-'}</td>
                </tr>
            `;
        });
        html += `
                    </tbody>
                </table>
            </div>
        `;
    } else {
        html += `<div style="padding: 16px; text-align: center; color: var(--text-muted);">No advances given in this month.</div>`;
    }
    
    document.getElementById('summary-content').innerHTML = html;
    summaryModal.classList.add('active');
};
