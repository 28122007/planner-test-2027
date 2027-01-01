
// ======================================
// 1. GET HTML ELEMENTS
// ======================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const deadlineInput = document.getElementById("deadlineInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");

const scheduleForm = document.getElementById("scheduleForm");
const scheduleTime = document.getElementById("scheduleTime");
const scheduleSubject = document.getElementById("scheduleSubject");
const scheduleList = document.getElementById("scheduleList");

const rescheduleBtn = document.getElementById("rescheduleBtn");
const rescheduleMessage = document.getElementById("rescheduleMessage");

const smartScheduleBtn = document.getElementById("smartScheduleBtn");
const smartScheduleResult = document.getElementById("smartScheduleResult");

const themeToggle = document.getElementById("themeToggle");
const editProfileBtn = document.getElementById("editProfileBtn");

const exportCSV = document.getElementById("exportCSV");
const exportPDF = document.getElementById("exportPDF");

const enableNotifications =
    document.getElementById("enableNotifications");

const backupBtn = document.getElementById("backupBtn");
const restoreBtn = document.getElementById("restoreBtn");
const restoreFile = document.getElementById("restoreFile");

const searchTaskInput =
    document.getElementById("searchTaskInput");


// ======================================
// 2. DATA STORAGE
// ======================================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let schedules = JSON.parse(localStorage.getItem("schedules")) || [];

let currentFilter = "all";

let taskChart = null;

let weeklyChartInstance = null;

let notifiedTasks = new Set();


// ======================================
// 3. STUDENT PROFILE
// ======================================

let studentProfile = JSON.parse(
    localStorage.getItem("studentProfile")
) || {

    name: "Your Name",
    college: "Your College",
    course: "CSE Student"

};


// ======================================
// 4. SAVE FUNCTIONS
// ======================================

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

}


function saveSchedules() {

    localStorage.setItem(
        "schedules",
        JSON.stringify(schedules)
    );

}


// ======================================
// 5. ADD NEW TASK
// ======================================

if (taskForm) {

    taskForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const task = {

            id: Date.now(),

            name: taskInput.value.trim(),

            deadline: deadlineInput.value,

            priority: priorityInput.value,

            completed: false,

            completedAt: null

        };

        if (!task.name || !task.deadline) {

            alert("Please enter task details!");

            return;

        }

        tasks.push(task);

        saveTasks();

        displayTasks();

        updateRecommendations();

        updateWeeklyReport();

        createWeeklyChart();

        taskForm.reset();

    });

}


// ======================================
// 6. DISPLAY TASKS
// ======================================

function displayTasks() {

    if (!taskList) return;

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(function(task) {

        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;

    });


    const searchText = searchTaskInput
        ? searchTaskInput.value.toLowerCase().trim()
        : "";


    filteredTasks = filteredTasks.filter(function(task) {

        return task.name.toLowerCase().includes(searchText);

    });


    filteredTasks.forEach(function(task) {

        const taskCard = document.createElement("div");

        taskCard.className = "task-card";


        const taskInfo = document.createElement("div");

        taskInfo.className = "task-info";


        const taskName = document.createElement("h3");

        taskName.textContent = task.name;


        const taskDetails = document.createElement("p");

        taskDetails.textContent =
            "Deadline: " + task.deadline;


        const priorityBadge = document.createElement("span");

        priorityBadge.textContent =
            task.priority + " Priority";

        priorityBadge.className =
            "priority-badge " + task.priority.toLowerCase();


        taskInfo.appendChild(taskName);

        taskInfo.appendChild(taskDetails);

        taskInfo.appendChild(priorityBadge);


        const actions = document.createElement("div");

        actions.className = "task-actions";


        // COMPLETE / UNDO

        const completeButton = document.createElement("button");

        completeButton.textContent =
            task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", function() {

            toggleTask(task.id);

        });


        // EDIT

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {

            editTask(task.id);

        });


        // DELETE

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            deleteTask(task.id);

        });


        actions.appendChild(completeButton);

        actions.appendChild(editButton);

        actions.appendChild(deleteButton);


        taskCard.appendChild(taskInfo);

        taskCard.appendChild(actions);


        if (task.completed) {

            taskCard.classList.add("completed");

        }

        taskList.appendChild(taskCard);

    });


    updateDashboard();

    updateRecommendations();

}


// ======================================
// 7. COMPLETE / UNDO TASK
// ======================================

function toggleTask(id) {

    const task = tasks.find(function(item) {

        return item.id === id;

    });

    if (!task) return;


    task.completed = !task.completed;


    task.completedAt = task.completed
        ? new Date().toISOString()
        : null;


    saveTasks();

    displayTasks();

    updateWeeklyReport();

    createWeeklyChart();

}


// ======================================
// 8. DELETE TASK
// ======================================

function deleteTask(id) {

    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(function(task) {

        return task.id !== id;

    });

    saveTasks();

    displayTasks();

    updateWeeklyReport();

    createWeeklyChart();

}


// ======================================
// 9. EDIT TASK
// ======================================

function editTask(id) {

    const task = tasks.find(function(item) {

        return item.id === id;

    });

    if (!task) return;


    const newName = prompt(
        "Enter new task name:",
        task.name
    );

    if (newName === null || !newName.trim()) return;


    const newDeadline = prompt(
        "Enter new deadline (YYYY-MM-DD):",
        task.deadline
    );

    if (newDeadline === null || !newDeadline.trim()) return;


    const newPriority = prompt(
        "Enter priority (High, Medium, Low):",
        task.priority
    );

    if (newPriority === null) return;


    const priority = newPriority.trim();

    if (!["High", "Medium", "Low"].includes(priority)) {

        alert("Enter High, Medium, or Low.");

        return;

    }


    task.name = newName.trim();

    task.deadline = newDeadline.trim();

    task.priority = priority;


    saveTasks();

    displayTasks();

    alert("Task updated successfully!");

}


// ======================================
// 10. TASK FILTER
// ======================================

document.querySelectorAll("[data-filter]").forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;


        document.querySelectorAll("[data-filter]").forEach(function(btn) {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        displayTasks();

    });

});


// ======================================
// 11. TASK SEARCH
// ======================================

if (searchTaskInput) {

    searchTaskInput.addEventListener("input", function() {

        displayTasks();

    });

}


// ======================================
// 12. UPDATE DASHBOARD
// ======================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {

        return task.completed;

    }).length;


    const pending = total - completed;


    const totalElement =
        document.getElementById("totalTasks");

    const completedElement =
        document.getElementById("completedTasks");

    const pendingElement =
        document.getElementById("pendingTasks");

    const upcomingTasks =
        document.getElementById("upcomingTasks");


    const analyticsTotal =
        document.getElementById("analyticsTotal");

    const analyticsCompleted =
        document.getElementById("analyticsCompleted");

    const analyticsPending =
        document.getElementById("analyticsPending");


    if (totalElement) totalElement.textContent = total;

    if (completedElement) completedElement.textContent = completed;

    if (pendingElement) pendingElement.textContent = pending;


    if (analyticsTotal) analyticsTotal.textContent = total;

    if (analyticsCompleted) analyticsCompleted.textContent = completed;

    if (analyticsPending) analyticsPending.textContent = pending;


    if (upcomingTasks) {

        const today = getTodayString();

        upcomingTasks.textContent = tasks.filter(function(task) {

            return !task.completed && task.deadline >= today;

        }).length;

    }


    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    const progressFill =
        document.getElementById("progressFill");

    const progressText =
        document.getElementById("progressText");


    if (progressFill) {

        progressFill.style.width = percentage + "%";

    }

    if (progressText) {

        progressText.textContent =
            percentage + "% Completed";

    }


    updateTaskChart();

    updateNotificationCount();

    displayDeadlineReminders();

    displaySpecialTasks();

    updateProductivityStatus();

}


// ======================================
// 13. TODAY'S DATE
// ======================================

function getTodayString() {

    const today = new Date();

    return [

        today.getFullYear(),

        String(today.getMonth() + 1).padStart(2, "0"),

        String(today.getDate()).padStart(2, "0")

    ].join("-");

}


// ======================================
// 14. PRODUCTIVITY STATUS
// ======================================

function updateProductivityStatus() {

    const status =
        document.getElementById("productivityStatus");

    if (!status) return;


    const total = tasks.length;

    const completed = tasks.filter(function(task) {

        return task.completed;

    }).length;


    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    if (total === 0) {

        status.textContent =
            "Start adding tasks to track your productivity!";

    } else if (percentage === 100) {

        status.textContent =
            "Excellent! All your tasks are completed!";

    } else if (percentage >= 50) {

        status.textContent =
            "Great progress! Keep going!";

    } else {

        status.textContent =
            "Keep working! You can complete your pending tasks.";

    }

}


// ======================================
// 15. TODAY AND OVERDUE TASKS
// ======================================

function displaySpecialTasks() {

    const todayTasksList =
        document.getElementById("todayTasksList");

    const overdueTasksList =
        document.getElementById("overdueTasksList");


    if (!todayTasksList || !overdueTasksList) return;


    todayTasksList.innerHTML = "";

    overdueTasksList.innerHTML = "";


    const todayString = getTodayString();


    const todayTasks = tasks.filter(function(task) {

        return !task.completed &&
            task.deadline === todayString;

    });


    const overdueTasks = tasks.filter(function(task) {

        return !task.completed &&
            task.deadline < todayString;

    });


    if (todayTasks.length === 0) {

        todayTasksList.textContent = "No tasks for today!";

    } else {

        todayTasks.forEach(function(task) {

            const item = document.createElement("div");

            item.className = "special-task-item today-item";

            item.textContent =
                task.name + " | " + task.priority + " Priority";

            todayTasksList.appendChild(item);

        });

    }


    if (overdueTasks.length === 0) {

        overdueTasksList.textContent = "No overdue tasks!";

    } else {

        overdueTasks.forEach(function(task) {

            const item = document.createElement("div");

            item.className = "special-task-item overdue-item";

            item.textContent =
                task.name + " | Deadline: " + task.deadline;

            overdueTasksList.appendChild(item);

        });

    }

}


// ======================================
// 16. PROGRESS CHART
// ======================================

function updateTaskChart() {

    const canvas = document.getElementById("taskChart");

    if (!canvas || typeof Chart === "undefined") return;


    const completed = tasks.filter(function(task) {

        return task.completed;

    }).length;


    const pending = tasks.length - completed;


    if (taskChart) {

        taskChart.data.datasets[0].data = [
            completed,
            pending
        ];

        taskChart.update();

        return;

    }


    taskChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: ["Completed Tasks", "Pending Tasks"],

            datasets: [{

                data: [completed, pending],

                backgroundColor: ["#22c55e", "#f59e0b"],

                borderWidth: 2

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false

        }

    });

}


// ======================================
// 17. ADD TIMETABLE SCHEDULE
// ======================================

if (scheduleForm) {

    scheduleForm.addEventListener("submit", function(event) {

        event.preventDefault();


        const schedule = {

            id: Date.now(),

            time: scheduleTime.value,

            subject: scheduleSubject.value.trim()

        };


        if (!schedule.time || !schedule.subject) {

            alert("Please enter schedule details!");

            return;

        }


        schedules.push(schedule);

        saveSchedules();

        displaySchedules();

        scheduleForm.reset();

    });

}


// ======================================
// 18. DISPLAY SCHEDULES
// ======================================

function displaySchedules() {

    if (!scheduleList) return;

    scheduleList.innerHTML = "";


    schedules.sort(function(a, b) {

        return a.time.localeCompare(b.time);

    });


    schedules.forEach(function(schedule) {

        const item = document.createElement("div");

        item.className = "schedule-item";


        const time = document.createElement("span");

        time.textContent = schedule.time;


        const subject = document.createElement("span");

        subject.textContent = schedule.subject;


        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {

            editSchedule(schedule.id);

        });


        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            deleteSchedule(schedule.id);

        });


        item.appendChild(time);

        item.appendChild(subject);

        item.appendChild(editButton);

        item.appendChild(deleteButton);


        scheduleList.appendChild(item);

    });

}


// ======================================
// 19. EDIT SCHEDULE
// ======================================

function editSchedule(id) {

    const schedule = schedules.find(function(item) {

        return item.id === id;

    });

    if (!schedule) return;


    const newTime = prompt("Enter new time:", schedule.time);

    if (newTime === null || !newTime.trim()) return;


    const newSubject = prompt(
        "Enter new subject:",
        schedule.subject
    );

    if (newSubject === null || !newSubject.trim()) return;


    schedule.time = newTime.trim();

    schedule.subject = newSubject.trim();


    saveSchedules();

    displaySchedules();

    alert("Schedule updated successfully!");

}


// ======================================
// 20. DELETE SCHEDULE
// ======================================

function deleteSchedule(id) {

    if (!confirm("Delete this schedule?")) return;


    schedules = schedules.filter(function(schedule) {

        return schedule.id !== id;

    });


    saveSchedules();

    displaySchedules();

}


// ======================================
// 21. SMART SCHEDULING
// ======================================

if (smartScheduleBtn) {

    smartScheduleBtn.addEventListener("click", function() {

        const pendingTasks = tasks.filter(function(task) {

            return !task.completed;

        });


        const priorityOrder = {

            High: 1,

            Medium: 2,

            Low: 3

        };


        pendingTasks.sort(function(a, b) {

            if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {

                return priorityOrder[a.priority] -
                    priorityOrder[b.priority];

            }

            return a.deadline.localeCompare(b.deadline);

        });


        if (!smartScheduleResult) return;

        smartScheduleResult.innerHTML = "";


        if (pendingTasks.length === 0) {

            smartScheduleResult.textContent = "No pending tasks!";

            return;

        }


        pendingTasks.forEach(function(task, index) {

            const item = document.createElement("p");

            item.textContent =
                (index + 1) + ". " +
                task.name + " - " +
                task.priority + " Priority - Deadline: " +
                task.deadline;

            smartScheduleResult.appendChild(item);

        });

    });

}


// ======================================
// 22. AUTOMATIC RESCHEDULING
// ======================================

if (rescheduleBtn) {

    rescheduleBtn.addEventListener("click", function() {

        let rescheduledCount = 0;

        const todayString = getTodayString();


        tasks = tasks.map(function(task) {

            if (!task.completed && task.deadline < todayString) {

                rescheduledCount++;

                return {

                    ...task,

                    deadline: todayString

                };

            }

            return task;

        });


        saveTasks();

        displayTasks();


        if (rescheduleMessage) {

            rescheduleMessage.textContent =
                rescheduledCount > 0
                    ? rescheduledCount + " overdue task(s) rescheduled!"
                    : "No overdue tasks found!";

        }

    });

}


// ======================================
// 23. DEADLINE REMINDERS
// ======================================

function displayDeadlineReminders() {

    const reminderList =
        document.getElementById("deadlineReminderList");

    if (!reminderList) return;


    reminderList.innerHTML = "";


    const today = new Date();

    today.setHours(0, 0, 0, 0);


    const pendingTasks = tasks.filter(function(task) {

        return !task.completed;

    });


    if (pendingTasks.length === 0) {

        reminderList.textContent = "No pending tasks!";

        return;

    }


    pendingTasks.forEach(function(task) {

        if (!task.deadline) return;


        const deadline = new Date(task.deadline + "T00:00:00");

        const difference = Math.round(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );


        const reminder = document.createElement("div");

        reminder.className = "reminder-item";


        if (difference < 0) {

            reminder.classList.add("overdue");

            reminder.textContent = "⚠️ OVERDUE: " + task.name;

        } else if (difference === 0) {

            reminder.classList.add("today");

            reminder.textContent = "🔴 TODAY: " + task.name;

        } else if (difference === 1) {

            reminder.classList.add("tomorrow");

            reminder.textContent = "🟡 TOMORROW: " + task.name;

        } else {

            reminder.classList.add("upcoming");

            reminder.textContent =
                "🟢 " + difference + " days left: " + task.name;

        }


        reminderList.appendChild(reminder);

    });

}


// ======================================
// 24. NOTIFICATION COUNTER
// ======================================

function updateNotificationCount() {

    const notificationCount =
        document.getElementById("notificationCount");

    if (!notificationCount) return;


    const todayString = getTodayString();


    const notifications = tasks.filter(function(task) {

        return !task.completed &&
            task.deadline <= todayString;

    });


    notificationCount.textContent = notifications.length;

}


// ======================================
// 25. BROWSER NOTIFICATIONS
// ======================================

if (enableNotifications) {

    enableNotifications.addEventListener("click", function() {

        if (!("Notification" in window)) {

            alert("Your browser does not support notifications!");

            return;

        }


        Notification.requestPermission().then(function(permission) {

            if (permission === "granted") {

                enableNotifications.textContent =
                    "Notifications Enabled";

                checkDeadlineNotifications();

            } else {

                alert("Please allow notifications from browser settings.");

            }

        });

    });

}


// ======================================
// 26. AUTOMATIC DEADLINE NOTIFICATIONS
// ======================================

function checkDeadlineNotifications() {

    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") return;


    const todayString = getTodayString();


    tasks.forEach(function(task) {

        if (task.completed || !task.deadline) return;


        if (task.deadline === todayString) {

            const taskKey = task.id + "-" + task.deadline;


            if (!notifiedTasks.has(taskKey)) {

                new Notification("Task Deadline Reminder!", {

                    body: task.name + " is due today!"

                });

                notifiedTasks.add(taskKey);

            }

        }

    });

}


// ======================================
// 27. DARK MODE
// ======================================

function initializeTheme() {

    if (!themeToggle) return;


    const savedTheme = localStorage.getItem("theme");


    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

        themeToggle.textContent = "☀️ Light Mode";

    } else {

        themeToggle.textContent = "🌙 Dark Mode";

    }


    themeToggle.addEventListener("click", function() {

        document.body.classList.toggle("dark-mode");


        if (document.body.classList.contains("dark-mode")) {

            localStorage.setItem("theme", "dark");

            themeToggle.textContent = "☀️ Light Mode";

        } else {

            localStorage.setItem("theme", "light");

            themeToggle.textContent = "🌙 Dark Mode";

        }

    });

}


// ======================================
// 28. STUDENT PROFILE
// ======================================

function saveProfile() {

    localStorage.setItem(
        "studentProfile",
        JSON.stringify(studentProfile)
    );

}


function displayProfile() {

    const displayName =
        document.getElementById("displayName");

    const displayCollege =
        document.getElementById("displayCollege");

    const displayCourse =
        document.getElementById("displayCourse");


    if (displayName) {
        displayName.textContent = studentProfile.name;
    }

    if (displayCollege) {
        displayCollege.textContent = studentProfile.college;
    }

    if (displayCourse) {
        displayCourse.textContent = studentProfile.course;
    }

}


if (editProfileBtn) {

    editProfileBtn.addEventListener("click", function() {

        const newName = prompt(
            "Enter your name:",
            studentProfile.name
        );

        if (newName === null || !newName.trim()) return;


        const newCollege = prompt(
            "Enter your college name:",
            studentProfile.college
        );

        if (newCollege === null || !newCollege.trim()) return;


        const newCourse = prompt(
            "Enter your course:",
            studentProfile.course
        );

        if (newCourse === null || !newCourse.trim()) return;


        studentProfile.name = newName.trim();

        studentProfile.college = newCollege.trim();

        studentProfile.course = newCourse.trim();


        saveProfile();

        displayProfile();

        alert("Profile updated successfully!");

    });

}


// ======================================
// 29. EXPORT TASKS TO CSV
// ======================================

if (exportCSV) {

    exportCSV.addEventListener("click", function() {

        if (tasks.length === 0) {

            alert("No tasks available to export!");

            return;

        }


        let csv = "Task Name,Deadline,Priority,Status\n";


        tasks.forEach(function(task) {

            const status = task.completed
                ? "Completed"
                : "Pending";


            const row = [

                task.name,

                task.deadline,

                task.priority,

                status

            ].map(function(value) {

                return '"' +
                    String(value).replace(/"/g, '""') +
                    '"';

            }).join(",");


            csv += row + "\n";

        });


        const blob = new Blob(
            ["\uFEFF" + csv],
            { type: "text/csv;charset=utf-8;" }
        );


        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "My_Tasks.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function() {
            URL.revokeObjectURL(url);
        }, 1000);

    });

}


// ======================================
// 30. EXPORT TASKS TO PDF
// ======================================

if (exportPDF) {

    exportPDF.addEventListener("click", function() {

        if (tasks.length === 0) {

            alert("No tasks available to export!");

            return;

        }


        if (!window.jspdf) {

            alert("PDF library is not loaded!");

            return;

        }


        const { jsPDF } = window.jspdf;

        const doc = new jsPDF();


        doc.setFontSize(20);

        doc.text("My Student Planner Tasks", 20, 20);


        let y = 40;


        tasks.forEach(function(task, index) {

            if (y > 260) {

                doc.addPage();

                y = 20;

            }


            doc.setFontSize(12);

            doc.text(
                doc.splitTextToSize(
                    "Task " + (index + 1) + ": " + task.name,
                    170
                ),
                20,
                y
            );


            y += 10;

            doc.text("Deadline: " + task.deadline, 20, y);

            y += 8;

            doc.text("Priority: " + task.priority, 20, y);

            y += 8;

            doc.text(
                "Status: " +
                (task.completed ? "Completed" : "Pending"),
                20,
                y
            );

            y += 15;

        });


        doc.save("My_Tasks.pdf");

    });

}


// ======================================
// 31. WEEKLY STUDY REPORT
// ======================================

function updateWeeklyReport() {

    const report = document.getElementById("weeklyReportContent");

    if (!report) return;


    const today = new Date();

    const startOfWeek = new Date(today);

    startOfWeek.setDate(
        today.getDate() - ((today.getDay() + 6) % 7)
    );

    startOfWeek.setHours(0, 0, 0, 0);


    const endOfWeek = new Date(startOfWeek);

    endOfWeek.setDate(startOfWeek.getDate() + 7);


    const completedThisWeek = tasks.filter(function(task) {

        if (!task.completed || !task.completedAt) {
            return false;
        }

        const date = new Date(task.completedAt);

        return date >= startOfWeek && date < endOfWeek;

    });


    const pending = tasks.filter(function(task) {

        return !task.completed;

    }).length;


    const total = completedThisWeek.length + pending;

    const percentage = total > 0
        ? Math.round((completedThisWeek.length / total) * 100)
        : 0;


    report.innerHTML = "";


    const completedText = document.createElement("p");

    completedText.textContent =
        "Tasks completed this week: " + completedThisWeek.length;


    const pendingText = document.createElement("p");

    pendingText.textContent =
        "Currently pending tasks: " + pending;


    const progressText = document.createElement("p");

    progressText.textContent =
        "Weekly productivity: " + percentage + "%";


    report.appendChild(completedText);

    report.appendChild(pendingText);

    report.appendChild(progressText);

}


// ======================================
// 32. WEEKLY PROGRESS CHART
// ======================================

function createWeeklyChart() {

    const chartCanvas =
        document.getElementById("weeklyChart");


    if (!chartCanvas || typeof Chart === "undefined") return;


    const today = new Date();

    const startOfWeek = new Date(today);

    startOfWeek.setDate(
        today.getDate() - ((today.getDay() + 6) % 7)
    );

    startOfWeek.setHours(0, 0, 0, 0);


    const dayNames = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ];


    const dailyCounts = [0, 0, 0, 0, 0, 0, 0];


    tasks.forEach(function(task) {

        if (!task.completed || !task.completedAt) return;


        const completedDate = new Date(task.completedAt);

        const completedDay = new Date(
            completedDate.getFullYear(),
            completedDate.getMonth(),
            completedDate.getDate()
        );


        const dayDifference = Math.floor(

            (completedDay - startOfWeek) /
            (1000 * 60 * 60 * 24)

        );


        if (dayDifference >= 0 && dayDifference < 7) {

            dailyCounts[dayDifference]++;

        }

    });


    if (weeklyChartInstance) {

        weeklyChartInstance.destroy();

    }


    weeklyChartInstance = new Chart(chartCanvas, {

        type: "bar",

        data: {

            labels: dayNames,

            datasets: [{

                label: "Completed Tasks",

                data: dailyCounts,

                backgroundColor: "#2563eb",

                borderRadius: 8

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {
                        precision: 0
                    }

                }

            }

        }

    });

}


// ======================================
// 33. SMART RECOMMENDATIONS
// ======================================

function updateRecommendations() {

    const recommendationsList =
        document.getElementById("recommendationsList");

    if (!recommendationsList) return;


    recommendationsList.innerHTML = "";


    const today = new Date();

    today.setHours(0, 0, 0, 0);


    const pendingTasks = tasks.filter(function(task) {

        return !task.completed;

    });


    if (tasks.length === 0) {

        showRecommendation(
            "📝",
            "Add your first task to get smart recommendations."
        );

        return;

    }


    if (pendingTasks.length === 0) {

        showRecommendation(
            "🎉",
            "Excellent! All your tasks are completed."
        );

        return;

    }


    const recommendations = [];


    const overdueTasks = pendingTasks.filter(function(task) {

        return task.deadline < getTodayString();

    });


    if (overdueTasks.length > 0) {

        recommendations.push({

            icon: "⏰",

            message:
                "You have " + overdueTasks.length +
                " overdue task(s). Review their deadlines."

        });

    }


    const highPriorityTasks = pendingTasks.filter(function(task) {

        return task.priority.toLowerCase() === "high";

    });


    if (highPriorityTasks.length > 0) {

        recommendations.push({

            icon: "🔴",

            message:
                "You have " + highPriorityTasks.length +
                " high-priority task(s). Consider completing these first."

        });

    }


    const todayTasks = pendingTasks.filter(function(task) {

        return task.deadline === getTodayString();

    });


    if (todayTasks.length > 0) {

        recommendations.push({

            icon: "📅",

            message:
                todayTasks.length +
                " task(s) have a deadline today."

        });

    }


    const priorityOrder = {

        high: 1,

        medium: 2,

        low: 3

    };


    const sortedTasks = [...pendingTasks].sort(function(a, b) {

        const priorityA =
            priorityOrder[a.priority.toLowerCase()] || 4;

        const priorityB =
            priorityOrder[b.priority.toLowerCase()] || 4;


        if (priorityA !== priorityB) {

            return priorityA - priorityB;

        }

        return a.deadline.localeCompare(b.deadline);

    });


    const nextTask = sortedTasks[0];


    if (nextTask) {

        recommendations.push({

            icon: "🎯",

            message:
                "Your suggested next task is: " +
                nextTask.name

        });

    }


    if (recommendations.length === 0) {

        recommendations.push({

            icon: "💡",

            message:
                "Keep following your timetable and complete your pending tasks."

        });

    }


    recommendations.forEach(function(item) {

        showRecommendation(item.icon, item.message);

    });


}


// Helper function

function showRecommendation(iconText, messageText) {

    const recommendationsList =
        document.getElementById("recommendationsList");

    if (!recommendationsList) return;


    const card = document.createElement("div");

    card.className = "recommendation-card";


    const icon = document.createElement("span");

    icon.textContent = iconText;


    const message = document.createElement("p");

    message.textContent = messageText;


    card.appendChild(icon);

    card.appendChild(message);


    recommendationsList.appendChild(card);

}


// ======================================
// 34. DOWNLOAD BACKUP
// ======================================

if (backupBtn) {

    backupBtn.addEventListener("click", function() {

        try {

            const backupData = {

                appName: "Smart Student Planner",

                version: 1,

                backupDate: new Date().toISOString(),

                tasks: tasks,

                schedules: schedules,

                studentProfile: studentProfile,

                theme: localStorage.getItem("theme") || "light"

            };


            const jsonData = JSON.stringify(
                backupData,
                null,
                4
            );


            const blob = new Blob(

                [jsonData],

                { type: "application/json" }

            );


            const url = URL.createObjectURL(blob);


            const link = document.createElement("a");

            link.href = url;

            link.download =
                "Student_Planner_Backup_" +
                new Date().toISOString().slice(0, 10) +
                ".json";


            document.body.appendChild(link);

            link.click();

            link.remove();


            setTimeout(function() {

                URL.revokeObjectURL(url);

            }, 1000);


            alert("Backup downloaded successfully!");


        } catch (error) {

            console.error("Backup Error:", error);

            alert("Unable to download backup!");

        }

    });

}


// ======================================
// 35. RESTORE BACKUP
// ======================================

if (restoreBtn) {

    restoreBtn.addEventListener("click", async function() {

        if (!restoreFile || !restoreFile.files.length) {

            alert("Please select a backup JSON file first!");

            return;

        }


        const file = restoreFile.files[0];


        if (!file.name.toLowerCase().endsWith(".json")) {

            alert("Please select a valid JSON backup file!");

            return;

        }


        try {

            const fileText = await file.text();

            const backupData = JSON.parse(fileText);


            // VALIDATE BACKUP

            if (
                !backupData ||
                backupData.appName !== "Smart Student Planner" ||
                !Array.isArray(backupData.tasks) ||
                !Array.isArray(backupData.schedules)
            ) {

                throw new Error("Invalid backup file format!");

            }


            // VALIDATE TASKS

            const validTasks = backupData.tasks.every(function(task) {

                return (
                    task &&
                    typeof task === "object" &&
                    task.name &&
                    typeof task.name === "string" &&
                    typeof task.deadline === "string" &&
                    ["High", "Medium", "Low"].includes(task.priority) &&
                    typeof task.completed === "boolean"
                );

            });


            if (!validTasks) {

                throw new Error("Backup contains invalid task data!");

            }


            // VALIDATE SCHEDULES

            const validSchedules = backupData.schedules.every(function(schedule) {

                return (
                    schedule &&
                    typeof schedule.time === "string" &&
                    typeof schedule.subject === "string"
                );

            });


            if (!validSchedules) {

                throw new Error("Backup contains invalid schedule data!");

            }


            // CONFIRM RESTORE

            const confirmation = confirm(

                "Restoring this backup will replace your current tasks and schedules.\n\n" +

                "Are you sure you want to continue?"

            );


            if (!confirmation) return;


            // RESTORE DATA

            tasks = backupData.tasks;

            schedules = backupData.schedules;


            if (backupData.studentProfile) {

                studentProfile = backupData.studentProfile;

            }


            // SAVE TO LOCAL STORAGE

            saveTasks();

            saveSchedules();

            saveProfile();


            // RESTORE THEME

            if (
                backupData.theme === "dark" ||
                backupData.theme === "light"
            ) {

                localStorage.setItem(
                    "theme",
                    backupData.theme
                );

            }


            // RESET FILTER

            currentFilter = "all";


            document.querySelectorAll("[data-filter]").forEach(function(button) {

                button.classList.toggle(
                    "active",
                    button.dataset.filter === "all"
                );

            });


            if (searchTaskInput) {

                searchTaskInput.value = "";

            }


            // UPDATE ALL SECTIONS

            displayTasks();

            displaySchedules();

            displayProfile();

            initializeTheme();

            updateDashboard();

            updateRecommendations();

            updateWeeklyReport();

            createWeeklyChart();


            // RESET FILE INPUT

            restoreFile.value = "";


            alert("Backup restored successfully!");


        } catch (error) {

            console.error("Restore Error:", error);

            alert(
                "Restore failed!\n\n" +
                "Please select a valid Smart Student Planner backup file."
            );

        }

    });

}


// ======================================
// 36. INITIALIZE PLANNER
// ======================================

function initializePlanner() {

    displayTasks();

    displaySchedules();

    displayProfile();

    initializeTheme();

    updateDashboard();

    updateRecommendations();

    updateWeeklyReport();

    createWeeklyChart();

    checkDeadlineNotifications();

}


// ======================================
// 37. START PLANNER
// ======================================

initializePlanner();


// ======================================
// 38. CHECK NOTIFICATIONS EVERY MINUTE
// ======================================

setInterval(function() {

    checkDeadlineNotifications();

}, 60000);

// ======================================
// PWA SERVICE WORKER REGISTRATION
// ======================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./service-worker.js")

            .then(registration => {

                console.log(
                    "Service Worker Registered Successfully!",
                    registration
                );

            })

            .catch(error => {

                console.log(
                    "Service Worker Registration Failed:",
                    error
                );

            });

    });

}
