// Utility Functions and Icons Only - No Mock Data

export const ICONS = {
    Dashboard: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6-4a1 1 0 001-1v-1a1 1 0 10-2 0v1a1 1 0 001 1zm7 0a1 1 0 001-1v-1a1 1 0 10-2 0v1a1 1 0 001 1z"></path></svg>`,
    Classes: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v11.494m-9-11.494v11.494S5.12 21.502 12 21.502s9-3.755 9-3.755V6.253S18.88 2.498 12 2.498S3 6.253 3 6.253z"></path></svg>`,
    Schedule: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>`,
    Grades: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>`,
    Profile: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>`,
    Courses: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v11.494m-9-11.494v11.494S5.12 21.502 12 21.502s9-3.755 9-3.755V6.253S18.88 2.498 12 2.498S3 6.253 3 6.253z"></path></svg>`,
    "Manage Users": `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-1.657-.672-3.157-1.757-4.243M12 14v3m-3 14h6m-3-3h3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v3h3z"></path></svg>`,
    Announcements: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.144-6.432A1.76 1.76 0 017.318 8.8zM11 5.882L10.652 4.11a1.76 1.76 0 013.417.592l-2.144 6.432A1.76 1.76 0 0110.652 13.2z"></path></svg>`,
    Messages: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>`,
    "Audit Logs": `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>`,
    "All Notifications": `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>`,
    "Submissions": `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>`,
    "Approval Logs": `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`,
    Add: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>`,
    Edit: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>`,
    Delete: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>`,
    Search: `<svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>`,
};

export const MAX_UNITS = 24;
export const MIN_UNITS = 3;

export function renderTable(headers, rows, headerBg = "bg-gray-50") {
    if (rows.length === 0) return `<p class="text-center text-gray-500 py-4">No data found.</p>`;
    const head = headers.map(h => `<th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">${h}</th>`).join('');
    const body = rows.map((row, i) => {
        const cells = row.map(cell => `<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${cell}</td>`).join('');
        return `<tr class="${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100">${cells}</tr>`;
    }).join('');
    return `<div class="flex flex-col"><div class="-my-2 sm:-mx-6 lg:-mx-8"><div class="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8"><div class="shadow-lg overflow-hidden border-b border-gray-200 sm:rounded-lg"><table class="min-w-full divide-y divide-gray-200"><thead class="${headerBg}"><tr>${head}</tr></thead><tbody>${body}</tbody></table></div></div></div></div>`;
}

export function renderSelect(id, label, options, selectedValue = '') {
    const optionTags = options.map(opt => `<option value="${opt.value}" ${opt.value == selectedValue ? 'selected' : ''}>${opt.text}</option>`).join('');
    return `<div><label for="${id}" class="block text-sm font-medium text-gray-700">${label}</label><select id="${id}" name="${id}" class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">${optionTags}</select></div>`;
}

export function calculateGWA(grades) {
    const validGrades = grades
        .filter(g => g !== null && g !== undefined)
        .map(g => Number(g))
        .filter(g => !isNaN(g) && g > 0);
    
    if (validGrades.length === 0) return "N/A";
    
    const sum = validGrades.reduce((acc, g) => acc + g, 0);
    return (sum / validGrades.length).toFixed(2);
}

export function showCustomAlert(message, type = 'error') {
    const alertBox = document.getElementById('custom-alert');
    const alertMessage = document.getElementById('custom-alert-message');
    const title = alertBox.querySelector('strong');
    alertMessage.textContent = message;
    alertBox.classList.remove('bg-red-100', 'border-red-400', 'text-red-700', 'bg-green-100', 'border-green-400', 'text-green-700');
    if (type === 'success') {
        title.textContent = 'Success!'; alertBox.classList.add('bg-green-100', 'border-green-400', 'text-green-700');
    } else {
        title.textContent = 'Access Denied!'; alertBox.classList.add('bg-red-100', 'border-red-400', 'text-red-700');
    }
    alertBox.classList.remove('hidden', 'opacity-0', '-translate-y-5');
    alertBox.classList.add('opacity-100', 'translate-y-0');
    setTimeout(() => {
        alertBox.classList.remove('opacity-100', 'translate-y-0');
        alertBox.classList.add('opacity-0', '-translate-y-5');
        setTimeout(() => { alertBox.classList.add('hidden'); }, 300);
    }, 3000);
}

export function parseTimeRange(schedString) {
    const parts = schedString.split(' ');
    if (parts.length < 2) return null;
    const days = parts[0];
    const times = parts[1].split('-');
    const parseMin = (t) => {
        let [h, m] = t.split(':').map(Number);
        if (h >= 1 && h <= 9) h += 12; 
        if (h === 12 && t.includes('12:30')) h = 12;
        return h * 60 + m;
    };
    return { days, start: parseMin(times[0]), end: parseMin(times[1]) };
}

export function checkConflict(newSched, currentEnrollment, courses) {
    const newP = parseTimeRange(newSched);
    if (!newP) return false;

    for (const enrolledId of currentEnrollment) {
        const c = courses.find(x => x.id === enrolledId);
        if (!c) continue;
        const existingP = parseTimeRange(c.schedule);
        if (!existingP) continue;

        const shareDays = [...newP.days].some(d => existingP.days.includes(d));
        if (shareDays) {
            if ((newP.start < existingP.end) && (newP.end > existingP.start)) {
                return c.title;
            }
        }
    }
    return false;
}