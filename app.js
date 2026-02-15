const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const HOURS = [];
for (let h = 8; h <= 17; h++) {
    const suffix = h < 12 ? 'AM' : 'PM';
    const display = h <= 12 ? h : h - 12;
    HOURS.push({ hour: h, label: `${display}:00 ${suffix}` });
}

const EXAMPLE_SCHEDULE = {
    'Monday-8': { course: 'Calculus I', professor: 'Dr. Martinez', room: 'Room 201', color: 'coral' },
    'Monday-9': { course: 'Calculus I', professor: 'Dr. Martinez', room: 'Room 201', color: 'coral' },
    'Monday-11': { course: 'CS 101', professor: 'Prof. Chen', room: 'Lab 3B', color: 'purple' },
    'Monday-12': { course: 'CS 101', professor: 'Prof. Chen', room: 'Lab 3B', color: 'purple' },
    'Monday-14': { course: 'English Comp', professor: 'Dr. Williams', room: 'Room 105', color: 'gold' },
    'Tuesday-9': { course: 'Physics I', professor: 'Dr. Patel', room: 'Room 310', color: 'teal' },
    'Tuesday-10': { course: 'Physics I', professor: 'Dr. Patel', room: 'Room 310', color: 'teal' },
    'Tuesday-13': { course: 'Statistics', professor: 'Prof. Kim', room: 'Room 204', color: 'blue' },
    'Tuesday-14': { course: 'Statistics', professor: 'Prof. Kim', room: 'Room 204', color: 'blue' },
    'Tuesday-16': { course: 'Art History', professor: 'Dr. Rossi', room: 'Hall A', color: 'pink' },
    'Wednesday-8': { course: 'Calculus I', professor: 'Dr. Martinez', room: 'Room 201', color: 'coral' },
    'Wednesday-9': { course: 'Calculus I', professor: 'Dr. Martinez', room: 'Room 201', color: 'coral' },
    'Wednesday-11': { course: 'CS 101', professor: 'Prof. Chen', room: 'Lab 3B', color: 'purple' },
    'Wednesday-12': { course: 'CS 101', professor: 'Prof. Chen', room: 'Lab 3B', color: 'purple' },
    'Wednesday-15': { course: 'Chemistry', professor: 'Dr. Tanaka', room: 'Lab 1A', color: 'green' },
    'Wednesday-16': { course: 'Chemistry', professor: 'Dr. Tanaka', room: 'Lab 1A', color: 'green' },
    'Thursday-9': { course: 'Physics I', professor: 'Dr. Patel', room: 'Room 310', color: 'teal' },
    'Thursday-10': { course: 'Physics I', professor: 'Dr. Patel', room: 'Room 310', color: 'teal' },
    'Thursday-13': { course: 'Statistics', professor: 'Prof. Kim', room: 'Room 204', color: 'blue' },
    'Thursday-14': { course: 'English Comp', professor: 'Dr. Williams', room: 'Room 105', color: 'gold' },
    'Thursday-16': { course: 'Art History', professor: 'Dr. Rossi', room: 'Hall A', color: 'pink' },
    'Friday-8': { course: 'Calculus I', professor: 'Dr. Martinez', room: 'Room 201', color: 'coral' },
    'Friday-10': { course: 'CS 101', professor: 'Prof. Chen', room: 'Lab 3B', color: 'purple' },
    'Friday-11': { course: 'CS 101', professor: 'Prof. Chen', room: 'Lab 3B', color: 'purple' },
    'Friday-14': { course: 'Chemistry', professor: 'Dr. Tanaka', room: 'Lab 1A', color: 'green' },
    'Friday-15': { course: 'Chemistry', professor: 'Dr. Tanaka', room: 'Lab 1A', color: 'green' },
};

const STORAGE_KEY = 'college-timetable-data';

let schedule = {};
let editingSlot = null;
let dragSourceKey = null;
let contextSlotKey = null;

function loadSchedule() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        schedule = JSON.parse(saved);
    } else {
        schedule = JSON.parse(JSON.stringify(EXAMPLE_SCHEDULE));
    }
}

function saveSchedule() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
}

function renderTimetable() {
    const grid = document.getElementById('timetable');
    grid.innerHTML = '';

    // Corner cell
    const corner = document.createElement('div');
    corner.className = 'cell corner header';
    grid.appendChild(corner);

    // Day headers
    DAYS.forEach(day => {
        const header = document.createElement('div');
        header.className = 'cell header';
        header.textContent = day.slice(0, 3);
        grid.appendChild(header);
    });

    // Time rows
    HOURS.forEach(({ hour, label }) => {
        // Time label
        const timeCell = document.createElement('div');
        timeCell.className = 'cell time-label';
        timeCell.textContent = label;
        grid.appendChild(timeCell);

        // Day cells
        DAYS.forEach(day => {
            const key = `${day}-${hour}`;
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.key = key;

            // Drop target events for all day cells
            cell.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                cell.classList.add(schedule[key] ? 'drag-over-occupied' : 'drag-over');
            });
            cell.addEventListener('dragleave', () => {
                cell.classList.remove('drag-over', 'drag-over-occupied');
            });
            cell.addEventListener('drop', (e) => {
                e.preventDefault();
                cell.classList.remove('drag-over', 'drag-over-occupied');
                if (!dragSourceKey || dragSourceKey === key) return;
                // Swap entries (move to empty, or swap two classes)
                const srcEntry = schedule[dragSourceKey];
                const destEntry = schedule[key];
                if (destEntry) {
                    schedule[dragSourceKey] = destEntry;
                } else {
                    delete schedule[dragSourceKey];
                }
                schedule[key] = srcEntry;
                dragSourceKey = null;
                saveSchedule();
                renderTimetable();
            });

            const entry = schedule[key];
            if (entry) {
                const card = document.createElement('div');
                card.className = `class-card ${entry.color}`;
                card.draggable = true;
                card.innerHTML = `
                    <div class="course">${escapeHtml(entry.course)}</div>
                    <div class="detail">${escapeHtml(entry.professor)}</div>
                    <div class="detail">${escapeHtml(entry.room)}</div>
                `;
                card.addEventListener('click', () => openModal(key, entry));
                card.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    showContextMenu(e.clientX, e.clientY, key);
                });
                card.addEventListener('dragstart', (e) => {
                    dragSourceKey = key;
                    card.classList.add('dragging');
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', key);
                });
                card.addEventListener('dragend', () => {
                    card.classList.remove('dragging');
                    dragSourceKey = null;
                });
                cell.appendChild(card);
            } else {
                cell.classList.add('empty-slot');
                cell.addEventListener('click', () => openModal(key, null));
            }

            grid.appendChild(cell);
        });
    });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function openModal(slotKey, existingEntry) {
    editingSlot = slotKey;
    const overlay = document.getElementById('modal-overlay');
    const title = document.getElementById('modal-title');
    const deleteBtn = document.getElementById('delete-btn');
    const courseInput = document.getElementById('course-name');
    const professorInput = document.getElementById('professor');
    const roomInput = document.getElementById('room');
    const colorSelect = document.getElementById('color');

    if (existingEntry) {
        title.textContent = 'Edit Class';
        courseInput.value = existingEntry.course;
        professorInput.value = existingEntry.professor;
        roomInput.value = existingEntry.room;
        colorSelect.value = existingEntry.color;
        deleteBtn.classList.remove('hidden');
    } else {
        title.textContent = 'Add Class';
        courseInput.value = '';
        professorInput.value = '';
        roomInput.value = '';
        colorSelect.value = 'coral';
        deleteBtn.classList.add('hidden');
    }

    overlay.classList.add('active');
    courseInput.focus();
}

function closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
    editingSlot = null;
}

function handleSave(e) {
    e.preventDefault();
    if (!editingSlot) return;

    const course = document.getElementById('course-name').value.trim();
    if (!course) return;

    schedule[editingSlot] = {
        course,
        professor: document.getElementById('professor').value.trim(),
        room: document.getElementById('room').value.trim(),
        color: document.getElementById('color').value,
    };

    saveSchedule();
    renderTimetable();
    closeModal();
}

function handleDelete() {
    if (!editingSlot) return;
    delete schedule[editingSlot];
    saveSchedule();
    renderTimetable();
    closeModal();
}

function resetToExample() {
    if (!confirm('Reset timetable to the example schedule? Your changes will be lost.')) return;
    schedule = JSON.parse(JSON.stringify(EXAMPLE_SCHEDULE));
    saveSchedule();
    renderTimetable();
}

// Context menu
function showContextMenu(x, y, key) {
    contextSlotKey = key;
    const menu = document.getElementById('context-menu');
    menu.classList.add('active');
    // Position, keeping it within the viewport
    const menuW = 160;
    const menuH = 90;
    menu.style.left = Math.min(x, window.innerWidth - menuW) + 'px';
    menu.style.top = Math.min(y, window.innerHeight - menuH) + 'px';
}

function hideContextMenu() {
    document.getElementById('context-menu').classList.remove('active');
    contextSlotKey = null;
}

document.getElementById('ctx-edit').addEventListener('click', () => {
    if (contextSlotKey && schedule[contextSlotKey]) {
        openModal(contextSlotKey, schedule[contextSlotKey]);
    }
    hideContextMenu();
});

document.getElementById('ctx-delete').addEventListener('click', () => {
    if (contextSlotKey && schedule[contextSlotKey]) {
        delete schedule[contextSlotKey];
        saveSchedule();
        renderTimetable();
    }
    hideContextMenu();
});

document.addEventListener('click', () => hideContextMenu());
document.addEventListener('contextmenu', (e) => {
    if (!e.target.closest('.class-card')) hideContextMenu();
});

// Event listeners
document.getElementById('class-form').addEventListener('submit', handleSave);
document.getElementById('cancel-btn').addEventListener('click', closeModal);
document.getElementById('delete-btn').addEventListener('click', handleDelete);
document.getElementById('reset-btn').addEventListener('click', resetToExample);
document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// Init
loadSchedule();
renderTimetable();
