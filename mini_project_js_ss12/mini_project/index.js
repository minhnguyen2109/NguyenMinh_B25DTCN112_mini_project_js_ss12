const students = [];

let nextId = 1;

function generateId() {
    return `SV${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function isValidAge(age) {
    return !isNaN(age) && age >= 16 && age <= 60;
}

function isValidGpa(gpa) {
    return !isNaN(gpa) && gpa >= 0 && gpa <= 10;
}

function isValidStatus(status) {
    return status === "active" || status === "inactive";
}

function findStudentIndex(id) {
    return students.findIndex(s => s.id === id);
}

function findStudent(id) {
    return students.find(s => s.id === id);
}

function createStudent() {
    console.log("=== Create Student ===");
    let id = prompt("Enter student ID (unique):");
    if (!id) {
        alert("ID cannot be empty.");
        return;
    }
    if (findStudent(id)) {
        alert("ID already exists.");
        return;
    }

    let name = prompt("Enter name:");
    if (!name) {
        alert("Name cannot be empty.");
        return;
    }

    let age = parseInt(prompt("Enter age (16-60):"));
    if (!isValidAge(age)) {
        alert("Invalid age. Must be between 16 and 60.");
        return;
    }

    let gpa = parseFloat(prompt("Enter GPA (0.0 - 10.0):"));
    if (!isValidGpa(gpa)) {
        alert("Invalid GPA. Must be between 0.0 and 10.0.");
        return;
    }

    let status = prompt("Enter status (active/inactive):").toLowerCase();
    if (!isValidStatus(status)) {
        alert("Status must be 'active' or 'inactive'.");
        return;
    }

    const now = Date.now();
    const newStudent = {
        id,
        name,
        age,
        gpa,
        status,
        createdAt: now,
        updatedAt: now,
        deletedAt: null
    };
    students.push(newStudent);
    alert("Student added successfully!");
}

function updateStudent() {
    console.log("=== Update Student ===");
    let id = prompt("Enter student ID to update:");
    if (!id) {
        alert("ID cannot be empty.");
        return;
    }
    let student = findStudent(id);
    if (!student) {
        alert("Student not found.");
        return;
    }

    let updates = {};

    let name = prompt(`Enter new name (current: ${student.name}) (leave empty to keep):`);
    if (name !== "") updates.name = name;

    let ageInput = prompt(`Enter new age (current: ${student.age}) (leave empty to keep):`);
    if (ageInput !== "") {
        let age = parseInt(ageInput);
        if (!isValidAge(age)) {
            alert("Invalid age. Update cancelled.");
            return;
        }
        updates.age = age;
    }

    let gpaInput = prompt(`Enter new GPA (current: ${student.gpa}) (leave empty to keep):`);
    if (gpaInput !== "") {
        let gpa = parseFloat(gpaInput);
        if (!isValidGpa(gpa)) {
            alert("Invalid GPA. Update cancelled.");
            return;
        }
        updates.gpa = gpa;
    }

    let statusInput = prompt(`Enter new status (current: ${student.status}) (leave empty to keep):`).toLowerCase();
    if (statusInput !== "") {
        if (!isValidStatus(statusInput)) {
            alert("Invalid status. Update cancelled.");
            return;
        }
        updates.status = statusInput;
    }

    if (Object.keys(updates).length === 0) {
        alert("No changes made.");
        return;
    }

    if (updates.status === "active" && student.status === "inactive") {
        updates.deletedAt = null;
    } else if (updates.status === "inactive" && student.status === "active") {
        updates.deletedAt = Date.now();
    }

    updates.updatedAt = Date.now();

    Object.assign(student, updates);
    alert("Student updated successfully!");
}

function softDeleteStudent() {
    console.log("=== Soft Delete Student ===");
    let id = prompt("Enter student ID to delete:");
    if (!id) {
        alert("ID cannot be empty.");
        return;
    }
    let student = findStudent(id);
    if (!student) {
        alert("Student not found.");
        return;
    }
    if (student.status === "inactive") {
        alert("Student is already inactive.");
        return;
    }
    let confirm = prompt(`Are you sure you want to soft delete ${student.name}? (yes/no):`).toLowerCase();
    if (confirm === "yes") {
        student.status = "inactive";
        student.deletedAt = Date.now();
        student.updatedAt = Date.now();
        alert("Student soft deleted.");
    } else {
        alert("Delete cancelled.");
    }
}

function restoreStudent() {
    console.log("=== Restore Student ===");
    let id = prompt("Enter student ID to restore:");
    if (!id) {
        alert("ID cannot be empty.");
        return;
    }
    let student = findStudent(id);
    if (!student) {
        alert("Student not found.");
        return;
    }
    if (student.status === "active") {
        alert("Student is already active.");
        return;
    }
    student.status = "active";
    student.deletedAt = null;
    student.updatedAt = Date.now();
    alert("Student restored.");
}

function viewStudents() {
    console.log("=== View Students ===");

    let searchTerm = prompt("Enter name to search (leave empty for no search):").toLowerCase();

    let filterStatus = prompt("Filter by status (active/inactive/all):").toLowerCase();
    if (!["active", "inactive", "all"].includes(filterStatus)) {
        alert("Invalid filter, defaulting to 'all'.");
        filterStatus = "all";
    }

    let sortOrder = prompt("Sort GPA ascending (asc) or descending (desc)? (asc/desc):").toLowerCase();
    if (sortOrder !== "asc" && sortOrder !== "desc") {
        alert("Invalid sort, defaulting to ascending.");
        sortOrder = "asc";
    }

    let processed = students.slice();

    if (searchTerm) {
        processed = processed.filter(s => s.name.toLowerCase().includes(searchTerm));
    }

    if (filterStatus !== "all") {
        processed = processed.filter(s => s.status === filterStatus);
    }

    processed.sort((a, b) => {
        if (sortOrder === "asc") {
            return a.gpa - b.gpa;
        } else {
            return b.gpa - a.gpa;
        }
    });

    const pageSize = 5;
    let totalRecords = processed.length;
    let totalPages = Math.ceil(totalRecords / pageSize);
    if (totalPages === 0) totalPages = 1;
    let currentPage = 1;

    function displayPage(page) {
        if (page < 1 || page > totalPages) {
            alert("Invalid page.");
            return;
        }
        let start = (page - 1) * pageSize;
        let end = start + pageSize;
        let pageData = processed.slice(start, end);

        console.log(`\n--- Page ${page}/${totalPages} | Total records: ${totalRecords} ---`);
        if (pageData.length === 0) {
            console.log("No students to display.");
        } else {
            console.table(pageData);
        }
        console.log("--------------------------------");
    }

    displayPage(currentPage);

    let nav = true;
    while (nav) {
        let choice = prompt("Navigation: (n)ext, (p)rev, (f)irst, (l)ast, (e)xit").toLowerCase();
        switch (choice) {
            case "n":
                if (currentPage < totalPages) {
                    currentPage++;
                    displayPage(currentPage);
                } else {
                    alert("Already on last page.");
                }
                break;
            case "p":
                if (currentPage > 1) {
                    currentPage--;
                    displayPage(currentPage);
                } else {
                    alert("Already on first page.");
                }
                break;
            case "f":
                currentPage = 1;
                displayPage(currentPage);
                break;
            case "l":
                currentPage = totalPages;
                displayPage(currentPage);
                break;
            case "e":
                nav = false;
                break;
            default:
                alert("Invalid choice.");
        }
    }
}

function analyticsDashboard() {
    console.log("=== Analytics Dashboard ===");

    const total = students.length;

    const activeCount = students.filter(s => s.status === "active").length;
    const inactiveCount = students.filter(s => s.status === "inactive").length;
    const activePercent = total ? ((activeCount / total) * 100).toFixed(2) : 0;
    const inactivePercent = total ? ((inactiveCount / total) * 100).toFixed(2) : 0;

    console.log(`Total students: ${total}`);
    console.log(`Active: ${activeCount} (${activePercent}%)`);
    console.log(`Inactive: ${inactiveCount} (${inactivePercent}%)`);

    const overallGpa = students.reduce((sum, s) => sum + s.gpa, 0) / (total || 1);
    console.log(`Overall average GPA: ${overallGpa.toFixed(2)}`);

    const gpaByStatus = students.reduce((acc, s) => {
        if (!acc[s.status]) {
            acc[s.status] = { sum: 0, count: 0 };
        }
        acc[s.status].sum += s.gpa;
        acc[s.status].count += 1;
        return acc;
    }, {});
    for (let status in gpaByStatus) {
        let avg = gpaByStatus[status].sum / gpaByStatus[status].count;
        console.log(`Average GPA for ${status}: ${avg.toFixed(2)}`);
    }

    const sortedByGpa = [...students].sort((a, b) => b.gpa - a.gpa);
    const top5Gpa = sortedByGpa.slice(0, 5);
    console.log("\nTop 5 highest GPA:");
    top5Gpa.forEach((s, i) => console.log(`${i + 1}. ${s.name} - GPA: ${s.gpa}`));

    const sortedByAge = [...students].sort((a, b) => a.age - b.age);
    const top5Youngest = sortedByAge.slice(0, 5);
    console.log("\nTop 5 youngest students:");
    top5Youngest.forEach((s, i) => console.log(`${i + 1}. ${s.name} - Age: ${s.age}`));

    const gpaZero = students.filter(s => s.gpa === 0);
    const gpaLow = students.filter(s => s.gpa < 3.0);
    console.log("\nRisk Report:");
    console.log(`Students with GPA = 0: ${gpaZero.length}`);
    gpaZero.forEach(s => console.log(` - ${s.name} (ID: ${s.id})`));
    console.log(`Students with GPA < 3.0: ${gpaLow.length}`);
    gpaLow.forEach(s => console.log(` - ${s.name} (ID: ${s.id})`));
    console.log(`Total at risk (GPA < 3.0): ${gpaLow.length}`);

    const distribution = students.reduce((acc, s) => {
        let gpa = s.gpa;
        let group;
        if (gpa < 3) group = "Yếu (0-<3)";
        else if (gpa < 5) group = "Trung bình (3-<5)";
        else if (gpa < 7) group = "Khá (5-<7)";
        else if (gpa < 9) group = "Giỏi (7-<9)";
        else group = "Xuất sắc (9-10)";
        acc[group] = (acc[group] || 0) + 1;
        return acc;
    }, {});
    console.log("\nAcademic Distribution:");
    for (let group in distribution) {
        console.log(`${group}: ${distribution[group]}`);
    }
}

function main() {
    let choice;
    do {
        choice = prompt(`
==== STUDENT MANAGER ADVANCED ====
1. Create Student
2. Update Student
3. Soft Delete Student
4. Restore Student
5. View Students
6. Analytics Dashboard
7. Exit
Enter your choice (1-7):`);
        switch (choice) {
            case "1":
                createStudent();
                break;
            case "2":
                updateStudent();
                break;
            case "3":
                softDeleteStudent();
                break;
            case "4":
                restoreStudent();
                break;
            case "5":
                viewStudents();
                break;
            case "6":
                analyticsDashboard();
                break;
            case "7":
                alert("Goodbye!");
                break;
            default:
                alert("Invalid choice. Please enter 1-7.");
        }
    } while (choice !== "7");
}

main();