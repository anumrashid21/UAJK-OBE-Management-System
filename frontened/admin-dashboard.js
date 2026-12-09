// ================= API URL =================

const API = "http://localhost:3000";


// ================= LOAD ADMIN DATA =================

window.onload = function(){ 
    loadDashboardCounts(); 
};


// ================= DASHBOARD COUNTS =================//
async function loadDashboardCounts(){ 

try{

const token = localStorage.getItem("token");

const response = await fetch(
`${API}/api/admin/dashboard/counts`,
{
    headers:{
        "Authorization":"Bearer " + token
    }
}
);

const data = await response.json();

console.log(data);

document.getElementById("teacherCount").textContent = data.teachers;

document.getElementById("studentCount").textContent = data.students;

document.getElementById("courseCount").textContent = data.courses;

document.getElementById("enrollmentCount").textContent = data.enrollment;
}

catch(error){

console.log("Dashboard Error:",error);

}


}
// ================= CHANGE DP =================


function changeDP(){


let imageInput = document.createElement("input");


imageInput.type="file";

imageInput.accept="image/*";



imageInput.onchange=function(e){


let file=e.target.files[0];



let reader=new FileReader();



reader.onload=function(){


document.getElementById("adminImage").src =
reader.result;



let admin =
JSON.parse(localStorage.getItem("adminData"))
|| {};



admin.image=reader.result;



localStorage.setItem(
"adminData",
JSON.stringify(admin)
);



}



reader.readAsDataURL(file);



}



imageInput.click();



}

// ================= EDIT PROFILE =================



function editProfile(){


let oldName =
document.getElementById("adminName").innerText;



let newName =
prompt(
"Enter Admin Name",
oldName
);



if(newName){



document.getElementById("adminName").innerText =
newName;



let admin =
JSON.parse(localStorage.getItem("adminData"))
|| {};



admin.name=newName;



localStorage.setItem(
"adminData",
JSON.stringify(admin)
);



alert("Profile Updated");



}



}

// ================= LOGOUT =================//
function logout(){



localStorage.removeItem("token");

localStorage.removeItem("adminData");



window.location.href="login.html";


}
function showSection(id) {

    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");

    const programSessionSection = document.getElementById(
        "dashboardProgramSessionSection"
    );

    // Dashboard cards aur reports hide karo
    if (cards) cards.style.display = "none";
    if (reports) reports.style.display = "none";

    if (programSessionSection) {
        programSessionSection.style.display = "none";
        programSessionSection.classList.add("hidden");
    }

    // Saare sections hide karo
    document.querySelectorAll(".section, .content-section").forEach(section => {
        section.classList.add("hidden");
        section.style.display = "none";
    });

    // Dashboard select hone par
    if (id === "dashboard" || id === "dashboardSection") {

        if (cards) cards.style.display = "grid";
        if (reports) reports.style.display = "block";

        if (programSessionSection) {
            programSessionSection.classList.remove("hidden");
            programSessionSection.style.display = "block";
        }

        return;
    }

    // Selected section show karo
    const selectedSection = document.getElementById(id);

    if (selectedSection) {
        selectedSection.classList.remove("hidden");
        selectedSection.style.display = "block";
    } else {
        console.error("Section nahi mila:", id);
        alert("Section nahi mila: " + id);
    }
}
function closeTeacherSection() {

    document.getElementById("teacherSection").classList.add("hidden");

    document.querySelector(".cards").style.display = "grid";
    document.querySelector(".reports").style.display = "block";

    const programSessionSection = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (programSessionSection) {
        programSessionSection.style.display = "block";
    }
}

// ================= LOAD TEACHERS ================= //

async function loadTeachers(){

    try{

        const token = localStorage.getItem("token");

        const response = await fetch(
            `${API}/teacher/my-department`,
            {
            
                headers:{
                    "Authorization":"Bearer " + token
                }
            }
        );


        if(!response.ok){

            const error = await response.json();
            console.log(error);
            alert(error.message || "Server Error");
            return;

        }


        const teachers = await response.json();

        console.log("Teachers Data:", teachers);



        const tbody = document.querySelector("#teacherTable tbody");

        tbody.innerHTML = "";


        if(teachers.length === 0){

            tbody.innerHTML = `
            <tr>
                <td colspan="4">
                    No teachers found in your department
                </td>
            </tr>
            `;

            return;
        }



        teachers.forEach(teacher => {


            tbody.innerHTML += `

            <tr>

                <td>${teacher.teacher_id}</td>

                <td>${teacher.name}</td>

                <td>${teacher.email}</td>

                <td>${teacher.dept_id}</td>

            </tr>

            `;


        });


    }
    catch(error){

        console.log("Load Teachers Error:", error);

    }

}

function closeStudentSection() {

    document.getElementById("studentSection").classList.add("hidden");
    document.getElementById("studentSection").style.display = "none";

    document.querySelector(".cards").style.display = "grid";
    document.querySelector(".reports").style.display = "block";

    const programSessionSection = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (programSessionSection) {
        programSessionSection.classList.remove("hidden");
        programSessionSection.style.display = "block";
    }
}
function openStudentSection() {

    document.querySelector(".cards").style.display = "none";
    document.querySelector(".reports").style.display = "none";

    document.getElementById("studentSection").classList.remove("hidden");

    loadStudents();

}

/* ================= LOAD DEPARTMENT STUDENTS ================= */

async function loadStudents() {

    const token = localStorage.getItem("token");
    const tbody = document.querySelector("#studentTable tbody");

    if (!tbody) {
        console.error("Student table body not found.");
        return;
    }

    try {

        /*
          Program dropdown ki ID yahan set karni hai.
          Neeche common IDs check ki ja rahi hain.
        */

        const programDropdown =
            document.getElementById("studentProgramSelect") ||
            document.getElementById("studentProgram") ||
            document.getElementById("programSelect");

        let url = `${API}/student/my-department`;

        // Program selected ho to sirf usi Program ke students
        if (programDropdown && programDropdown.value) {
            url += `?program_id=${encodeURIComponent(programDropdown.value)}`;
        }

        const response = await fetch(url, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const students = await response.json();

        console.log("STUDENT API URL:", url);
        console.log("STUDENT API RESPONSE:", students);
        console.log("API STATUS:", response.status);

        if (!response.ok) {
            throw new Error(
                students.message || "Failed to load students."
            );
        }

        if (!Array.isArray(students)) {
            throw new Error("Invalid student data received.");
        }

        tbody.innerHTML = "";

        if (students.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7">No students found.</td>
                </tr>
            `;
            return;
        }

        students.forEach(student => {

            tbody.innerHTML += `
                <tr>
                    <td>${student.student_id ?? ""}</td>
                    <td>${student.name ?? ""}</td>
                    <td>${student.email ?? ""}</td>
                    <td>${student.roll_no ?? ""}</td>
                    <td>${student.registration_no ?? ""}</td>
                    <td>${student.program_name ?? ""}</td>
                    <td>${student.session_name ?? "Not Assigned"}</td>
                </tr>
            `;

        });

    } catch (error) {

        console.error("Load students error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load students.</td>
            </tr>
        `;

    }

}
// ================= LOAD COURSES =================
async function loadCourses(){ 

    try{ 

        const token = localStorage.getItem("token"); 

        const response = await fetch( 
            `${API}/course`, 
            { 
                headers:{ 
                    "Authorization":"Bearer " + token 
                } 
            } 
        ); 


        if(!response.ok){ 

            const errorText = await response.text(); 

            console.log("Course API Error:", errorText); 

            alert("Unable to load courses"); 

            return; 

        } 


        const courses = await response.json(); 

        console.log("Courses Data:", courses); 


        const tbody = 
            document.querySelector("#courseTable tbody"); 


        tbody.innerHTML = ""; 


        if(!courses || courses.length === 0){ 

            tbody.innerHTML = ` 
                <tr> 
                    <td colspan="5"> 
                        No courses found 
                    </td> 
                </tr> 
            `; 

            return; 

        } 


        courses.forEach(course => { 

            tbody.innerHTML += ` 

                <tr> 

                    <td> 
                        ${course.course_id} 
                    </td> 

                    <td> 
                        ${course.course_code} 
                    </td> 

                    <td> 
                        ${course.title} 
                    </td> 

                    <td> 
                        ${course.credit_hours} 
                    </td> 

                    <td> 

                        <button 
                            class="edit-btn" 
                            onclick="editCourse(${course.course_id})" 
                        > 
                            <i class="fa fa-edit"></i> 
                            Edit 
                        </button> 


                        <button 
                            class="delete-btn" 
                            onclick="deleteCourse(${course.course_id})" 
                        > 
                            <i class="fa fa-trash"></i> 
                            Delete 
                        </button> 

                    </td> 

                </tr> 

            `; 

        }); 


    } 
    catch(error){ 

        console.log("Load Courses Error:", error); 

        alert("Error loading courses"); 

    } 

}
// ================= SHOW COURSE FORM =================

function showAddCourseForm(){

    document
        .getElementById("courseForm")
        .classList.remove("hidden");

}



// ================= HIDE COURSE FORM =================

function hideCourseForm(){

    document
        .getElementById("courseForm")
        .classList.add("hidden");


    document.getElementById("courseCode").value = "";

    document.getElementById("courseName").value = "";

    document.getElementById("creditHours").value = "";

}



// ================= ADD COURSE =================
async function addCourse() {
    const courseCode = document.getElementById("courseCode").value.trim().toUpperCase();
    const courseName = document.getElementById("courseName").value
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase());
    const creditHours = document.getElementById("creditHours").value;

    // Validation
    if (!courseCode) {
        alert("Please enter course code");
        return;
    }
if (!/^[A-Za-z]{2,5}-?[0-9]{2,4}$/.test(courseCode)) {
    alert("Invalid course code. Example: CS-301 or CS301");
    return;
}
    if (!courseName) {
        alert("Please enter course title");
        return;
    }
if (!/^[A-Za-z][A-Za-z\s&.-]{2,99}$/.test(courseName)) {
    alert("Course title must contain letters only and may include spaces, &, . or -");
    return;
}
    if (!creditHours) {
        alert("Please enter credit hours");
        return;
    }

    if (Number(creditHours) < 1 || Number(creditHours) > 6) {
        alert("Credit hours must be between 1 and 6");
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/course`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                course_code: courseCode,
                title: courseName,
                credit_hours: Number(creditHours)
            })
        });

        const data = await response.text();

        console.log("Create Course Response:", data);

        if (!response.ok) {
            alert(data || "Course could not be created");
            return;
        }

        alert("Course created successfully");

        // Clear form
        document.getElementById("courseCode").value = "";
        document.getElementById("courseName").value = "";
        document.getElementById("creditHours").value = "";

        // Hide form
        hideCourseForm();

        // IMPORTANT:
        // Newly created course immediately appears in table
        await loadCourses();

        // Update dashboard course count
        loadDashboardCounts();

    } catch (error) {
        console.log("Add Course Error:", error);
        alert("Server error while creating course");
    }
}
async function editCourse(courseId){

    try{

        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/course/${courseId}`, {

            headers:{
                "Authorization":"Bearer " + token
            }

        });

        if(!response.ok){

            const errorText = await response.text();

            console.log("Edit Course API Error:", errorText);

            alert("Unable to load course data");
            return;

        }

        const course = await response.json();

        if(!course){

            alert("Course not found");
            return;

        }

        // Fill edit form

        document.getElementById("editCourseId").value =
            course.course_id;

        document.getElementById("editCourseCode").value =
            course.course_code;

        document.getElementById("editCourseName").value =
            course.title;

        document.getElementById("editCreditHours").value =
            course.credit_hours;


        // Show edit form

        document
            .getElementById("editCourseForm")
            .classList.remove("hidden");


        // Hide add form

        document
            .getElementById("courseForm")
            .classList.add("hidden");


        // Scroll to edit form

        document
            .getElementById("editCourseForm")
            .scrollIntoView({
                behavior:"smooth",
                block:"start"
            });

    }
    catch(error){

        console.log("Edit Course Load Error:", error);

        alert("Error loading course data");

    }

}

// ================= ACADEMIC SESSION VALIDATION =================

function isValidAcademicSession(session) {

    const pattern = /^\d{4}-\d{2}-(I|II|III|IV|V|VI|VII|VIII)$/;

    return pattern.test(session);

}

// ================= UPDATE COURSE =================

async function updateCourse(){

    const courseId =
        document.getElementById("editCourseId").value;
const courseCode = document.getElementById("editCourseCode").value.trim().toUpperCase();
    const courseName = document.getElementById("editCourseName").value
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase());

    const creditHours =
        document.getElementById("editCreditHours").value;


    // Validation

    if(
        !courseCode ||
        !courseName ||
        !creditHours
    ){

        alert("Please fill all course fields");
        return;

    }
if (!/^[A-Za-z]{2,5}-?[0-9]{2,4}$/.test(courseCode)) {
    alert("Invalid course code. Example: CS-301 or CS301");
    return;
}

if (!/^[A-Za-z][A-Za-z\s&.-]{2,99}$/.test(courseName)) {
    alert("Course title must contain letters only and may include spaces, &, . or -");
    return;
}
if (!/^[A-Za-z]{2,5}-?[0-9]{2,4}$/.test(courseCode)) {
    alert("Invalid course code. Example: CS-301 or CS301");
    return;
}

if (!/^[A-Za-z][A-Za-z\s&.-]{2,99}$/.test(courseName)) {
    alert("Course title must contain letters only and may include spaces, &, . or -");
    return;
}

if (Number(creditHours) < 1 || Number(creditHours) > 6) {
    alert("Credit hours must be between 1 and 6");
    return;
}

    try{

        const token = localStorage.getItem("token");

        const response = await fetch(
            `${API}/course/${courseId}`,
            {
                method:"PUT",

                headers:{
                    "Content-Type":"application/json",
                    "Authorization":"Bearer " + token
                },

                body:JSON.stringify({

                    course_code: courseCode,

                    title: courseName,

                    credit_hours: Number(creditHours)

                })
            }
        );


        const data = await response.text();

        console.log("Update Course Response:", data);


        if(!response.ok){

            alert("Course could not be updated");
            return;

        }


        alert("Course updated successfully");


        // Hide edit form

        hideEditCourseForm();


        // Reload courses

        loadCourses();


        // Update dashboard count

        loadDashboardCounts();

    }
    catch(error){

        console.log("Update Course Error:", error);

        alert("Server error while updating course");

    }

}


// ================= HIDE EDIT COURSE FORM =================

function hideEditCourseForm(){

    document
        .getElementById("editCourseForm")
        .classList.add("hidden");


    document.getElementById("editCourseId").value = "";

    document.getElementById("editCourseCode").value = "";

    document.getElementById("editCourseName").value = "";

    document.getElementById("editCreditHours").value = "";

}
// ================= DELETE COURSE =================

async function deleteCourse(courseId){

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this course?"
        );


    if(!confirmDelete){

        return;

    }


    try{

        const token = localStorage.getItem("token");


        const response = await fetch(
            `${API}/course/${courseId}`,
            {
                method:"DELETE",

                headers:{
                    "Authorization":"Bearer " + token
                }
            }
        );


        const data = await response.text();

        console.log("Delete Course Response:", data);


        if(!response.ok){

            alert("Course could not be deleted");

            return;

        }


        alert("Course deleted successfully");


        loadCourses();


        loadDashboardCounts();

    }
    catch(error){

        console.log("Delete Course Error:", error);

        alert("Server error while deleting course");

    }

}

/* =====================================================
   SEMESTER MANAGEMENT
   Program + Academic Session Filtering
   Validation + CRUD Operations
===================================================== */


/* ================= SELECTED PROGRAM / SESSION ================= */

/* ================= SELECTED PROGRAM / SESSION ================= */

function getSelectedSemesterContext() {
    const programId = Number(
        localStorage.getItem("selectedProgramId")
    );

    const sessionValue =
        localStorage.getItem("selectedAcademicSession");

    if (!Number.isInteger(programId) || programId <= 0) {
        alert("Please select a program from the dashboard first.");
        return null;
    }

    if (!sessionValue) {
        alert("Please select an academic session from the dashboard.");
        return null;
    }

    // Accept either a session name (2021-25) or a numeric session ID.
    const isSessionName = /^\d{4}-\d{2}$/.test(sessionValue);
    const isSessionId = /^\d+$/.test(sessionValue);

    if (!isSessionName && !isSessionId) {
        alert("Invalid academic session selected. Please select it again.");
        return null;
    }

    return {
        programId,
        session: sessionValue,
        sessionId: isSessionId ? Number(sessionValue) : null
    };
}

/* ================= SESSION VALIDATION ================= */

function isValidAcademicSession(session) {
    return /^\d{4}-\d{2}-(I|II|III|IV|V|VI|VII|VIII)$/.test(session || "");
}


/* ================= FORM VALIDATION ================= */

function validateSemesterForm(name, session, startDate, endDate) {

    if (!["Fall", "Spring", "Summer"].includes(name)) {
        alert("Please select a valid semester name.");
        return false;
    }

    const context = getSelectedSemesterContext();

    if (!context) {
        return false;
    }

    // Summer: accept any four-digit year, e.g. 2024 or 2025.
    if (name === "Summer") {

        if (!/^\d{4}$/.test(session)) {
            alert("Summer year must be like 2024.");
            return false;
        }

    } else {

        // Fall / Spring: format like 2022-26-I.
        if (!isValidAcademicSession(session)) {
            alert("Use format like 2022-26-I for Fall/Spring.");
            return false;
        }

        if (!session.startsWith(context.session + "-")) {
            alert(
                `Semester session must belong to selected session ${context.session}.`
            );
            return false;
        }
    }

    // Validate dates.
    if (!startDate || !endDate) {
        alert("Please fill both start date and end date.");
        return false;
    }

    const start = new Date(startDate + "T00:00:00Z");
    const end = new Date(endDate + "T00:00:00Z");

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        start.toISOString().slice(0, 10) !== startDate ||
        end.toISOString().slice(0, 10) !== endDate
    ) {
        alert("Please enter valid dates.");
        return false;
    }

    if (startDate > endDate) {
        alert("Start date cannot be after end date.");
        return false;
    }

    return true;
}

/* ================= OPEN SEMESTER MANAGEMENT ================= */

function openSemesterSection() {

    showSection("semesterSection");

    const section = document.getElementById("semesterSection");

    if (section) {
        section.classList.remove("hidden");
        section.style.display = "block";
    }

    loadSemesters();
}


/* ================= CLOSE SEMESTER MANAGEMENT ================= */

function closeSemesterSection() {

    const section = document.getElementById("semesterSection");

    if (section) {
        section.classList.add("hidden");
        section.style.display = "none";
    }

    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");

    const programSessionSection =
        document.getElementById("dashboardProgramSessionSection");

    if (cards) cards.style.display = "grid";
    if (reports) reports.style.display = "block";

    if (programSessionSection) {
        programSessionSection.classList.remove("hidden");
        programSessionSection.style.display = "block";
    }
}


/* ================= LOAD SEMESTERS ================= */

async function loadSemesters() {

    const context = getSelectedSemesterContext();

    if (!context) return;

    const token = localStorage.getItem("token");

    const tbody = document.querySelector("#semesterTable tbody");

    if (!tbody) {
        console.error("Semester table tbody not found.");
        return;
    }

    tbody.innerHTML = `
        <tr>
            <td colspan="6">Loading semesters...</td>
        </tr>
    `;

    try {

        const url =
            `${API}/semester?program_id=${context.programId}` +
            `&session=${encodeURIComponent(context.session)}`;

        const response = await fetch(url, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to load semesters.");
        }

        tbody.innerHTML = "";

        if (!Array.isArray(result) || result.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        No semesters found for this program and academic session.
                    </td>
                </tr>
            `;

            return;
        }

        result.forEach(semester => {

            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.textContent = semester.semester_id;

            const nameCell = document.createElement("td");
            nameCell.textContent = semester.semester_name;

            const sessionCell = document.createElement("td");
            sessionCell.textContent = semester.academic_session || "-";

            const startCell = document.createElement("td");
            startCell.textContent =
                formatDateForDisplay(semester.start_date);

            const endCell = document.createElement("td");
            endCell.textContent =
                formatDateForDisplay(semester.end_date);

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.innerHTML = '<i class="fa fa-edit"></i> Edit';

            editButton.addEventListener("click", () => {
                editSemester(
                    semester.semester_id,
                    semester.semester_name,
                    semester.academic_session,
                    semester.start_date,
                    semester.end_date
                );
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.innerHTML = '<i class="fa fa-trash"></i> Delete';

            deleteButton.addEventListener("click", () => {
                deleteSemester(semester.semester_id);
            });

            actionCell.append(editButton, deleteButton);

            row.append(
                idCell,
                nameCell,
                sessionCell,
                startCell,
                endCell,
                actionCell
            );

            tbody.appendChild(row);
        });

    } catch (error) {

        console.error("Semester Load Error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load semesters.</td>
            </tr>
        `;

        alert(error.message);
    }
}

/* ================= API RESPONSE HELPER ================= */

async function readApiResponse(response) {
    const text = await response.text();

    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}


/* ================= ADD SEMESTER ================= */

async function addSemester() {
    const context = getSelectedSemesterContext();
    if (!context) return;

    const semesterName =
        document.getElementById("semesterName").value.trim();

    const academicSession =
        document.getElementById("academicSession").value.trim();

    const startDate =
        document.getElementById("semesterStartDate").value;

    const endDate =
        document.getElementById("semesterEndDate").value;

    if (!validateSemesterForm(
        semesterName,
        academicSession,
        startDate,
        endDate
    )) return;

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API}/semester`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                semester_name: semesterName,
                academic_session: academicSession,
                start_date: startDate,
                end_date: endDate,
                program_id: context.programId
            })
        });

        const result = await readApiResponse(response);

        if (!response.ok) {
            throw new Error(
                result.message || "Could not create semester."
            );
        }

        alert(result.message || "Semester created successfully.");

        document.getElementById("semesterName").value = "";
        document.getElementById("academicSession").value = "";
        document.getElementById("semesterStartDate").value = "";
        document.getElementById("semesterEndDate").value = "";

        await loadSemesters();

    } catch (error) {
        console.error("Add Semester Error:", error);
        alert(error.message || "Error creating semester.");
    }
}


/* ================= EDIT SEMESTER ================= */

function editSemester(id, name, academicSession, startDate, endDate) {

    const context = getSelectedSemesterContext();

    if (!context) return;

    // Validate the semester according to its type
    if (name === "Summer") {

        // Summer uses a four-digit year, e.g. 2025
        if (!/^\d{4}$/.test(academicSession || "")) {
            alert("Summer year must be like 2025.");
            return;
        }

    } else {

        // Fall and Spring must match the selected academic session
        if (
            !academicSession ||
            !["Fall", "Spring"].includes(name) ||
            !academicSession.startsWith(context.session + "-")
        ) {
            alert("This semester does not belong to the selected academic session.");
            return;
        }
    }

    document.getElementById("editSemesterId").value = id;
    document.getElementById("editSemesterName").value = name;
    document.getElementById("editAcademicSession").value = academicSession;
    document.getElementById("editSemesterStartDate").value =
        formatDateForInput(startDate);
    document.getElementById("editSemesterEndDate").value =
        formatDateForInput(endDate);

    document.getElementById("editSemesterForm").classList.remove("hidden");
}

/* ================= DATE FORMATTING ================= */

function formatDateForInput(dateValue) {
    if (!dateValue) return "";
    return String(dateValue).substring(0, 10);
}

function formatDateForDisplay(dateValue) {
    if (!dateValue) return "-";
    return String(dateValue).substring(0, 10);
}


/* ================= UPDATE SEMESTER ================= */

async function updateSemester() {
    const context = getSelectedSemesterContext();
    if (!context) return;

    const id = document.getElementById("editSemesterId").value;

    const semesterName =
        document.getElementById("editSemesterName").value.trim();

    const academicSession =
        document.getElementById("editAcademicSession").value.trim();

    const startDate =
        document.getElementById("editSemesterStartDate").value;

    const endDate =
        document.getElementById("editSemesterEndDate").value;

    if (!id) {
        alert("Please select a semester to update.");
        return;
    }

    if (!validateSemesterForm(
        semesterName,
        academicSession,
        startDate,
        endDate
    )) return;

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API}/semester/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                semester_name: semesterName,
                academic_session: academicSession,
                start_date: startDate,
                end_date: endDate,
                program_id: context.programId
            })
        });

        const result = await readApiResponse(response);

        if (!response.ok) {
            throw new Error(
                result.message || "Could not update semester."
            );
        }

        alert(result.message || "Semester updated successfully.");

        hideEditSemesterForm();
        await loadSemesters();

    } catch (error) {
        console.error("Update Semester Error:", error);
        alert(error.message || "Error updating semester.");
    }
}


/* ================= HIDE EDIT FORM ================= */

function hideEditSemesterForm() {
    const form = document.getElementById("editSemesterForm");

    if (form) {
        form.classList.add("hidden");
    }
}


/* ================= DELETE SEMESTER ================= */

async function deleteSemester(id) {
    const context = getSelectedSemesterContext();
    if (!context) return;

    const confirmDelete = confirm(
        "Are you sure you want to delete this semester? " +
        "Linked course records may prevent deletion."
    );

    if (!confirmDelete) return;

    const token = localStorage.getItem("token");

    try {
        const url =
            `${API}/semester/${id}?program_id=${encodeURIComponent(context.programId)}`;

        const response = await fetch(url, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await readApiResponse(response);

        if (!response.ok) {
            throw new Error(
                result.message || "Could not delete semester."
            );
        }

        alert(result.message || "Semester deleted successfully.");

        await loadSemesters();

    } catch (error) {
        console.error("Delete Semester Error:", error);
        alert(error.message || "Error deleting semester.");
    }
}

// ================= CLOSE COURSE SECTION =================
function closeCourseSection() {

    // Hide Manage Course forms
    document.getElementById("courseForm").classList.add("hidden");
    document.getElementById("editCourseForm").classList.add("hidden");

    // Return to dashboard using existing navigation
    showSection("dashboard");

    // Restore previously selected Program
    const programId = localStorage.getItem("selectedProgramId");

    const programSelect = document.getElementById("programSelect");

    if (programSelect && programId) {
        programSelect.value = programId;
    }

    // Restore previously selected Academic Session
    const session = localStorage.getItem("selectedAcademicSession");

    const sessionSelect = document.getElementById("academicSessionSelect");

    if (sessionSelect && session) {
        sessionSelect.value = session;
    }
}

async function loadProgramCourseOptions() {
    try {
        const token = localStorage.getItem("token");

        // ================= LOAD PROGRAMS =================
        const programResponse = await fetch(
            `${API}/program-course/programs`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!programResponse.ok) {
            console.log("Program API Error:", await programResponse.text());
            alert("Unable to load programs.");
            return;
        }

        const programs = await programResponse.json();
        const programSelect = document.getElementById("programSelect");

        programSelect.innerHTML = `<option value="">Select Program</option>`;

        programs.forEach(program => {
            programSelect.innerHTML += `
                <option value="${program.program_id}">
                    ${program.program_name}
                </option>
            `;
        });

        // Dashboard par selected program ko default select karo
        const dashboardProgramId =
            localStorage.getItem("selectedProgramId");

        if (
            dashboardProgramId &&
            programs.some(p => String(p.program_id) === String(dashboardProgramId))
        ) {
            programSelect.value = dashboardProgramId;
        }

        // Program change hone par usi program ke semesters reload hon
        programSelect.onchange = async function () {
            await loadProgramCourseSemesters();
        };

        // ================= LOAD COURSES =================
        const courseResponse = await fetch(
            `${API}/program-course/courses`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!courseResponse.ok) {
            console.log("Program Course Courses API Error:",
                await courseResponse.text());
            alert("Unable to load courses.");
            return;
        }

        const courses = await courseResponse.json();
        const courseSelect =
            document.getElementById("programCourseSelect");

        courseSelect.innerHTML = `<option value="">Select Course</option>`;

        courses.forEach(course => {
            courseSelect.innerHTML += `
                <option value="${course.course_id}">
                    ${course.course_code || ""} - ${course.title}
                </option>
            `;
        });

        // ================= LOAD FILTERED SEMESTERS =================
        await loadProgramCourseSemesters();

        // Searchable semester dropdown
        initSemesterSearchDropdown("programSemesterSelect");

    } catch (error) {
        console.error("Program Course Options Error:", error);
        alert("Error loading Program Course options.");
    }
}


// ================= LOAD SEMESTERS BY PROGRAM + SESSION =================

/* ================= LOAD PROGRAM COURSE SEMESTERS ================= */

async function loadProgramCourseSemesters() {

    const token = localStorage.getItem("token");

    const programId =
        document.getElementById("programSelect").value;

    const session =
        localStorage.getItem("selectedAcademicSession");

    const semesterSelect =
        document.getElementById("programSemesterSelect");

    semesterSelect.innerHTML =
        `<option value="">Select Semester</option>`;

    // Check selected program
    if (!programId) {
        console.log("Please select a program first.");
        return;
    }

    // Check selected academic session
    if (!/^\d{4}-\d{2}$/.test(session || "")) {
        console.log(
            "Invalid or missing selected academic session:",
            session
        );

        alert(
            "Please select an academic session from the dashboard first."
        );

        return;
    }

    const url =
        `${API}/program-course/semesters` +
        `?program_id=${encodeURIComponent(programId)}` +
        `&session=${encodeURIComponent(session)}`;

    try {

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {

            const errorText = await response.text();

            console.error(
                "Program Course Semesters API Error:",
                response.status,
                errorText
            );

            semesterSelect.innerHTML =
                `<option value="">Failed to load semesters</option>`;

            return;
        }

        const semesters = await response.json();

        // Diagnostic information
        console.log("Selected Program:", programId);
        console.log("Selected Session:", session);
        console.log(
            "Semesters received from API:",
            semesters
        );

        // Keep only selected program's semesters.
        // Fall/Spring must match the selected session.
        // Summer can be from any year.
        const filteredSemesters = semesters.filter(semester => {

            if (semester.semester_name === "Summer") {
                return true;
            }

            return (
                ["Fall", "Spring"].includes(semester.semester_name) &&
                semester.academic_session.startsWith(session + "-")
            );
        });

        console.log(
            "Filtered Program Course Semesters:",
            filteredSemesters
        );

        if (filteredSemesters.length === 0) {

            semesterSelect.innerHTML =
                `<option value="">No semesters found for this program/session</option>`;

            return;
        }

        filteredSemesters.forEach(semester => {

            const option = document.createElement("option");

            option.value = semester.semester_id;

            option.textContent =
                `${semester.semester_name} - ${semester.academic_session}`;

            semesterSelect.appendChild(option);
        });

    } catch (error) {

        console.error(
            "Load Program Course Semesters Error:",
            error
        );

        semesterSelect.innerHTML =
            `<option value="">Unable to load semesters</option>`;
    }
}

// ================= OPEN PROGRAM COURSE SECTION =================

async function loadProgramCourses(){

    document
        .querySelector(".cards")
        .style.display = "none";


    document
        .querySelector(".reports")
        .style.display = "none";


    document
        .getElementById("programCourseSection")
        .classList.remove("hidden");


    await loadProgramCourseOptions();


    await loadAssignedProgramCourses();

}

function closeProgramCourseSection() {

    const section = document.getElementById("programCourseSection");

    if (section) {
        section.classList.add("hidden");
        section.style.display = "none";
    }

    // Restore dashboard cards and reports
    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");

    if (cards) {
        cards.style.display = "grid";
    }

    if (reports) {
        reports.style.display = "block";
    }

    // Restore dashboard Program / Session selection
    const programSessionSection = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (programSessionSection) {
        programSessionSection.style.display = "block";
    }

    // Show dashboard if the project uses a dashboard section
    const dashboard = document.getElementById("dashboard");

    if (dashboard) {
        dashboard.classList.remove("hidden");
        dashboard.style.display = "block";
    }
}

// ================= ASSIGN COURSE TO PROGRAM =================

async function assignCourseToProgram(){

    const programId =
        document.getElementById("programSelect").value;


    const courseId =
        document.getElementById("programCourseSelect").value;


    const semesterId =
        document.getElementById("programSemesterSelect").value;



    // ================= VALIDATION =================

    if(!programId || !courseId || !semesterId){

        alert(
            "Please select Program, Course and Semester"
        );

        return;

    }



    try{

        const token =
            localStorage.getItem("token");


        const response = await fetch(
            `${API}/program-course`,
            {
                method:"POST",

                headers:{
                    "Content-Type":"application/json",

                    "Authorization":
                        "Bearer " + token
                },

                body:JSON.stringify({

                    program_id:Number(programId),

                    course_id:Number(courseId),

                    semester_id:Number(semesterId)

                })

            }
        );


        const data =
            await response.text();


        console.log(
            "Program Course Response:",
            data
        );


        if(!response.ok){

            alert(
                "Course could not be assigned"
            );

            return;

        }


        alert(
            "Course assigned successfully"
        );
// ================= CLEAR COURSE AND SEMESTER ONLY =================

// Selected Program ko rehne do.
// Academic Session localStorage mein pehle se saved hai.

document.getElementById("programCourseSelect").value = "";
document.getElementById("programSemesterSelect").value = "";

// Program aur Session ke mutabiq semesters dobara load karo.
await loadProgramCourseSemesters();


        // ================= RELOAD TABLE =================

        await loadAssignedProgramCourses();

    }
    catch(error){

        console.log(
            "Assign Program Course Error:",
            error
        );


        alert(
            "Server error while assigning course"
        );

    }

}

/* ================= LOAD ASSIGNED PROGRAM COURSES ================= */

async function loadAssignedProgramCourses() {
    try {
        const token = localStorage.getItem("token");
        const programSelect = document.getElementById("programSelect");
        const programId = programSelect ? programSelect.value : "";
        const session = localStorage.getItem("selectedAcademicSession");

        const tbody = document.querySelector("#programCourseTable tbody");

        if (!tbody) {
            console.error("Program Course table tbody not found.");
            return;
        }

        tbody.innerHTML = "";

        if (!programId) {
            tbody.innerHTML = `
                <tr><td colspan="6">Please select a program.</td></tr>
            `;
            return;
        }

        if (!/^\d{4}-\d{2}$/.test(session || "")) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        Please select an academic session from the dashboard.
                    </td>
                </tr>
            `;
            return;
        }

        const response = await fetch(
            `${API}/program-course?program_id=${encodeURIComponent(programId)}&session=${encodeURIComponent(session)}`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Program Course API Error:", data);
            tbody.innerHTML = `
                <tr><td colspan="6">Failed to load program courses.</td></tr>
            `;
            return;
        }

        // Fall/Spring: selected academic session.
        // Summer: show Summer mappings for the selected program.
        const filteredData = data.filter(item => {
            const itemProgramId = String(item.program_id);
            const itemSession = String(item.academic_session || "").trim();
            const semesterName = String(item.semester_name || "").trim();

            if (itemProgramId !== String(programId)) {
                return false;
            }

            if (semesterName.toLowerCase() === "summer") {
                return true;
            }

            return (
                ["fall", "spring"].includes(semesterName.toLowerCase()) &&
                itemSession.startsWith(session + "-")
            );
        });

        console.log("Selected Program:", programId);
        console.log("Selected Session:", session);
        console.log("Program Course API Data:", data);
        console.log("Filtered Records:", filteredData);

        if (filteredData.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        No courses assigned for ${session}.
                    </td>
                </tr>
            `;
            return;
        }

        filteredData.forEach(item => {
            const row = document.createElement("tr");

            [
                item.program_name || "-",
                item.course_code || "-",
                item.title || "-",
                item.semester_name || "-",
                item.academic_session || "-"
            ].forEach(value => {
                const td = document.createElement("td");
                td.textContent = value;
                row.appendChild(td);
            });

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-btn";
            deleteButton.innerHTML = '<i class="fa fa-trash"></i> Delete';

            deleteButton.addEventListener("click", () => {
                deleteProgramCourse(
                    Number(item.program_id),
                    Number(item.course_id),
                    Number(item.semester_id)
                );
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);
            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("Load Assigned Program Courses Error:", error);

        const tbody = document.querySelector("#programCourseTable tbody");

        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        An error occurred while loading program courses.
                    </td>
                </tr>
            `;
        }
    }
}

// ================= DELETE PROGRAM COURSE =================

async function deleteProgramCourse(
    programId,
    courseId,
    semesterId
){

    const confirmDelete =
        confirm(
            "Are you sure you want to remove this course from the program?"
        );


    if(!confirmDelete){

        return;

    }



    try{

        const token =
            localStorage.getItem("token");


        const response = await fetch(
            `${API}/program-course`,
            {
                method:"DELETE",

                headers:{
                    "Content-Type":"application/json",

                    "Authorization":
                        "Bearer " + token
                },

                body:JSON.stringify({

                    program_id:Number(programId),

                    course_id:Number(courseId),

                    semester_id:Number(semesterId)

                })

            }
        );


        const data =
            await response.text();


        console.log(
            "Delete Program Course Response:",
            data
        );


        if(!response.ok){

            alert(
                "Course could not be removed"
            );

            return;

        }


        alert(
            "Course removed successfully"
        );


        await loadAssignedProgramCourses();

    }
    catch(error){

        console.log(
            "Delete Program Course Error:",
            error
        );


        alert(
            "Server error while removing course"
        );

    }

}

/* =====================================================
   COURSE OFFERING MANAGEMENT
   Filter by selected Program + Academic Session
   ===================================================== */


/* ================= GET SELECTED CONTEXT ================= */

function getCourseOfferingContext() {
    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const session = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    if (
        !programId ||
        !Number.isInteger(Number(programId)) ||
        Number(programId) <= 0
    ) {
        return null;
    }

    if (!/^\d{4}-\d{2}$/.test(session)) {
        return null;
    }

    return {
        programId,
        session
    };
}

async function openCourseOfferingSection() {
    const context = getCourseOfferingContext();

    if (!context) {
        alert("Please select a Program and Academic Session first.");
        return;
    }

    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");
    const selectionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );
    const section = document.getElementById("courseOfferingSection");

    if (cards) cards.style.display = "none";
    if (reports) reports.style.display = "none";
    if (selectionBox) selectionBox.style.display = "none";

    if (section) {
        section.classList.remove("hidden");
        section.style.display = "block";
    }

    await loadCourseOfferingOptions();
    await loadCourseOfferings();
}

function closeCourseOfferingSection() {
    const section = document.getElementById("courseOfferingSection");
    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");
    const selectionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (section) {
        section.classList.add("hidden");
        section.style.display = "none";
    }

    if (cards) cards.style.display = "grid";
    if (reports) reports.style.display = "block";
    if (selectionBox) selectionBox.style.display = "block";

    hideEditCourseOfferingForm();
}

/* ================= CLEAR DROPDOWNS ================= */

function clearCourseOfferingDropdowns() {
    const dropdownIds = [
        "offeringCourseSelect",
        "offeringSemesterSelect",
        "editOfferingCourseSelect",
        "editOfferingSemesterSelect"
    ];

    dropdownIds.forEach(id => {
        const dropdown = document.getElementById(id);

        if (dropdown) {
            dropdown.innerHTML = "";
            dropdown.add(new Option(
                id.includes("Semester")
                    ? "Select Semester"
                    : "Select Course",
                ""
            ));
        }
    });
}


/* ================= LOAD OPTIONS ================= */

async function loadCourseOfferingOptions() {
    const context = getCourseOfferingContext();
    const token = localStorage.getItem("token");

    clearCourseOfferingDropdowns();

    if (!context) {
        alert("Please select a Program and Academic Session first.");
        return;
    }

    if (!token) {
        alert("Your session has expired. Please log in again.");
        return;
    }

    try {
        /*
         * Load Program Courses for the selected Program
         * and Academic Session.
         */
        const mappingResponse = await fetch(
            `${API}/program-course?program_id=${
                encodeURIComponent(context.programId)
            }&session=${encodeURIComponent(context.session)}`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!mappingResponse.ok) {
            throw new Error(
                "Unable to load Program Courses (" +
                mappingResponse.status + ")"
            );
        }

        const mappings = await mappingResponse.json();

        /*
         * Keep only records belonging to the selected
         * Program and Academic Session.
         */
        
const filteredMappings = mappings.filter(item => {
    const itemSession = String(
        item.academic_session || ""
    ).trim();

    const semesterName = String(
        item.semester_name || ""
    ).trim().toLowerCase();

    return (
        String(item.program_id) === String(context.programId) &&
        (
            semesterName === "summer" ||
            (
                ["fall", "spring"].includes(semesterName) &&
                itemSession.startsWith(context.session + "-")
            )
        )
    );
});


        // Store mappings for the table and edit validation.
        window.courseOfferingMappings = filteredMappings;

        const courseSelectIds = [
            "offeringCourseSelect",
            "editOfferingCourseSelect"
        ];

        const semesterSelectIds = [
            "offeringSemesterSelect",
            "editOfferingSemesterSelect"
        ];

        /*
         * Build unique course options.
         * A course can be mapped to more than one semester.
         */
        const uniqueCourses = new Map();

        filteredMappings.forEach(item => {
            const id = String(item.course_id);

            if (!uniqueCourses.has(id)) {
                uniqueCourses.set(id, {
                    course_id: item.course_id,
                    course_code: item.course_code || "",
                    title: item.title || ""
                });
            }
        });

        courseSelectIds.forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;

            select.innerHTML = "";
            select.add(new Option("Select Course", ""));

            uniqueCourses.forEach(course => {
                const label = course.course_code
                    ? `${course.course_code} - ${course.title}`
                    : course.title;

                select.add(
                    new Option(label, String(course.course_id))
                );
            });
        });

        /*
         * Build semester options directly from the filtered
         * Program_Course mappings.
         */
        const uniqueSemesters = new Map();

        filteredMappings.forEach(item => {
            const id = String(item.semester_id);

            if (!uniqueSemesters.has(id)) {
                uniqueSemesters.set(id, {
                    semester_id: item.semester_id,
                    semester_name: item.semester_name || "",
                    academic_session: item.academic_session || ""
                });
            }
        });

        semesterSelectIds.forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;

            select.innerHTML = "";
            select.add(new Option("Select Semester", ""));

            uniqueSemesters.forEach(semester => {
                const label =
                    `${semester.semester_name} - ` +
                    `${semester.academic_session}`;

                select.add(
                    new Option(label, String(semester.semester_id))
                );
            });
        });

        /*
         * Load teachers from the logged-in department.
         */
        const teacherResponse = await fetch(
            `${API}/teacher/my-department`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!teacherResponse.ok) {
            throw new Error(
                "Unable to load teachers (" +
                teacherResponse.status + ")"
            );
        }

        const teachers = await teacherResponse.json();

        [
            "offeringTeacherSelect",
            "editOfferingTeacherSelect"
        ].forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;

            select.innerHTML = "";
            select.add(new Option("Select Teacher", ""));

            teachers.forEach(teacher => {
                select.add(
                    new Option(
                        teacher.name,
                        String(teacher.teacher_id)
                    )
                );
            });
        });

        if (filteredMappings.length === 0) {
            console.warn(
                "No Program Courses found for the selected Program and Session."
            );
        }

        // Initialize existing searchable semester dropdowns.
        if (typeof initSemesterSearchDropdown === "function") {
            initSemesterSearchDropdown("offeringSemesterSelect");
            initSemesterSearchDropdown("editOfferingSemesterSelect");
        }

    } catch (error) {
        console.error("Course Offering Options Error:", error);
        alert(error.message || "Error loading Course Offering options.");
    }
}


/* ================= CHECK COURSE-SEMESTER MAPPING ================= */

function isValidOfferingMapping(courseId, semesterId) {
    const mappings = window.courseOfferingMappings || [];

    return mappings.some(item =>
        String(item.course_id) === String(courseId) &&
        String(item.semester_id) === String(semesterId)
    );
}


/* ================= CREATE COURSE OFFERING ================= */

async function addCourseOffering() {
    const context = getCourseOfferingContext();

    if (!context) {
        alert("Please select a Program and Academic Session first.");
        return;
    }

    const courseId =
        document.getElementById("offeringCourseSelect").value;

    const teacherId =
        document.getElementById("offeringTeacherSelect").value;

    const semesterId =
        document.getElementById("offeringSemesterSelect").value;

    const section =
        document.getElementById("offeringSection").value.trim();

    if (!courseId || !teacherId || !semesterId || !section) {
        alert("Please select a Course, Teacher and Semester, and enter a Section.");
        return;
    }

    if (!isValidOfferingMapping(courseId, semesterId)) {
        alert(
            "The selected Course is not mapped to the selected Semester " +
            "for this Program and Academic Session."
        );
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/course-offering`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                course_id: Number(courseId),
                teacher_id: Number(teacherId),
                semester_id: Number(semesterId),
                section
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(
                result.message ||
                "Course Offering could not be created."
            );
            return;
        }

        alert("Course Offering created successfully.");

        document.getElementById("offeringCourseSelect").value = "";
        document.getElementById("offeringTeacherSelect").value = "";
        document.getElementById("offeringSemesterSelect").value = "";
        document.getElementById("offeringSection").value = "";

        await loadCourseOfferings();

    } catch (error) {
        console.error("Create Course Offering Error:", error);
        alert("Server error while creating Course Offering.");
    }
}


/* ================= LOAD COURSE OFFERINGS ================= */

async function loadCourseOfferings() {
    const context = getCourseOfferingContext();
    const token = localStorage.getItem("token");

    const tbody = document.querySelector(
        "#courseOfferingTable tbody"
    );

    if (!tbody) return;

    tbody.innerHTML = "";

    if (!context) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    Please select a Program and Academic Session first.
                </td>
            </tr>
        `;
        return;
    }

    try {
        const response = await fetch(`${API}/course-offering`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            throw new Error(
                "Unable to load Course Offerings (" +
                response.status + ")"
            );
        }

        const offerings = await response.json();
        const mappings = window.courseOfferingMappings || [];

        /*
         * Only display offerings whose course + semester
         * combination exists in the selected Program/Session.
         */
        const filteredOfferings = offerings.filter(offering =>
            mappings.some(item =>
                String(item.course_id) === String(offering.course_id) &&
                String(item.semester_id) === String(offering.semester_id)
            )
        );

        if (filteredOfferings.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        No Course Offerings found for the selected
                        Program and Academic Session.
                    </td>
                </tr>
            `;
            return;
        }

        filteredOfferings.forEach(offering => {
            const row = document.createElement("tr");

            [
                offering.offering_id,
                offering.course_name,
                offering.teacher_name,
                `${offering.semester_name} - ${offering.academic_session}`,
                offering.section
            ].forEach(value => {
                const td = document.createElement("td");
                td.textContent = value ?? "";
                row.appendChild(td);
            });

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "edit-btn";
            editButton.innerHTML =
                '<i class="fa fa-edit"></i> Edit';
            editButton.onclick = () =>
                editCourseOffering(offering.offering_id);

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-btn";
            deleteButton.innerHTML =
                '<i class="fa fa-trash"></i> Delete';
            deleteButton.onclick = () =>
                deleteCourseOffering(offering.offering_id);

            actionCell.append(editButton, deleteButton);
            row.appendChild(actionCell);
            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("Load Course Offerings Error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    Error loading Course Offerings.
                </td>
            </tr>
        `;

        alert(error.message || "Error loading Course Offerings.");
    }
}


/* ================= EDIT COURSE OFFERING ================= */

async function editCourseOffering(id) {
    const token = localStorage.getItem("token");

    try {
        await loadCourseOfferingOptions();

        const response = await fetch(
            `${API}/course-offering/${id}`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const offering = await response.json();

        if (!response.ok) {
            alert(
                offering.message ||
                "Unable to load Course Offering."
            );
            return;
        }

        /*
         * Do not allow editing an offering outside the
         * selected Program/Session context.
         */
        if (!isValidOfferingMapping(
            offering.course_id,
            offering.semester_id
        )) {
            alert(
                "This Course Offering does not belong to the " +
                "currently selected Program and Academic Session."
            );
            return;
        }

        document.getElementById("editOfferingId").value =
            offering.offering_id;

        document.getElementById("editOfferingCourseSelect").value =
            String(offering.course_id);

        document.getElementById("editOfferingTeacherSelect").value =
            String(offering.teacher_id);

        document.getElementById("editOfferingSemesterSelect").value =
            String(offering.semester_id);

        document.getElementById("editOfferingSection").value =
            offering.section || "";

        document.getElementById(
            "editCourseOfferingForm"
        ).classList.remove("hidden");

        document.getElementById(
            "editCourseOfferingForm"
        ).scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        console.error("Edit Course Offering Error:", error);
        alert("Error loading Course Offering.");
    }
}


/* ================= UPDATE COURSE OFFERING ================= */

async function updateCourseOffering() {
    const context = getCourseOfferingContext();

    if (!context) {
        alert("Please select a Program and Academic Session first.");
        return;
    }

    const id =
        document.getElementById("editOfferingId").value;

    const courseId =
        document.getElementById("editOfferingCourseSelect").value;

    const teacherId =
        document.getElementById("editOfferingTeacherSelect").value;

    const semesterId =
        document.getElementById("editOfferingSemesterSelect").value;

    const section =
        document.getElementById("editOfferingSection").value.trim();

    if (!id || !courseId || !teacherId || !semesterId || !section) {
        alert("Please complete all Course Offering fields.");
        return;
    }

    if (!isValidOfferingMapping(courseId, semesterId)) {
        alert(
            "The selected Course is not mapped to the selected Semester " +
            "for this Program and Academic Session."
        );
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(
            `${API}/course-offering/${id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    course_id: Number(courseId),
                    teacher_id: Number(teacherId),
                    semester_id: Number(semesterId),
                    section
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(
                result.message ||
                "Course Offering could not be updated."
            );
            return;
        }

        alert("Course Offering updated successfully.");

        hideEditCourseOfferingForm();
        await loadCourseOfferings();

    } catch (error) {
        console.error("Update Course Offering Error:", error);
        alert("Server error while updating Course Offering.");
    }
}


/* ================= HIDE EDIT FORM ================= */

function hideEditCourseOfferingForm() {
    const form = document.getElementById("editCourseOfferingForm");

    if (form) form.classList.add("hidden");

    [
        "editOfferingId",
        "editOfferingCourseSelect",
        "editOfferingTeacherSelect",
        "editOfferingSemesterSelect",
        "editOfferingSection"
    ].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = "";
    });
}


/* ================= DELETE COURSE OFFERING ================= */

async function deleteCourseOffering(id) {
    if (!confirm("Are you sure you want to delete this Course Offering?")) {
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(
            `${API}/course-offering/${id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(
                result.message ||
                "Course Offering could not be deleted."
            );
            return;
        }

        alert("Course Offering deleted successfully.");

        await loadCourseOfferings();

    } catch (error) {
        console.error("Delete Course Offering Error:", error);
        alert("Server error while deleting Course Offering.");
    }
}

/* =====================================================
   ENROLLMENT MANAGEMENT
   Program + Academic Session Filtering
   ===================================================== */


/* ================= GET SELECTED CONTEXT ================= */

function getEnrollmentContext() {
    if (typeof getCourseOfferingContext === "function") {
        return getCourseOfferingContext();
    }

    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const session = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    if (
        !programId ||
        !Number.isInteger(Number(programId)) ||
        Number(programId) <= 0 ||
        !/^\d{4}-\d{2}$/.test(session)
    ) {
        return null;
    }

    return { programId, session };
}


/* ================= OPEN ENROLLMENT ================= */

async function openEnrollmentSection() {
    const context = getEnrollmentContext();

    if (!context) {
        alert("Please select a Program and Academic Session first.");
        return;
    }

    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");
    const selectionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );
    const section = document.getElementById("enrollmentSection");

    if (cards) cards.style.display = "none";
    if (reports) reports.style.display = "none";
    if (selectionBox) selectionBox.style.display = "none";

    if (section) {
        section.classList.remove("hidden");
        section.style.display = "block";
    }

    await loadEnrollmentOptions();
    await loadEnrollments();
}


/* ================= CLOSE ENROLLMENT ================= */

function closeEnrollmentSection() {
    const section = document.getElementById("enrollmentSection");
    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");
    const selectionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (section) {
        section.classList.add("hidden");
        section.style.display = "none";
    }

    if (cards) cards.style.display = "grid";
    if (reports) reports.style.display = "block";
    if (selectionBox) selectionBox.style.display = "block";

    hideEditEnrollmentForm();
}


/* ================= FORMAT DATE ================= */

function formatEnrollmentDate(dateString) {
    if (!dateString) return "-";

    const date = new Date(dateString);

    if (isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}


/* ================= LOAD ENROLLMENT OPTIONS ================= */

/* ================= LOAD ENROLLMENT OPTIONS ================= */

async function loadEnrollmentOptions() {
    const context = getCourseOfferingContext();
    const token = localStorage.getItem("token");

    const studentSelectIds = [
        "enrollmentStudentSelect",
        "editEnrollmentStudentSelect"
    ];

    const offeringSelectIds = [
        "enrollmentOfferingSelect",
        "editEnrollmentOfferingSelect",
        "bulkEnrollmentOfferingSelect"
    ];

    function resetDropdowns(ids, label) {
        ids.forEach(id => {
            const select = document.getElementById(id);

            if (select) {
                select.innerHTML = "";
                select.add(new Option(label, ""));
            }
        });
    }

    resetDropdowns(studentSelectIds, "Select Student");
    resetDropdowns(offeringSelectIds, "Select Course Offering");

    window.enrollmentStudents = [];
    window.enrollmentOfferings = [];
    window.enrollmentProgramMappings = [];

    if (!context) {
        alert("Please select a Program and Academic Session first.");
        return;
    }

    if (!token) {
        alert("Your session has expired. Please log in again.");
        return;
    }

    try {
        const headers = {
            Authorization: "Bearer " + token
        };

        /*
         * 1. Program Courses for selected program/session
         */
        const mappingResponse = await fetch(
            `${API}/program-course?program_id=${encodeURIComponent(context.programId)}&session=${encodeURIComponent(context.session)}`,
            { headers }
        );

        const mappings = await mappingResponse.json();

        if (!mappingResponse.ok) {
            throw new Error(
                mappings.message || "Unable to load Program Courses."
            );
        }

const filteredMappings = mappings.filter(item => {
    const mappingSession = String(
        item.academic_session || ""
    ).trim();

    const semesterName = String(
        item.semester_name || ""
    ).trim().toLowerCase();

    return (
        String(item.program_id) === String(context.programId) &&
        (
            semesterName === "summer" ||
            (
                ["fall", "spring"].includes(semesterName) &&
                mappingSession.startsWith(context.session + "-")
            )
        )
    );
});

        window.enrollmentProgramMappings = filteredMappings;

        /*
         * 2. Students from the updated Student API
         * Match both program and academic session.
         */
        const studentResponse = await fetch(
            `${API}/student/my-department`,
            { headers }
        );

        const students = await studentResponse.json();

        if (!studentResponse.ok) {
            throw new Error(
                students.message || "Unable to load students."
            );
        }
const filteredStudents = students.filter(student => {
    return (
        String(student.program_id ?? "") ===
        String(context.programId)
    );
});
       
        window.enrollmentStudents = filteredStudents;

        studentSelectIds.forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;

            select.innerHTML = "";
            select.add(new Option("Select Student", ""));

            filteredStudents.forEach(student => {
                const label =
                    `${student.name || "Unnamed Student"} — ` +
                    `${student.registration_no || student.roll_no || "No Registration/Roll No"}`;

                select.add(
                    new Option(label, String(student.student_id))
                );
            });
        });

        /*
         * 3. Get offerings and retain only mapped
         * course + semester combinations.
         */
        const offeringResponse = await fetch(
            `${API}/course-offering`,
            { headers }
        );

        const offerings = await offeringResponse.json();

        if (!offeringResponse.ok) {
            throw new Error(
                offerings.message || "Unable to load Course Offerings."
            );
        }

        const filteredOfferings = offerings.filter(offering =>
            filteredMappings.some(mapping =>
                String(mapping.course_id) === String(offering.course_id) &&
                String(mapping.semester_id) === String(offering.semester_id)
            )
        );

        window.enrollmentOfferings = filteredOfferings;

        offeringSelectIds.forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;

            select.innerHTML = "";
            select.add(new Option("Select Course Offering", ""));

            filteredOfferings.forEach(offering => {
                const label =
                    `${offering.course_name || offering.course_title || "Unknown Course"} — ` +
                    `${offering.teacher_name || "Unknown Teacher"} — ` +
                    `Section ${offering.section || "-"} — ` +
                    `${offering.semester_name || "Semester not available"} — ` +
                    `${offering.academic_session || "Session not available"}`;

                select.add(
                    new Option(label, String(offering.offering_id))
                );
            });
        });

        /*
         * 4. Initialize the existing searchable dropdown helper
         */
        if (typeof initSemesterSearchDropdown === "function") {
            [...studentSelectIds, ...offeringSelectIds].forEach(id => {
                if (document.getElementById(id)) {
                    initSemesterSearchDropdown(id);
                }
            });
        }

        console.log("Enrollment context:", context);
        console.log("Filtered students:", filteredStudents);
        console.log("Filtered offerings:", filteredOfferings);

        if (filteredStudents.length === 0) {
            console.warn(
                "No students found for the selected program and academic session."
            );
        }

        if (filteredOfferings.length === 0) {
            console.warn(
                "No course offerings found for the selected program and academic session."
            );
        }

    } catch (error) {
        console.error("Enrollment Options Error:", error);
        alert(error.message || "Error loading Enrollment options.");
    }
}


/* ================= VALIDATE SELECTED STUDENT + OFFERING ================= */

function validateEnrollmentSelection(studentId, offeringId) {
    const students = window.enrollmentStudents || [];
    const offerings = window.enrollmentOfferings || [];

    const student = students.find(item =>
        String(item.student_id) === String(studentId)
    );

    const offering = offerings.find(item =>
        String(item.offering_id) === String(offeringId)
    );

    if (!student) {
        return {
            valid: false,
            message: "Please select a student from the selected Program."
        };
    }

    if (!offering) {
        return {
            valid: false,
            message: "Please select a Course Offering from the selected Program and Session."
        };
    }

    /*
     * Frontend check that the student's Program matches
     * the selected Program context.
     */
    const context = getEnrollmentContext();

    if (
        !context ||
        String(student.program_id) !== String(context.programId)
    ) {
        return {
            valid: false,
            message: "The selected student does not belong to this Program."
        };
    }

    return { valid: true, student, offering };
}


/* ================= ADD SINGLE ENROLLMENT ================= */

async function addEnrollment() {
    const studentId =
        document.getElementById("enrollmentStudentSelect").value;

    const offeringId =
        document.getElementById("enrollmentOfferingSelect").value;

    if (!studentId || !offeringId) {
        alert("Please select a Student and Course Offering.");
        return;
    }

    const validation = validateEnrollmentSelection(
        studentId,
        offeringId
    );

    if (!validation.valid) {
        alert(validation.message);
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/enrollment`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                student_id: Number(studentId),
                offering_id: Number(offeringId)
            })
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            alert(result.message || "Student could not be enrolled.");
            return;
        }

        alert(result.message || "Enrollment created successfully.");

        document.getElementById("enrollmentStudentSelect").value = "";
        document.getElementById("enrollmentOfferingSelect").value = "";

        await loadEnrollments();
        await loadEnrollmentOptions();

        if (typeof loadDashboardCounts === "function") {
            loadDashboardCounts();
        }

    } catch (error) {
        console.error("Create Enrollment Error:", error);
        alert("Server error while creating Enrollment.");
    }
}


/* ================= BULK ENROLLMENT ================= */

async function bulkEnrollStudents() {
    const context = getEnrollmentContext();

    if (!context) {
        alert("Please select a Program and Academic Session first.");
        return;
    }

    const offeringId =
        document.getElementById("bulkEnrollmentOfferingSelect").value;

    if (!offeringId) {
        alert("Please select a Course Offering.");
        return;
    }

    const offering = (window.enrollmentOfferings || []).find(item =>
        String(item.offering_id) === String(offeringId)
    );

    if (!offering) {
        alert("The selected offering is not valid for this Program and Session.");
        return;
    }

    const confirmed = confirm(
        "Enroll all eligible students from the selected Program in " +
        "this Course Offering's semester?"
    );

    if (!confirmed) return;

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/enrollment/bulk`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                offering_id: Number(offeringId),
                program_id: Number(context.programId),
                session: context.session
            })
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            alert(result.message || "Bulk enrollment failed.");
            return;
        }

        const enrolled =
            result.enrolled ?? result.enrolled_count ?? 0;

        const skipped =
            result.skipped ?? result.skipped_count ?? 0;

        alert(
            `Bulk enrollment completed.\n` +
            `Eligible students: ${result.eligible_students ?? "-"}\n` +
            `Enrolled: ${enrolled}\n` +
            `Skipped: ${skipped}`
        );

        await loadEnrollments();
        await loadEnrollmentOptions();

        if (typeof loadDashboardCounts === "function") {
            loadDashboardCounts();
        }

    } catch (error) {
        console.error("Bulk Enrollment Error:", error);
        alert("Server error during bulk enrollment.");
    }
}

/* ================= LOAD ENROLLMENTS ================= */
async function loadEnrollments() {
    const context = getEnrollmentContext();
    const token = localStorage.getItem("token");

    const tbody = document.querySelector(
        "#enrollmentTable tbody"
    );

    if (!tbody) return;

    tbody.innerHTML = "";

    if (!context) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8">
                    Please select a Program and Academic Session first.
                </td>
            </tr>
        `;
        return;
    }

    if (!token) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8">Please log in again.</td>
            </tr>
        `;
        return;
    }

    try {
        const response = await fetch(`${API}/enrollment`, {
            headers: {
                Authorization: "Bearer " + token
            }
        });

        const enrollments = await response.json();

        if (!response.ok) {
            throw new Error(
                enrollments.message ||
                "Unable to load Enrollments."
            );
        }

        const mappings =
            window.enrollmentProgramMappings || [];

        /*
         * Filter by:
         * 1. Selected Program
         * 2. Selected Academic Session
         * 3. Program Course course + semester mapping
         */
        const filteredEnrollments = enrollments.filter(
            enrollment => {
                const sameProgram =
                    String(enrollment.program_id) ===
                    String(context.programId);

                const sameSession =
                    String(
                        enrollment.student_session_name || ""
                    ).trim() === String(context.session).trim();

                const mappedCourse = mappings.some(mapping =>
                    String(mapping.course_id) ===
                        String(enrollment.course_id) &&
                    String(mapping.semester_id) ===
                        String(enrollment.semester_id)
                );

                return (
                    sameProgram &&
                    sameSession &&
                    mappedCourse
                );
            }
        );

        if (filteredEnrollments.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8">
                        No Enrollments found for the selected Program and Session.
                    </td>
                </tr>
            `;
            return;
        }

        filteredEnrollments.forEach(enrollment => {
            const row = document.createElement("tr");

            const values = [
                enrollment.enrollment_id,
                enrollment.student_name || "-",
                enrollment.registration_no ||
                    enrollment.roll_no || "-",
                enrollment.course_title || "-",
                enrollment.section || "-",
                `${enrollment.semester_name || "-"}${
                    enrollment.academic_session
                        ? " - " + enrollment.academic_session
                        : ""
                }`,
                typeof formatEnrollmentDate === "function"
                    ? formatEnrollmentDate(enrollment.enroll_date)
                    : enrollment.enroll_date || "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "-";
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "edit-btn";
            editButton.innerHTML =
                '<i class="fa fa-edit"></i> Edit';

            editButton.addEventListener("click", () => {
                editEnrollment(enrollment.enrollment_id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-btn";
            deleteButton.innerHTML =
                '<i class="fa fa-trash"></i> Delete';

            deleteButton.addEventListener("click", () => {
                deleteEnrollment(enrollment.enrollment_id);
            });

            actionCell.append(editButton, deleteButton);
            row.appendChild(actionCell);
            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("Load Enrollments Error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="8">
                    Error loading Enrollments.
                </td>
            </tr>
        `;

        alert(error.message || "Error loading Enrollments.");
    }
}
/* ================= EDIT ENROLLMENT ================= */

async function editEnrollment(id) {
    const token = localStorage.getItem("token");

    try {
        await loadEnrollmentOptions();

        const response = await fetch(`${API}/enrollment/${id}`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const enrollment = await response.json().catch(() => ({}));

        if (!response.ok) {
            alert(enrollment.message || "Unable to load Enrollment.");
            return;
        }

        const validation = validateEnrollmentSelection(
            enrollment.student_id,
            enrollment.offering_id
        );

        if (!validation.valid) {
            alert(
                "This Enrollment does not belong to the currently " +
                "selected Program and Academic Session."
            );
            return;
        }

        document.getElementById("editEnrollmentId").value =
            enrollment.enrollment_id;

        document.getElementById("editEnrollmentStudentSelect").value =
            String(enrollment.student_id);

        document.getElementById("editEnrollmentOfferingSelect").value =
            String(enrollment.offering_id);

        document.getElementById("editEnrollmentForm").classList.remove("hidden");

        document.getElementById("editEnrollmentForm").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        console.error("Edit Enrollment Error:", error);
        alert("Error loading Enrollment.");
    }
}


/* ================= UPDATE ENROLLMENT ================= */

async function updateEnrollment() {
    const id =
        document.getElementById("editEnrollmentId").value;

    const studentId =
        document.getElementById("editEnrollmentStudentSelect").value;

    const offeringId =
        document.getElementById("editEnrollmentOfferingSelect").value;

    if (!id || !studentId || !offeringId) {
        alert("Please select a Student and Course Offering.");
        return;
    }

    const validation = validateEnrollmentSelection(
        studentId,
        offeringId
    );

    if (!validation.valid) {
        alert(validation.message);
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/enrollment/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                student_id: Number(studentId),
                offering_id: Number(offeringId)
            })
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            alert(result.message || "Enrollment could not be updated.");
            return;
        }

        alert(result.message || "Enrollment updated successfully.");

        hideEditEnrollmentForm();
        await loadEnrollmentOptions();
        await loadEnrollments();

    } catch (error) {
        console.error("Update Enrollment Error:", error);
        alert("Server error while updating Enrollment.");
    }
}


/* ================= HIDE EDIT FORM ================= */

function hideEditEnrollmentForm() {
    const form = document.getElementById("editEnrollmentForm");
    if (form) form.classList.add("hidden");

    [
        "editEnrollmentId",
        "editEnrollmentStudentSelect",
        "editEnrollmentOfferingSelect"
    ].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = "";
    });
}


/* ================= DELETE ENROLLMENT ================= */

async function deleteEnrollment(id) {
    if (!confirm("Are you sure you want to delete this Enrollment?")) {
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/enrollment/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            alert(result.message || "Enrollment could not be deleted.");
            return;
        }

        alert(result.message || "Enrollment deleted successfully.");

        await loadEnrollmentOptions();
        await loadEnrollments();

        if (typeof loadDashboardCounts === "function") {
            loadDashboardCounts();
        }

    } catch (error) {
        console.error("Delete Enrollment Error:", error);
        alert("Server error while deleting Enrollment.");
    }
}


let dmcStudents = [];
function showDMCOptions(){
document.querySelectorAll(".section").forEach(section=>section.classList.add("hidden"));
const reports=document.querySelector(".reports");
if(reports)reports.style.display="none";
const cards=document.querySelector(".cards");
if(cards)cards.style.display="none";
// Hide Program & Academic Session selection box
const programSessionBox = document.getElementById(
    "dashboardProgramSessionSection"
);

if (programSessionBox) {
    programSessionBox.style.display = "none";
}
let section=document.getElementById("dmcTypeSection");
if(!section){
section=document.createElement("section");
section.id="dmcTypeSection";
section.className="section";
section.innerHTML=`
<div class="section-header">
<h2><i class="fa fa-file-lines"></i> Student DMC</h2>
<button type="button" onclick="closeDMCType()"><i class="fa fa-arrow-left"></i> Back</button>
</div>
<div style="display:flex;justify-content:center;padding-top:50px;">
<div style="width:320px;background:#fff;padding:30px;border-radius:10px;box-shadow:0 4px 15px rgba(0,0,0,0.08);text-align:center;">
<i class="fa fa-file-lines" style="font-size:40px;color:#1e3a5f;"></i>
<h2 style="color:#1e3a5f;">Student DMC</h2>
<p style="color:#777;">Select DMC Type</p>
<button type="button" onclick="openSemesterDMC()" style="width:100%;padding:12px;margin-top:12px;border:0;border-radius:6px;background:#1e3a5f;color:white;cursor:pointer;">Semester DMC</button>
<button
    type="button"
    onclick="openFinalDMC()"
    style="width:100%;padding:12px;margin-top:8px;border:0;border-radius:6px;background:#4b6b88;color:white;cursor:pointer;"
>
    Final DMC
</button>
</div>`;
if(reports)reports.parentElement.appendChild(section);
}
section.classList.remove("hidden");
section.style.display = "block";
} 
function closeDMCType() {

    const typeSection = document.getElementById("dmcTypeSection");
    const semesterSection = document.getElementById("semesterDMCSection");
    const finalSection = document.getElementById("finalDMCSection");

    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");
// Show Program & Academic Session selection box again
const programSessionBox = document.getElementById(
    "dashboardProgramSessionSection"
);

if (programSessionBox) {
    programSessionBox.style.display = "block";
}
    // Hide DMC Type page
    if (typeSection) {
        typeSection.classList.add("hidden");
        typeSection.style.display = "none";
    }

    // Hide Semester DMC
    if (semesterSection) {
        semesterSection.classList.add("hidden");
        semesterSection.style.display = "none";
    }

    // Hide Final DMC
    if (finalSection) {
        finalSection.classList.add("hidden");
        finalSection.style.display = "none";
    }

    // Show dashboard cards
    if (cards) {
        cards.classList.remove("hidden");
        cards.style.display = "grid";
    }

    // Show reports
    if (reports) {
        reports.classList.remove("hidden");
        reports.style.display = "block";
    }
}

async function openSemesterDMC() {
    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const academicSession = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    if (!programId || !academicSession) {
        alert(
            "Please select Program and Academic Session on the main dashboard first."
        );
        return;
    }

    const typeSection = document.getElementById("dmcTypeSection");
    const reports = document.querySelector(".reports");
    const cards = document.querySelector(".cards");
    const section = document.getElementById("semesterDMCSection");

    if (!section) {
        alert("Semester DMC section not found.");
        return;
    }

    if (typeSection) {
        typeSection.classList.add("hidden");
        typeSection.style.display = "none";
    }

    if (reports) reports.style.display = "none";
    if (cards) cards.style.display = "none";
const dashboardSelection = document.getElementById(
    "dashboardProgramSessionSection"
);

if (dashboardSelection) {
    dashboardSelection.style.display = "none";
}

    section.classList.remove("hidden");
    section.style.display = "block";

    // Keep the dashboard selection for the DMC filters.
    await loadDMCStudents(programId, academicSession);
    await loadDMCSemesters(programId, academicSession);

    initializeDMCStudentSearch();
}

async function loadDMCStudents(programId, academicSession) {

    const searchInput =
        document.getElementById("dmcStudentSearch");

    const resultsBox =
        document.getElementById("dmcStudentResults");

    const hiddenSelect =
        document.getElementById("dmcStudentSelect");

    // Use the selected dashboard values if not passed directly.
    programId =
        programId ||
        localStorage.getItem("selectedProgramId");

    academicSession =
        academicSession ||
        localStorage.getItem("selectedAcademicSession");

    searchInput.value = "";
    hiddenSelect.value = "";
    dmcStudents = [];

    if (!programId || !academicSession) {
        resultsBox.innerHTML =
            "<p style='padding:10px;color:#777;'>Please select Program and Academic Session first.</p>";
        return;
    }

    resultsBox.innerHTML =
        "<p style='padding:10px;color:#777;'>Loading Students...</p>";

    try {

        const r = await fetch(
            `${API}/student/my-department?program_id=${encodeURIComponent(programId)}&session_id=${encodeURIComponent(academicSession)}`,
            {
                headers: {
                    "Authorization":
                        "Bearer " + localStorage.getItem("token")
                }
            }
        );

        const data = await r.json();

        if (!r.ok) {

            console.log("DMC Student API Error:", data);

            resultsBox.innerHTML =
                "<p style='padding:10px;color:#777;'>Unable to load students</p>";

            return;
        }

dmcStudents =
    (Array.isArray(data)
        ? data
        : (data.students || data.data || [])
    ).filter(student =>
        String(student.program_id) === String(programId) &&
        String(student.session_name).trim() === String(academicSession).trim()
    );

        
        resultsBox.innerHTML =
            `<p style="padding:10px;color:#777;">
                ${dmcStudents.length} students available. Type to search.
            </p>`;

    } catch (error) {

        console.log("Load DMC Students Error:", error);

        resultsBox.innerHTML =
            "<p style='padding:10px;color:#777;'>Unable to load students</p>";
    }
}

// ================= SEARCH DMC STUDENTS =================

function searchDMCStudents(){

    const searchInput =
        document.getElementById("dmcStudentSearch");

    const resultsBox =
        document.getElementById("dmcStudentResults");

    const hiddenSelect =
        document.getElementById("dmcStudentSelect");

    const searchText =
        searchInput.value.trim().toLowerCase();

    hiddenSelect.value = "";

    if(!searchText){

        resultsBox.innerHTML =
            `<p style="padding:10px;color:#777;">
                Type student name, roll no or registration no.
            </p>`;

        return;
    }

    const filtered =
        dmcStudents.filter(student => {

            const name =
                String(student.name || "").toLowerCase();

            const rollNo =
                String(student.roll_no || "").toLowerCase();

            const registrationNo =
                String(student.registration_no || "").toLowerCase();

            return (
                name.includes(searchText) ||
                rollNo.includes(searchText) ||
                registrationNo.includes(searchText)
            );

        });

    resultsBox.innerHTML = "";

    if(filtered.length === 0){

        resultsBox.innerHTML =
            `<p style="padding:10px;color:#777;">
                No student found
            </p>`;

        return;
    }

    filtered.slice(0, 10).forEach(student => {

        const item =
            document.createElement("div");

        item.className =
            "dmc-student-result-item";

        item.innerHTML = `
            <strong>
                ${student.name || "-"}
            </strong>

            <span>
                Roll No: ${student.roll_no || "-"}
            </span>

            <span>
                Reg No: ${student.registration_no || "-"}
            </span>
        `;

        item.onclick = function(){

            searchInput.value =
                `${student.name || "-"} - ${student.roll_no || ""}`;

            hiddenSelect.value =
                student.student_id;

            resultsBox.innerHTML = `
                <div class="dmc-selected-student">
                    <strong>
                        ${student.name || "-"}
                    </strong>

                    <span>
                        Roll No: ${student.roll_no || "-"}
                    </span>

                    <span>
                        Registration No:
                        ${student.registration_no || "-"}
                    </span>
                </div>
            `;
        };

        resultsBox.appendChild(item);

    });

}
// ================= INITIALIZE DMC STUDENT SEARCH =================

function initializeDMCStudentSearch(){

    const searchInput =
        document.getElementById("dmcStudentSearch");

    if(!searchInput) return;

    searchInput.oninput =
        searchDMCStudents;

}

/* ================= LOAD DMC SEMESTERS ================= */

async function loadDMCSemesters() {

    const select = document.getElementById("dmcSemesterSelect");
    const programSelect = document.getElementById("dashboardProgramSelect");

    if (!select || !programSelect) {
        console.error("DMC semester or program dropdown not found.");
        return;
    }

    const programId = programSelect.value;

    // Use the same academic-session value as Program Course
    const session = localStorage.getItem("selectedAcademicSession");

    if (!programId) {
        select.innerHTML =
            '<option value="">Select Program First</option>';
        return;
    }

    // Expected format: 2022-26
    if (!/^\d{4}-\d{2}$/.test(session || "")) {
        select.innerHTML =
            '<option value="">Select Academic Session First</option>';

        console.error("Invalid academic session:", session);
        return;
    }

    select.innerHTML =
        '<option value="">Loading Semesters...</option>';

    try {

        const token = localStorage.getItem("token");

        const url =
            `${API}/semester?program_id=${encodeURIComponent(programId)}` +
            `&session=${encodeURIComponent(session)}`;

        console.log("DMC semester URL:", url);

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const result = await response.json();

        if (!response.ok) {
            console.error("Semester API Error:", response.status, result);

            throw new Error(
                result.message || "Failed to load semesters."
            );
        }

        const semesters = Array.isArray(result)
            ? result
            : (result.semesters || result.data || []);

        // Keep only semesters for the selected academic session
        const filteredSemesters = semesters.filter(semester => {
            const semesterSession =
                String(semester.academic_session || "").trim();

            return semesterSession.startsWith(session + "-");
        });

        select.innerHTML =
            '<option value="">Select Semester</option>';

        if (filteredSemesters.length === 0) {
            select.innerHTML =
                '<option value="">No semesters found for this session</option>';

            console.log("Program ID:", programId);
            console.log("Academic Session:", session);
            console.log("API Result:", semesters);
            return;
        }

        filteredSemesters.forEach(semester => {

            const option = document.createElement("option");

            option.value = semester.semester_id;

            option.textContent =
                `${semester.semester_name} - ${semester.academic_session}`;

            select.appendChild(option);
        });

        console.log("DMC semesters loaded:", filteredSemesters);

    } catch (error) {

        console.error("Error loading DMC semesters:", error);

        select.innerHTML =
            '<option value="">Unable to load semesters</option>';
    }
}

function closeSemesterDMC(){

    const semesterSection =
        document.getElementById("semesterDMCSection");

    const typeSection =
        document.getElementById("dmcTypeSection");

    const cards =
        document.querySelector(".cards");

    const reports =
        document.querySelector(".reports");

    const programSessionBox =
        document.getElementById("dashboardProgramSessionSection");

    // Semester DMC section hide
    if(semesterSection){
        semesterSection.classList.add("hidden");
        semesterSection.style.display = "none";
    }

    // DMC Type selection hide
    if(typeSection){
        typeSection.classList.add("hidden");
        typeSection.style.display = "none";
    }

    // Dashboard cards show
    if(cards){
        cards.classList.remove("hidden");
        cards.style.display = "grid";
    }

    // Reports section show
    if(reports){
        reports.classList.remove("hidden");
        reports.style.display = "block";
    }

    // Program & Academic Session selection box show
    if(programSessionBox){
        programSessionBox.style.display = "block";
    }
}

async function generateSemesterDMC(){
const studentId=document.getElementById("dmcStudentSelect").value;
const semesterId=document.getElementById("dmcSemesterSelect").value;
const box=document.getElementById("semesterDMCResult");

if(!studentId||!semesterId){alert("Please select Student and Semester");return;}

box.style.display="block";
box.innerHTML="<p style='text-align:center;padding:20px'>Loading DMC...</p>";

try{
const r=await fetch(`${API}/semester-dmc/${studentId}/${semesterId}`,{headers:{"Authorization":"Bearer "+localStorage.getItem("token")}});
const data=await r.json();
if(!r.ok){box.innerHTML=`<p>${data.message||"Unable to generate DMC"}</p>`;return;}
renderSemesterDMC(data);
}catch(e){
console.log(e);
box.innerHTML="<p>Server error while generating DMC</p>";
}
}
function renderSemesterDMC(data){
const box=document.getElementById("semesterDMCResult");
const s=data.student||{};
const sem=data.semester||{};
const summary=data.summary||{};
const courses=data.courses||[];

let rows="";

courses.forEach(c=>{
rows+=`
<tr>
<td>${c.course_code||"-"}</td>
<td>${c.course_title||"-"}</td>
<td>${c.credit_hours||0}</td>
<td>${c.total_marks||0}</td>
<td>${c.obtained_marks||0}</td>
<td>${c.percentage!=null?Number(c.percentage).toFixed(1):"0.0"}</td>
<td>${c.grade_point!=null?Number(c.grade_point).toFixed(2):"0.00"}</td>
<td>${c.letter_grade||"-"}</td>
</tr>
`;
});

box.innerHTML=`
<div class="dmc-page">

<div class="dmc-header">

<h2>The University of Azad Jammu and Kashmir Muzaffarabad</h2>

<h3>${s.department||"Department"}</h3>

<h3>Semester Result Card</h3>

<img src="images/uni-logo.png" class="dmc-logo">

<p>
<b>${sem.semester_name||""}</b>
&nbsp;
${sem.academic_session||""}
</p>

</div>

<div class="dmc-student-info">

<div>
<p><b>Name:</b> ${s.name||"-"}</p>
<p><b>Roll No:</b> ${s.roll_no||"-"}</p>
<p><b>Registration No:</b> ${s.registration_no||"-"}</p>
</div>

<div>
<p><b>Program:</b> ${s.program||"-"}</p>
<p><b>Semester:</b> ${sem.semester_name||"-"}</p>
</div>

</div>

<table class="dmc-table">

<thead>
<tr>
<th>Course Code</th>
<th>Course Title</th>
<th>Credit Hours</th>
<th>Total Marks</th>
<th>Marks Obtained</th>
<th>Marks %age</th>
<th>Grade Point</th>
<th>Letter Grade</th>
</tr>
</thead>

<tbody>
${rows}
</tbody>

</table>

<div class="dmc-summary">

<div>
<b>Semester Grand Total:</b>
${summary.semester_grand_total||0}
</div>

<div>
<b>Semester Marks Obtained:</b>
${summary.semester_marks_obtained||0}
</div>

<div>
<b>Percentage (Semester):</b>
${summary.semester_percentage!=null?Number(summary.semester_percentage).toFixed(1)+"%":"-"}
</div>

<div>
<b>GPA:</b>
${summary.gpa!=null?Number(summary.gpa).toFixed(2):"-"}
</div>

<div>
<b>Letter Grade (Semester):</b>
${summary.letter_grade||"-"}
</div>

<div>
<b>CGPA:</b>
${summary.cgpa!=null?Number(summary.cgpa).toFixed(2):"-"}
</div>

<div>
<b>Letter Grade (Cumulative):</b>
${summary.cumulative_letter_grade||"-"}
</div>

<div>
<b>Remarks:</b>
${summary.remarks||"-"}
</div>

</div>

<div class="dmc-signatures">

<div>
<div class="signature-line"></div>
<b>Chairman / Chairperson</b>
</div>

<div>
<div class="signature-line"></div>
<b>Controller of Examinations</b>
</div>

</div>

<div class="dmc-print-button">
<button onclick="window.print()">Print DMC</button>
</div>

</div>
`;
}
/* =====================================================
   FINAL DMC
===================================================== */

let finalDMCStudents = [];
/* =====================================================
   OPEN FINAL DMC
===================================================== */

async function openFinalDMC() {

    const main = document.querySelector(".main");

    if (!main) {
        alert("Main dashboard section not found");
        return;
    }

    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");

    const typeSection = document.getElementById(
        "dmcTypeSection"
    );

    const semesterSection = document.getElementById(
        "semesterDMCSection"
    );

    // Hide dashboard cards and reports
    if (cards) {
        cards.style.display = "none";
    }

    if (reports) {
        reports.style.display = "none";
    }

    // Hide Program & Academic Session selection
    const dashboardSelection = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (dashboardSelection) {
        dashboardSelection.style.display = "none";
    }

    // Hide DMC type selection
    if (typeSection) {
        typeSection.classList.add("hidden");
        typeSection.style.display = "none";
    }

    // Hide Semester DMC
    if (semesterSection) {
        semesterSection.classList.add("hidden");
        semesterSection.style.display = "none";
    }

    // Get or create Final DMC section
    let section = document.getElementById(
        "finalDMCSection"
    );

    if (!section) {

        section = document.createElement("section");

        section.id = "finalDMCSection";
        section.className = "section hidden";

        section.innerHTML = `

            <div class="section-header">

                <h2>Final DMC</h2>

                <button
                    type="button"
                    onclick="closeFinalDMC()"
                >
                    <i class="fa fa-arrow-left"></i> Back
                </button>

            </div>

            <div class="course-form">

                <div class="form-row">

                    <div class="form-group">

                        <label>Select Student</label>

                        <input
                            type="text"
                            id="finalDMCStudentSearch"
                            placeholder="Search student by name, roll no or registration no"
                            autocomplete="off"
                        >

                        <input
                            type="hidden"
                            id="finalDMCStudentSelect"
                        >

                        <div
                            id="finalDMCStudentResults"
                            class="dmc-student-results"
                        >
                            <p style="padding:10px;color:#777;">
                                Loading Students...
                            </p>
                        </div>

                    </div>

                </div>

                <div style="margin-top:15px;">

                    <button
                        type="button"
                        onclick="generateFinalDMC()"
                    >
                        Generate Final DMC
                    </button>

                </div>

            </div>

            <div
                id="finalDMCResult"
                style="display:none;margin-top:25px;"
            ></div>

        `;

        main.appendChild(section);
    }

    // Show Final DMC section
    section.classList.remove("hidden");
    section.style.display = "block";

    // Load students and initialize search
    await loadFinalDMCStudents();

    initializeFinalDMCStudentSearch();
}

/* =====================================================
   LOAD STUDENTS
===================================================== */

/* =====================================================
   LOAD FINAL DMC STUDENTS
   FILTER BY SELECTED PROGRAM AND ACADEMIC SESSION
===================================================== */

async function loadFinalDMCStudents() {

    const searchInput =
        document.getElementById("finalDMCStudentSearch");

    const resultsBox =
        document.getElementById("finalDMCStudentResults");

    const hiddenSelect =
        document.getElementById("finalDMCStudentSelect");

    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const academicSession = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    if (!searchInput || !resultsBox || !hiddenSelect) return;

    searchInput.value = "";
    hiddenSelect.value = "";
    finalDMCStudents = [];

    if (!programId || !academicSession) {
        resultsBox.innerHTML = `
            <p style="padding:10px;color:#777;">
                Please select Program and Academic Session first.
            </p>
        `;
        return;
    }

    resultsBox.innerHTML = `
        <p style="padding:10px;color:#777;">
            Loading Students...
        </p>
    `;

    try {

        const url =
            `${API}/student/my-department` +
            `?program_id=${encodeURIComponent(programId)}` +
            `&session_id=${encodeURIComponent(academicSession)}`;

        const response = await fetch(url, {
            headers: {
                "Authorization":
                    "Bearer " + localStorage.getItem("token")
            }
        });

        const data = await response.json();

        if (!response.ok) {
            resultsBox.innerHTML = `
                <p style="padding:10px;color:#777;">
                    ${data.message || "Unable to load students"}
                </p>
            `;
            return;
        }

        const students = Array.isArray(data)
            ? data
            : (data.students || data.data || []);

        // Keep only students matching the selected Program
        // and Academic Session.
        finalDMCStudents = students.filter(student =>
            String(student.program_id || "").trim() === programId &&
            String(student.session_name || "").trim() === academicSession
        );

        resultsBox.innerHTML = `
            <p style="padding:10px;color:#777;">
                ${finalDMCStudents.length} students available.
                Type to search.
            </p>
        `;

    } catch (error) {

        console.error("Load Final DMC Students Error:", error);

        resultsBox.innerHTML = `
            <p style="padding:10px;color:#777;">
                Unable to load students.
            </p>
        `;
    }
}

/* =====================================================
   INITIALIZE STUDENT SEARCH
===================================================== */

function initializeFinalDMCStudentSearch() {

    const searchInput =
        document.getElementById("finalDMCStudentSearch");

    if (!searchInput) return;

    searchInput.oninput =
        searchFinalDMCStudents;
}


/* =====================================================
   SEARCH STUDENTS
===================================================== */

function searchFinalDMCStudents() {

    const searchInput =
        document.getElementById("finalDMCStudentSearch");

    const resultsBox =
        document.getElementById("finalDMCStudentResults");

    const hiddenSelect =
        document.getElementById("finalDMCStudentSelect");

    const searchText =
        searchInput.value.trim().toLowerCase();

    hiddenSelect.value = "";

    if (!searchText) {

        resultsBox.innerHTML = `

            <p style="padding:10px;color:#777;">
                Type student name, roll no or registration no.
            </p>

        `;

        return;
    }

    const filtered =
        finalDMCStudents.filter(student => {

            const name =
                String(
                    student.name || ""
                ).toLowerCase();

            const rollNo =
                String(
                    student.roll_no || ""
                ).toLowerCase();

            const registrationNo =
                String(
                    student.registration_no || ""
                ).toLowerCase();

            return (
                name.includes(searchText) ||
                rollNo.includes(searchText) ||
                registrationNo.includes(searchText)
            );
        });

    resultsBox.innerHTML = "";

    if (filtered.length === 0) {

        resultsBox.innerHTML = `

            <p style="padding:10px;color:#777;">
                No student found
            </p>

        `;

        return;
    }

    filtered
        .slice(0, 10)
        .forEach(student => {

            const item =
                document.createElement("div");

            item.className =
                "dmc-student-result-item";

            item.innerHTML = `

                <strong>
                    ${student.name || "-"}
                </strong>

                <span>
                    Roll No: ${student.roll_no || "-"}
                </span>

                <span>
                    Reg No: ${student.registration_no || "-"}
                </span>

            `;

            item.onclick = function () {

                searchInput.value =
                    `${student.name || "-"} - ${student.roll_no || ""}`;

                hiddenSelect.value =
                    student.student_id;

                resultsBox.innerHTML = `

                    <div class="dmc-selected-student">

                        <strong>
                            ${student.name || "-"}
                        </strong>

                        <span>
                            Roll No: ${student.roll_no || "-"}
                        </span>

                        <span>
                            Registration No:
                            ${student.registration_no || "-"}
                        </span>

                    </div>

                `;
            };

            resultsBox.appendChild(item);
        });
}


/* =====================================================
   CLOSE FINAL DMC
===================================================== */

function closeFinalDMC() {

    const section =
        document.getElementById("finalDMCSection");

    const typeSection =
        document.getElementById("dmcTypeSection");

    const cards =
        document.querySelector(".cards");

    const reports =
        document.querySelector(".reports");

    if (section) {

        section.classList.add("hidden");
        section.style.display = "none";
    }

    if (cards) {
        cards.style.display = "none";
    }

    if (reports) {
        reports.style.display = "none";
    }

    if (typeSection) {

        typeSection.classList.remove("hidden");
        typeSection.style.display = "block";
    }
}


/* =====================================================
   ROMAN NUMBERS
===================================================== */

function getRomanNumber(number) {

    const roman = [
        "I",
        "II",
        "III",
        "IV",
        "V",
        "VI",
        "VII",
        "VIII",
        "IX",
        "X"
    ];

    return roman[number - 1] || number;
}


/* =====================================================
   GENERATE FINAL DMC
===================================================== */

async function generateFinalDMC() {

    const studentId = String(
        document.getElementById("finalDMCStudentSelect")?.value || ""
    ).trim();

    const box = document.getElementById("finalDMCResult");

    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const academicSession = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    if (!studentId) {
        alert("Please select a student.");
        return;
    }

    if (!programId || !/^\d{4}-\d{2}$/.test(academicSession)) {
        alert("Please select Program and Academic Session first.");
        return;
    }

    if (!box) {
        alert("Final DMC result section not found.");
        return;
    }

    box.style.display = "block";
    box.innerHTML = `
        <p style="text-align:center;padding:20px;">
            Loading Final DMC...
        </p>
    `;

    try {

        const token = localStorage.getItem("token");

        // Get required semester count from the selected program.
        const programResponse = await fetch(
            `${API}/program/${encodeURIComponent(programId)}`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const programData = await programResponse.json();

        if (!programResponse.ok) {
            throw new Error(
                programData.message || "Unable to load program details."
            );
        }

        const requiredSemesters = Number(programData.total_semesters);

        if (
    !Number.isInteger(requiredSemesters) ||
    requiredSemesters < 1
) {
    throw new Error("Invalid program semester count.");
}

        // Load semesters for the selected program and session only.
        const semesterURL =
            `${API}/semester?program_id=${encodeURIComponent(programId)}` +
            `&session=${encodeURIComponent(academicSession)}`;

        const semesterResponse = await fetch(semesterURL, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const semesterData = await semesterResponse.json();

        if (!semesterResponse.ok) {
            throw new Error(
                semesterData.message || "Unable to load semesters."
            );
        }

        const semesters = Array.isArray(semesterData)
            ? semesterData
            : (semesterData.semesters || semesterData.data || []);

       
        // Count only regular Fall/Spring semesters.
        // Summer semesters are excluded.
        const filteredSemesters = semesters.filter(semester => {
            const name = String(semester.semester_name || "").trim();
            const session = String(semester.academic_session || "").trim();

            return (
                ["Fall", "Spring"].includes(name) &&
                session.startsWith(academicSession + "-") &&
                /^\d{4}-\d{2}-(I|II|III|IV|V|VI|VII|VIII)$/.test(session)
            );
        });

        // Require all regular semesters to exist before generating Final DMC.
        if (filteredSemesters.length !== requiredSemesters) {
            box.innerHTML = `
                <p style="padding:20px;text-align:center;color:#b00020;">
                    Final DMC cannot be generated yet.
                    This program requires ${requiredSemesters} regular semesters,
                    but only ${filteredSemesters.length} were found for the
                    selected Academic Session. Summer semesters are excluded.
                </p>
            `;
            return;
        }


        if (filteredSemesters.length === 0) {
            box.innerHTML = `
                <p style="padding:20px;text-align:center;">
                    No semesters found for the selected Program and Academic Session.
                </p>
            `;
            return;
        }

        // Fetch the selected student's result for each regular semester.
        const semesterResults = [];

        for (const semester of filteredSemesters) {
            const resultResponse = await fetch(
                `${API}/semester-dmc/${encodeURIComponent(studentId)}/${encodeURIComponent(semester.semester_id)}`,
                {
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            const resultData = await resultResponse.json();

            if (
                resultResponse.ok &&
                resultData.student &&
                String(resultData.student.student_id) === studentId
            ) {
                semesterResults.push({
                    semester: semester,
                    data: resultData
                });
            }
        }

        // Load Summer semesters separately; they do NOT count
        // toward the required number of regular semesters.
        const summerSemesters = semesters.filter(semester =>
            String(semester.semester_name || "").trim().toLowerCase() === "summer" &&
            /^\d{4}$/.test(String(semester.academic_session || "").trim())
        );

        for (const semester of summerSemesters) {
            const resultResponse = await fetch(
                `${API}/semester-dmc/${encodeURIComponent(studentId)}/${encodeURIComponent(semester.semester_id)}`,
                {
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            const resultData = await resultResponse.json();

            if (
                resultResponse.ok &&
                resultData.student &&
                String(resultData.student.student_id) === studentId &&
                Array.isArray(resultData.courses) &&
                resultData.courses.length > 0
            ) {
                semesterResults.push({
                    semester: semester,
                    data: resultData
                });
            }
        }

        if (semesterResults.length === 0) {
            box.innerHTML = `
                <p style="padding:20px;text-align:center;">
                    No semester results found for this student in the selected academic session.
                </p>
            `;
            return;
        }

        
        // Sort regular semesters and Summer semesters.
        semesterResults.sort((a, b) => {
            function getSemesterNumber(item) {
                const name = String(
                    item.semester.semester_name || ""
                ).trim().toLowerCase();

                if (name === "summer") return null;

                const roman = String(
                    item.semester.academic_session || ""
                ).split("-").pop();

                const romanNumbers = {
                    I: 1, II: 2, III: 3, IV: 4,
                    V: 5, VI: 6, VII: 7, VIII: 8
                };

                return romanNumbers[roman] || 99;
            }

            const aNumber = getSemesterNumber(a);
            const bNumber = getSemesterNumber(b);

            if (aNumber === null && bNumber === null) {
                return Number(a.semester.academic_session) -
                       Number(b.semester.academic_session);
            }

            if (aNumber === null) {
                return aNumber === bNumber ? 0 : 1;
            }

            if (bNumber === null) {
                return -1;
            }

            return aNumber - bNumber;
        });

        // Fetch all course attempts for the selected student.
        const repeatResponse = await fetch(
            `${API}/repeat-courses/${encodeURIComponent(studentId)}`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const repeatData = await repeatResponse.json();

        if (!repeatResponse.ok) {
            throw new Error(
                repeatData.message || "Unable to load repeat courses."
            );
        }

        const allAttempts = Array.isArray(repeatData.attempts)
            ? repeatData.attempts
            : [];

        renderFinalDMC(semesterResults, allAttempts);

    } catch (error) {

        console.error("Generate Final DMC Error:", error);

        box.style.display = "block";
        box.innerHTML = `
            <p style="padding:20px;text-align:center;color:#b00020;">
                ${error.message || "Unable to generate Final DMC."}
            </p>
        `;
    }
}

/* =====================================================
   RENDER FINAL DMC
===================================================== */

function renderFinalDMC(semesterResults, allAttempts = []) {

    const box = document.getElementById("finalDMCResult");

    if (!box || !semesterResults.length) {
        if (box) box.innerHTML = "<p>No semester results found.</p>";
        return;
    }

    const firstData = semesterResults[0].data || {};
    const student = firstData.student || {};

    let totalCredits = 0;
    let totalMarks = 0;
    let totalObtained = 0;
    let totalQualityPoints = 0;

    /*
       Arrange attempts by semester ID and enrollment ID.
       Every re-enrollment has its own enrollment_id.
    */const sortedAttempts = [...allAttempts].sort((a, b) =>
    Number(a.enrollment_id || 0) - Number(b.enrollment_id || 0)
);
    const attemptsByCourse = {};

    sortedAttempts.forEach(attempt => {
        const id = String(attempt.course_id);

        if (!attemptsByCourse[id]) {
            attemptsByCourse[id] = [];
        }

        attemptsByCourse[id].push(attempt);
    });
    function getAttemptStars(attempt) {
    const attempts =
        attemptsByCourse[String(attempt.course_id)] || [];

    const index = attempts.findIndex(item =>
        String(item.enrollment_id) ===
        String(attempt.enrollment_id)
    );
// asterik 
    return index > 0 ? "*".repeat(index) : "";
}
 /*
       Find courses that failed in the selected regular semesters.
       Their original semester results will remain unchanged.
    */
    const failedCourseIds = new Set();

    semesterResults.forEach(result => {
        const semesterName = String(
            result.semester.semester_name || ""
        ).trim().toLowerCase();

        if (semesterName === "summer") return;

        (result.data.courses || []).forEach(course => {
            if (
                String(course.letter_grade || "").trim().toUpperCase() === "F"
            ) {
                failedCourseIds.add(String(course.course_id));
            }
        });
    });

    /*
       Repeat box:
       - Exclude courses from the selected regular semesters.
       - Exclude Summer attempts because they appear in Summer.
       - Include later attempts of failed courses offered in other sessions.
    */
    const displayedSemesterIds = new Set(
        semesterResults.map(result => String(result.semester.semester_id))
    );
const repeatedAttempts = sortedAttempts.filter(attempt => {
    const semesterName = String(
        attempt.semester_name || ""
    ).trim().toLowerCase();

    const courseAttempts =
        attemptsByCourse[String(attempt.course_id)] || [];

    const isActuallyRepeated = courseAttempts.length > 1;

    const isInDisplayedSemester = displayedSemesterIds.has(
        String(attempt.semester_id)
    );

    return (
        isActuallyRepeated &&
        semesterName !== "summer" &&
        !isInDisplayedSemester
    );
});
    let semesterHTML = "";

    /* ================= BUILD SEMESTER TABLES ================= */

semesterResults.forEach((result, index) => {

    const data = result.data || {};
    const courses = data.courses || [];

    const isSummer = String(
        result.semester.semester_name || ""
    ).trim().toLowerCase() === "summer";

    let rows = "";

    courses.forEach(course => {

        const creditHours = Number(course.credit_hours || 0);
        const gradePoint = Number(course.grade_point || 0);

        totalCredits += creditHours;
        totalMarks += Number(course.total_marks || 0);
        totalObtained += Number(course.obtained_marks || 0);
        totalQualityPoints += gradePoint * creditHours;
let courseStars = "";

if (isSummer) {
    const attemptList = allAttempts.filter(item =>
        String(item.course_code || "").trim().toUpperCase() ===
        String(course.course_code || "").trim().toUpperCase()
    );

    const summerAttempt = attemptList.find(item =>
        String(item.semester_name || "").trim().toLowerCase() === "summer" &&
        String(item.academic_session || "") ===
        String(result.semester.academic_session || "")
    );

    if (summerAttempt) {
        courseStars = getAttemptStars(summerAttempt);
    }
}
        rows += `
            <tr>
                <td>${course.course_code || "-"}${courseStars}</td>
                <td>${course.course_title || "-"}</td>
                <td>${course.credit_hours || 0}</td>
                <td>${course.total_marks || 0}</td>
                <td>${course.obtained_marks || 0}</td>
                <td>${Number(course.percentage || 0).toFixed(1)}</td>
                <td>${Number(course.grade_point || 0).toFixed(2)}</td>
                <td>${course.letter_grade || "-"}</td>
            </tr>
        `;
    });

    const heading = isSummer
        ? `Summer ${result.semester.academic_session}`
        : `Semester ${
            String(result.semester.academic_session || "").split("-").pop()
            || getRomanNumber(index + 1)
        }`;

    // Empty semester ka box create nahi hoga
    if (courses.length > 0) {
        semesterHTML += `
            <div class="final-semester-block" style="margin-top:20px;">
                <h3 style="text-align:center;margin:10px 0;padding:8px;">
                    ${heading}
                </h3>

                <table class="dmc-table">
                    <thead>
                        <tr>
                            <th>Course Code</th>
                            <th>Course Title</th>
                            <th>Credit Hours</th>
                            <th>Total Marks</th>
                            <th>Marks Obtained</th>
                            <th>Marks %age</th>
                            <th>Grade Point</th>
                            <th>Letter Grade</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>
            </div>
        `;
    }

});
    /* ================= REPEAT COURSES TABLE ================= */

    let repeatRows = "";

    repeatedAttempts.forEach(attempt => {
        repeatRows += `
            <tr>
                <td>${attempt.course_code || "-"}${getAttemptStars(attempt)}</td>
                <td>${attempt.course_title || "-"}</td>
                <td>
                    ${attempt.semester_name || "-"}
                    ${attempt.academic_session || ""}
                </td>
                <td>${attempt.credit_hours || 0}</td>
                <td>${attempt.total_marks || 0}</td>
                <td>${attempt.obtained_marks || 0}</td>
                <td>${Number(attempt.percentage || 0).toFixed(1)}%</td>
                <td>${Number(attempt.grade_point || 0).toFixed(2)}</td>
                <td>${attempt.letter_grade || "-"}</td>
            </tr>
        `;
    });

    /* ================= OVERALL SUMMARY ================= */

    const overallPercentage = totalMarks > 0
        ? (totalObtained / totalMarks) * 100
        : 0;

    const cgpa = totalCredits > 0
        ? totalQualityPoints / totalCredits
        : 0;

    let finalGrade = "-";

    if (cgpa >= 3.70) finalGrade = "A";
    else if (cgpa >= 3.00) finalGrade = "B";
    else if (cgpa >= 2.50) finalGrade = "C";
    else if (cgpa >= 2.00) finalGrade = "D";
    else if (cgpa > 0) finalGrade = "F";

    /* ================= FINAL DMC HTML ================= */

    box.innerHTML = `
        <div class="dmc-page final-dmc-page">

            <div class="dmc-header">
                <h2>The University of Azad Jammu and Kashmir Muzaffarabad</h2>

                <img
                    src="images/uni-logo.png"
                    class="dmc-logo"
                    style="display:block;margin:8px auto;width:70px;height:70px;object-fit:contain;"
                >

                <h3>${student.department || "Department"}</h3>
                <h3>FINAL DMC / TRANSCRIPT</h3>
            </div>

            <div class="dmc-student-info">
                <div>
                    <p><b>Name:</b> ${student.name || "-"}</p>
                    <p><b>Roll No:</b> ${student.roll_no || "-"}</p>
                </div>
                <div>
                    <p><b>Registration No:</b> ${student.registration_no || "-"}</p>
                    <p><b>Program:</b> ${student.program || "-"}</p>
                </div>
            </div>

            ${semesterHTML}

            <div class="final-semester-block" style="margin-top:20px;">
                <h3 style="text-align:center;margin:10px 0;padding:8px;">
                    REPEAT COURSES
                </h3>

                <table class="dmc-table">
                    <thead>
                        <tr>
                            <th>Course Code</th>
                            <th>Course Title</th>
                            <th>Semester</th>
                            <th>Credit Hours</th>
                            <th>Total Marks</th>
                            <th>Marks Obtained</th>
                            <th>Marks %age</th>
                            <th>Grade Point</th>
                            <th>Letter Grade</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${repeatRows || `
                            <tr>
                                <td colspan="9">No repeat attempts found.</td>
                            </tr>
                        `}
                    </tbody>
                </table>
            </div>

            <div class="dmc-summary"
                style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:25px;">

                <div>
                    <p><b>Total Credit Hours:</b> ${totalCredits}</p>
                    <p><b>Grand Total Marks:</b> ${totalMarks}</p>
                    <p><b>Marks Obtained:</b> ${totalObtained}</p>
                    <p><b>Overall Percentage:</b> ${overallPercentage.toFixed(1)}%</p>
                </div>

                <div>
                    <p><b>CGPA:</b> ${cgpa.toFixed(2)}</p>
                    <p><b>Final Letter Grade:</b> ${finalGrade}</p>
                    <p><b>Result:</b> ${finalGrade === "F" ? "Fail" : "Pass"}</p>
                    <p><b>Remarks:</b> ${finalGrade === "F" ? "Needs Improvement" : "Satisfactory"}</p>
                </div>
            </div>

            <div class="dmc-signatures">
                <div>
                    <div class="signature-line"></div>
                    <b>Head of Department</b>
                </div>
                <div>
                    <div class="signature-line"></div>
                    <b>Dean / Authorized Officer</b>
                </div>
            </div>

            <div class="dmc-print-button">
                <button onclick="printFinalDMC()">Print Final DMC</button>
            </div>

        </div>
    `;
}

/* =====================================================
   PRINT FINAL DMC - FIT ON ONE A4 PAGE
===================================================== */

/* =====================================================
   PRINT FINAL DMC - A4 COMPACT LAYOUT
===================================================== */

function printFinalDMC() {

    const result = document.getElementById("finalDMCResult");

    if (!result) {
        alert("Final DMC not found.");
        return;
    }

    const printWindow = window.open(
        "",
        "_blank",
        "width=1000,height=800"
    );

    if (!printWindow) {
        alert("Please allow pop-ups to print Final DMC.");
        return;
    }

    const stylesheetURL = new URL(
        "admin-dashboard.css",
        window.location.href
    ).href;

    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Final DMC</title>
            <link rel="stylesheet" href="${stylesheetURL}">

            <style>
                @page {
                    size: A4 portrait;
                    margin: 5mm;
                }

                * {
                    box-sizing: border-box !important;
                }

                html, body {
                    margin: 0 !important;
                    padding: 0 !important;
                    width: 100% !important;
                    background: white !important;
                    color: black !important;
                    font-family: Arial, sans-serif !important;
                }

                #finalDMCResult {
                    width: 100% !important;
                    margin: 0 !important;
                    padding: 0 !important;
                }

                .final-dmc-page {
                    width: 100% !important;
                    max-width: 100% !important;
                    margin: 0 !important;
                    padding: 2mm !important;
                    box-shadow: none !important;
                    border: none !important;
                    transform: none !important;
                    zoom: 1 !important;
                }

                .final-dmc-semester {
                    width: 100% !important;
                    max-width: 100% !important;
                    margin: 3px 0 0 !important;
                    padding: 0 !important;
                }

                .final-semester-heading {
                    padding: 3px 5px !important;
                    margin: 0 0 2px !important;
                    font-size: 10px !important;
                }

                .final-semester-heading h3 {
                    margin: 0 !important;
                    font-size: 10px !important;
                }

                .final-semester-heading span {
                    font-size: 9px !important;
                }

                .final-dmc-page table,
                .final-dmc-page .dmc-table {
                    width: 100% !important;
                    max-width: 100% !important;
                    table-layout: fixed !important;
                    border-collapse: collapse !important;
                    margin: 2px 0 !important;
                    font-size: 8px !important;
                }

                .final-dmc-page th,
                .final-dmc-page td {
                    padding: 2px !important;
                    line-height: 1.1 !important;
                    overflow-wrap: anywhere !important;
                    word-break: normal !important;
                }

                .final-semester-summary {
                    padding: 3px !important;
                    margin: 2px 0 0 !important;
                    gap: 5px !important;
                    font-size: 8px !important;
                }

                .final-dmc-summary {
                    margin-top: 5px !important;
                    padding-top: 4px !important;
                }

                .final-dmc-summary h3 {
                    margin: 0 0 3px !important;
                    font-size: 10px !important;
                }

                .final-summary-grid {
                    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
                    gap: 3px !important;
                }

                .final-summary-grid div {
                    min-width: 0 !important;
                    padding: 3px !important;
                    gap: 2px !important;
                }

                .final-summary-grid b {
                    font-size: 8px !important;
                }

                .final-summary-grid span {
                    font-size: 9px !important;
                    overflow-wrap: anywhere !important;
                }

                .dmc-print-button,
                button {
                    display: none !important;
                }

                img {
                    max-width: 100% !important;
                    height: auto !important;
                }
            </style>
        </head>

        <body>
            <div id="finalDMCResult">
                ${result.innerHTML}
            </div>
        </body>
        </html>
    `);

    printWindow.document.close();

    printWindow.onload = function () {
        printWindow.focus();
        printWindow.print();
    };
}

/* =====================================================
   CLO ATTAINMENT REPORT
   DEPARTMENT ADMIN
===================================================== */

let cloAttainmentChart = null;


/* =====================================================
   GET LOGIN TOKEN
===================================================== */

function getCLOReportToken() {
    return localStorage.getItem("token");
}


/* =====================================================
   COMMON API HEADERS
===================================================== */

function cloReportHeaders() {

    const token = getCLOReportToken();

    return {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
    };
}
/* =====================================================
   OPEN CLO REPORT
   USE DASHBOARD PROGRAM AND SESSION
===================================================== */

async function openCLOReportSection() {

    // Hide all sections
    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
        section.style.display = "none";
    });

    // Get CLO Report section
    const section = document.getElementById("cloReportSection");

    if (!section) {
        console.error("CLO Report Section not found");
        return;
    }

    // Show CLO Report section
    section.classList.remove("hidden");
    section.style.display = "block";

    // Hide previous report result
    const result = document.getElementById("cloReportResult");

    if (result) {
        result.style.display = "none";
    }

    // Reset CLO report form
    resetCLOReportForm();

    // Get selected Program and Academic Session
    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const academicSession = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    // Validate selection
    if (
        !programId ||
        !Number.isInteger(Number(programId)) ||
        Number(programId) <= 0 ||
        !/^\d{4}-\d{2}$/.test(academicSession)
    ) {
        alert(
            "Please select Program and Academic Session from the dashboard first."
        );
        return;
    }

    console.log("CLO REPORT PROGRAM:", programId);
    console.log("CLO REPORT SESSION:", academicSession);

    // Load report dropdowns
    try {
        await loadCLOReportSemesters();
        await loadCLOReportCourses();
    } catch (error) {
        console.error("Error loading CLO Report:", error);
    }
}

/* =====================================================
   CLOSE CLO REPORT
===================================================== */

/* ================= CLOSE CLO ATTAINMENT REPORT ================= */

function closeCLOReportSection() {

    // Hide CLO Attainment Report section
    const cloReportSection = document.getElementById(
        "cloReportSection"
    );

    if (cloReportSection) {
        cloReportSection.classList.add("hidden");
        cloReportSection.style.display = "none";
    }

    // Restore dashboard cards
    const cards = document.querySelector(".cards");

    if (cards) {
        cards.style.display = "grid";
    }

    // Restore reports
    const reports = document.querySelector(".reports");

    if (reports) {
        reports.style.display = "block";
    }

    // Restore Program & Academic Session selection
    const programSessionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (programSessionBox) {
        programSessionBox.style.display = "block";
    }

    // Hide CLO report result
    const result = document.getElementById("cloReportResult");

    if (result) {
        result.style.display = "none";
    }
}

/* =====================================================
   RESET FORM
===================================================== */

function resetCLOReportForm() {

    const program = document.getElementById("cloProgramSelect");
    const semester = document.getElementById("cloSemesterSelect");
    const course = document.getElementById("cloCourseSelect");
    const search = document.getElementById("cloStudentSearch");
    const student = document.getElementById("cloStudentSelect");
    const results = document.getElementById("cloStudentResults");

    if (program) program.value = "";
    if (semester) semester.value = "";
    if (course) course.value = "";
    if (search) search.value = "";
    if (student) student.value = "";
    if (results) results.innerHTML = "";
}


/* =====================================================
   LOAD PROGRAMS
===================================================== */

async function loadCLOReportPrograms() {

    const select = document.getElementById("cloProgramSelect");

    if (!select) return;

    select.innerHTML = `
        <option value="">Select Program</option>
    `;

    try {

        const response = await fetch(`${API}/program`, {
            method: "GET",
            headers: cloReportHeaders()
        });

        console.log("PROGRAM API STATUS:", response.status);

        const data = await response.json();

        console.log("PROGRAM API DATA:", data);

        if (!response.ok) {
            throw new Error(data.message || "Program API failed");
        }

        const programs =
            Array.isArray(data)
                ? data
                : data.programs || data.data || [];

        programs.forEach(program => {

            const option = document.createElement("option");

            option.value = program.program_id;

            option.textContent =
                program.program_name;

            select.appendChild(option);
        });

    } catch (error) {

        console.error(
            "CLO Report Program Error:",
            error
        );
    }
}


/* =====================================================
   LOAD SEMESTERS
===================================================== */

async function loadCLOReportSemesters() {
    const select = document.getElementById("cloSemesterSelect");

    if (!select) return;

    select.innerHTML = `<option value="">Select Semester</option>`;

    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const session = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();
console.log(
    "Dashboard Program ID:",
    localStorage.getItem("selectedProgramId")
);

console.log(
    "Dashboard Academic Session:",
    localStorage.getItem("selectedAcademicSession")
);
    if (!programId || !session) {
        console.error("Program or Academic Session not selected.");
        return;
    }

    const token = localStorage.getItem("token");

    try {
        const url =
            `${API}/semester?program_id=${encodeURIComponent(programId)}` +
            `&session=${encodeURIComponent(session)}`;

        const response = await fetch(url, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load semesters.");
        }

        const semesters = Array.isArray(data)
            ? data
            : data.semesters || data.data || [];

        semesters.forEach(semester => {
            const option = document.createElement("option");

            option.value = semester.semester_id;
            option.textContent = semester.academic_session;

            select.appendChild(option);
        });

        console.log("CLO Report Program:", programId);
        console.log("CLO Report Session:", session);
        console.log("CLO Report Semesters:", semesters);

    } catch (error) {
        console.error("CLO Report Semester Error:", error);
    }
}
/* =====================================================
   LOAD COURSES
===================================================== */

/* =====================================================
   CLO REPORT COURSE SEARCH
===================================================== */

let cloReportCourses = [];

async function loadCLOReportCourses() {
    const searchInput = document.getElementById("cloCourseSearch");
    const resultsBox = document.getElementById("cloCourseResults");
    const hiddenCourse = document.getElementById("cloCourseSelect");

    if (!searchInput || !resultsBox || !hiddenCourse) return;

    searchInput.value = "";
    hiddenCourse.value = "";
    resultsBox.innerHTML = "";

    try {
        const response = await fetch(`${API}/course`, {
            method: "GET",
            headers: cloReportHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Course API failed");
        }

        cloReportCourses = Array.isArray(data)
            ? data
            : data.courses || data.data || [];

    } catch (error) {
        console.error("CLO Report Course Error:", error);
    }
}

/* ================= COURSE SEARCH ================= */

document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("cloCourseSearch");

    if (searchInput) {
        searchInput.addEventListener("input", searchCLOReportCourses);
    }
});

function searchCLOReportCourses() {
    const searchInput = document.getElementById("cloCourseSearch");
    const resultsBox = document.getElementById("cloCourseResults");
    const hiddenCourse = document.getElementById("cloCourseSelect");

    if (!searchInput || !resultsBox || !hiddenCourse) return;

    const keyword = searchInput.value.trim().toLowerCase();

    hiddenCourse.value = "";
    resultsBox.innerHTML = "";

    if (keyword.length < 1) return;

    const filteredCourses = cloReportCourses.filter(course => {
        const code = String(course.course_code || "").toLowerCase();
        const title = String(course.title || course.course_name || "").toLowerCase();

        return code.includes(keyword) || title.includes(keyword);
    });

    if (filteredCourses.length === 0) {
        resultsBox.innerHTML = `
            <div class="clo-student-item">No course found</div>
        `;
        return;
    }

    filteredCourses.slice(0, 10).forEach(course => {
        const item = document.createElement("div");
        item.className = "clo-student-item";

        const code = course.course_code || "";
        const title = course.title || course.course_name || "";

        item.textContent = `${code} - ${title}`;

        item.addEventListener("click", function () {
            searchInput.value = `${code} - ${title}`;
            hiddenCourse.value = course.course_id;
            resultsBox.innerHTML = "";

            console.log("Selected CLO Report Course:", course);
        });

        resultsBox.appendChild(item);
    });
}

/* =====================================================
   STUDENT SEARCH EVENT
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const search =
            document.getElementById(
                "cloStudentSearch"
            );

        if (search) {

            search.addEventListener(
                "input",
                searchCLOReportStudents
            );
        }
    }
);
async function searchCLOReportStudents() {

    const searchInput =
        document.getElementById("cloStudentSearch");

    const resultsBox =
        document.getElementById("cloStudentResults");

    const hiddenStudent =
        document.getElementById("cloStudentSelect");

    if (!searchInput || !resultsBox) {
        return;
    }

    const keyword =
        searchInput.value.trim().toLowerCase();

    if (hiddenStudent) {
        hiddenStudent.value = "";
    }

    resultsBox.innerHTML = "";

    if (keyword.length < 2) {
        return;
    }

    try {

        // IMPORTANT:
        // Student API is /api/student
        const response = await fetch(
            `${API}/api/student`,
            {
                method: "GET",
                headers: cloReportHeaders()
            }
        );

        console.log(
            "STUDENT API STATUS:",
            response.status
        );

        const data = await response.json();

        console.log(
            "STUDENT API DATA:",
            data
        );

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Student API failed"
            );
        }


        // Your API directly returns array
        const students =
            Array.isArray(data)
                ? data
                : data.students ||
                  data.data ||
                  [];


        console.log(
            "STUDENTS:",
            students
        );


        const filteredStudents =
            students.filter(student => {

                const name =
                    String(
                        student.name || ""
                    ).toLowerCase();

                const rollNo =
                    String(
                        student.roll_no || ""
                    ).toLowerCase();

                const registrationNo =
                    String(
                        student.registration_no || ""
                    ).toLowerCase();


                return (
                    name.includes(keyword) ||
                    rollNo.includes(keyword) ||
                    registrationNo.includes(keyword)
                );

            });


        if (
            filteredStudents.length === 0
        ) {

            resultsBox.innerHTML = `
                <div class="clo-student-item">
                    No student found
                </div>
            `;

            return;
        }


        filteredStudents
            .slice(0, 10)
            .forEach(student => {

                const item =
                    document.createElement("div");

                item.className =
                    "clo-student-item";


                item.innerHTML = `
                    <strong>
                        ${student.name || ""}
                    </strong>

                    <small>
                        Roll No:
                        ${student.roll_no || "-"}
                    </small>

                    <small>
                        Registration No:
                        ${student.registration_no || "-"}
                    </small>
                `;


                item.addEventListener(
                    "click",
                    function () {

                        // Show selected student name
                        searchInput.value =
                            student.name || "";


                        // Store student ID
                        if (hiddenStudent) {

                            hiddenStudent.value =
                                student.student_id;
                        }


                        // Hide results
                        resultsBox.innerHTML = "";

                        console.log(
                            "SELECTED STUDENT:",
                            student
                        );

                    }
                );


                resultsBox.appendChild(item);

            });


    } catch (error) {

        console.error(
            "CLO Student Search Error:",
            error
        );

        resultsBox.innerHTML = `
            <div class="clo-student-item">
                Error loading students
            </div>
        `;
    }
}

/* =====================================================
   FIND COURSE OFFERING
===================================================== */

async function findCLOReportOffering(
    courseId,
    semesterId
) {

    try {

        const response =
            await fetch(
                `${API}/course-offering`,
                {
                    method: "GET",
                    headers: cloReportHeaders()
                }
            );

        if (!response.ok) {
            throw new Error(
                "Course Offering API failed"
            );
        }

        const data =
            await response.json();

        const offerings =
            Array.isArray(data)
                ? data
                : data.offerings ||
                  data.data ||
                  [];

        for (const offering of offerings) {

            try {

                const detailResponse =
                    await fetch(
                        `${API}/course-offering/${offering.offering_id}`,
                        {
                            method: "GET",
                            headers:
                                cloReportHeaders()
                        }
                    );

                if (!detailResponse.ok) {
                    continue;
                }

                const detail =
                    await detailResponse.json();

                if (
                    String(detail.course_id) ===
                        String(courseId) &&
                    String(detail.semester_id) ===
                        String(semesterId)
                ) {

                    return {
                        ...offering,
                        ...detail
                    };
                }

            } catch (error) {

                console.error(
                    "Offering detail error:",
                    error
                );
            }
        }

        return null;

    } catch (error) {

        console.error(
            "Find Offering Error:",
            error
        );

        return null;
    }
}

/* =====================================================
   GENERATE CLO REPORT
===================================================== */

async function generateCLOReport() {

    const semesterElement =
        document.getElementById("cloSemesterSelect");

    const courseElement =
        document.getElementById("cloCourseSelect");

    const studentElement =
        document.getElementById("cloStudentSelect");

    const semesterId = semesterElement?.value || "";
    const courseId = courseElement?.value || "";
    const studentId = studentElement?.value || "";

    // Program is selected from the dashboard
    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    if (!programId) {
        alert("Please select Program from the dashboard.");
        return;
    }

    if (!semesterId) {
        alert("Please select Semester.");
        return;
    }

    if (!courseId) {
        alert("Please search and select a Course.");
        return;
    }

    if (!studentId) {
        alert("Please search and select a Student.");
        return;
    }

    try {

        const selectedOffering =
            await findCLOReportOffering(courseId, semesterId);

        if (!selectedOffering) {
            alert(
                "No Course Offering found for the selected Course and Semester."
            );
            return;
        }

        const offeringId = selectedOffering.offering_id;

        console.log("Selected Program:", programId);
        console.log("Selected CLO Report Offering:", selectedOffering);
        console.log("Selected Student ID:", studentId);

        const response = await fetch(
            `${API}/admin/clo-report/${studentId}/${offeringId}`,
            {
                method: "GET",
                headers: cloReportHeaders()
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to generate CLO report.");
            console.error("CLO Report API Error:", data);
            return;
        }

        displayCLOReport(data);

    } catch (error) {
        console.error("Generate CLO Report Error:", error);
        alert("Error generating CLO report. Check the browser Console.");
    }
}

/* =====================================================
   DISPLAY REPORT
===================================================== */

function displayCLOReport(data) {

    const result =
        document.getElementById(
            "cloReportResult"
        );

    if (!result) return;


    document.getElementById(
        "reportStudentName"
    ).value =
        data.student?.name || "";


    document.getElementById(
        "reportRollNo"
    ).value =
        data.student?.roll_no || "";


    document.getElementById(
        "reportProgram"
    ).value =
        data.program?.program_name || "";


    document.getElementById(
        "reportCourse"
    ).value =
        `${data.course?.course_code || ""} - ${data.course?.course_name || ""}`;


    document.getElementById(
        "reportSemester"
    ).value =
        `${data.semester?.semester_name || ""} - ${data.semester?.academic_session || ""}`;


    document.getElementById(
        "reportInstructor"
    ).value =
        data.instructor?.name || "";


    const tbody =
        document.querySelector(
            "#cloReportTable tbody"
        );

    tbody.innerHTML = "";


    const cloData =
        data.clo_attainment || [];


    cloData.forEach(clo => {

        const row =
            document.createElement("tr");


        const attained =
            clo.attainment_percentage !== null &&
            clo.attainment_percentage !== undefined
                ? `${Number(
                    clo.attainment_percentage
                  ).toFixed(2)}%`
                : "-";


        let statusClass =
            "clo-not-available";


        if (
            clo.status === "Achieved"
        ) {

            statusClass =
                "clo-achieved";

        } else if (
            clo.status === "Not Achieved"
        ) {

            statusClass =
                "clo-not-achieved";
        }


        row.innerHTML = `

            <td>
                ${clo.clo_code || "-"}
            </td>

            <td>
                ${clo.clo_description || "-"}
            </td>

            <td>
                ${clo.target_percentage || 60}%
            </td>

            <td>
                ${attained}
            </td>

            <td>
                <span class="${statusClass}">
                    ${clo.status || "Not Available"}
                </span>
            </td>

        `;


        tbody.appendChild(row);
    });


    const overall =
        data.overall || {};


    const overallPercentage =
        Number(
            overall.attainment_percentage || 0
        );


    document.getElementById(
        "overallCLOPercentage"
    ).textContent =
        `${overallPercentage.toFixed(2)}%`;


    const overallStatus =
        document.getElementById(
            "overallCLOStatus"
        );


    overallStatus.textContent =
        overall.status ||
        "Not Available";


    overallStatus.className = "";


    if (
        overall.status === "Achieved"
    ) {

        overallStatus.classList.add(
            "overall-achieved"
        );

    } else if (
        overall.status === "Not Achieved"
    ) {

        overallStatus.classList.add(
            "overall-not-achieved"
        );

    } else {

        overallStatus.classList.add(
            "overall-not-available"
        );
    }


    const dateInput =
        document.getElementById(
            "cloReportDate"
        );


    if (dateInput) {

        dateInput.value =
            new Date()
                .toISOString()
                .split("T")[0];
    }


    result.style.display =
        "block";


    loadChartJSAndCreateChart(
        cloData
    );
}


/* =====================================================
   LOAD CHART.JS
===================================================== */

function loadChartJSAndCreateChart(
    cloData
) {

    if (
        typeof Chart !==
        "undefined"
    ) {

        createCLOAttainmentChart(
            cloData
        );

        return;
    }


    const script =
        document.createElement("script");


    script.src =
        "https://cdn.jsdelivr.net/npm/chart.js";


    script.onload =
        function () {

            createCLOAttainmentChart(
                cloData
            );
        };


    script.onerror =
        function () {

            console.error(
                "Chart.js could not be loaded."
            );
        };


    document.head.appendChild(
        script
    );
}


/* =====================================================
   CREATE CHART
===================================================== */

function createCLOAttainmentChart(
    cloData
) {

    const canvas =
        document.getElementById(
            "cloAttainmentChart"
        );


    if (!canvas) return;


    if (cloAttainmentChart) {

        cloAttainmentChart.destroy();

        cloAttainmentChart = null;
    }


    const labels =
        cloData.map(
            clo => clo.clo_code
        );


    const targetData =
        cloData.map(
            clo =>
                Number(
                    clo.target_percentage || 60
                )
        );


    const attainedData =
        cloData.map(
            clo =>
                clo.attainment_percentage !== null &&
                clo.attainment_percentage !== undefined
                    ? Number(
                        clo.attainment_percentage
                      )
                    : 0
        );


    cloAttainmentChart =
        new Chart(
            canvas,
            {
                type: "bar",

                data: {

                    labels: labels,

                    datasets: [

                        {
                            label:
                                "Target (%)",

                            data:
                                targetData
                        },

                        {
                            label:
                                "Attained (%)",

                            data:
                                attainedData
                        }

                    ]
                },

                options: {

                    responsive: true,

                    maintainAspectRatio:
                        false,

                    scales: {

                        y: {

                            beginAtZero:
                                true,

                            max: 100,

                            title: {

                                display: true,

                                text:
                                    "Percentage (%)"
                            }
                        }
                    },
plugins: {

    legend: {
        display: true,

        labels: {
            boxWidth: 10,
            boxHeight: 10,
            padding: 8,
            font: {
                size: 10
            }
        }
    }
}
                   
                }
            }
        );
}
// =====================================================
// COURSE ATTAINMENT REPORT
// =====================================================

function courseAttainmentHeaders() {
    const token = localStorage.getItem("token");
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };
}

async function openCourseAttainmentSection() {

    // Hide all sections
    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
        section.style.display = "none";
    });

    // Get Course Attainment section
    const section = document.getElementById("courseAttainmentSection");

    if (!section) {
        console.error("Course Attainment Section not found");
        return;
    }

    // Show Course Attainment section
    section.classList.remove("hidden");
    section.style.display = "block";

    // Hide previous report result
    const result = document.getElementById("courseAttainmentResult");

    if (result) {
        result.style.display = "none";
    }

    // Validate selected Program and Academic Session
    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const academicSession = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    if (
        !programId ||
        !Number.isInteger(Number(programId)) ||
        Number(programId) <= 0 ||
        !/^\d{4}-\d{2}$/.test(academicSession)
    ) {
        alert(
            "Please select Program and Academic Session from the dashboard first."
        );
        return;
    }

    console.log("COURSE ATTAINMENT PROGRAM:", programId);
    console.log("COURSE ATTAINMENT SESSION:", academicSession);

    // Reset Course Offering dropdown
    const offeringSelect = document.getElementById(
        "courseAttainmentOffering"
    );

    if (offeringSelect) {
        offeringSelect.innerHTML =
            '<option value="">Select Course Offering</option>';
    }

    // Load dropdown data
    try {
        await loadCourseAttainmentPrograms();
        await loadCourseAttainmentSemesters();
        await loadCourseAttainmentCourses();
    } catch (error) {
        console.error(
            "Error loading Course Attainment data:",
            error
        );
    }
}

async function loadCourseAttainmentPrograms() {
    const select = document.getElementById("courseAttainmentProgram");

    try {
        const response = await fetch(`${API}/program`, {
            headers: courseAttainmentHeaders()
        });

        const data = await response.json();

        select.innerHTML = `<option value="">Select Program</option>`;

        const programs = Array.isArray(data)
            ? data
            : data.programs || data.data || [];

        programs.forEach(program => {
            const option = document.createElement("option");

            option.value = program.program_id;
            option.textContent =
                program.program_name ||
                program.name ||
                program.program_code ||
                `Program ${program.program_id}`;

            select.appendChild(option);
        });

    } catch (error) {
        console.error("PROGRAM ERROR:", error);
    }
}

/* ================= COURSE ATTAINMENT SEMESTERS ================= */

async function loadCourseAttainmentSemesters() {
    const select = document.getElementById("courseAttainmentSemester");

    if (!select) return;

    select.innerHTML = `<option value="">Select Semester</option>`;

    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const session = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    if (!programId || !session) {
        console.error(
            "Course Attainment: Program or Academic Session not selected."
        );
        return;
    }

    try {
        const url =
            `${API}/semester?program_id=${encodeURIComponent(programId)}` +
            `&session=${encodeURIComponent(session)}`;

        const response = await fetch(url, {
            method: "GET",
            headers: courseAttainmentHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load semesters.");
        }

        const semesters = Array.isArray(data)
            ? data
            : data.semesters || data.data || [];

        semesters.forEach(semester => {
            const option = document.createElement("option");

            option.value = semester.semester_id;
            option.textContent = semester.academic_session;

            select.appendChild(option);
        });

        console.log("Course Attainment Program:", programId);
        console.log("Course Attainment Session:", session);
        console.log("Course Attainment Semesters:", semesters);

    } catch (error) {
        console.error("COURSE ATTAINMENT SEMESTER ERROR:", error);
    }
}


/* ================= COURSE ATTAINMENT COURSE SEARCH ================= */

let courseAttainmentCourses = [];

async function loadCourseAttainmentCourses() {
    const searchInput = document.getElementById(
        "courseAttainmentCourseSearch"
    );

    const resultsBox = document.getElementById(
        "courseAttainmentCourseResults"
    );

    const hiddenCourse = document.getElementById(
        "courseAttainmentCourse"
    );

    if (!searchInput || !resultsBox || !hiddenCourse) return;

    searchInput.value = "";
    resultsBox.innerHTML = "";
    hiddenCourse.value = "";

    try {
        const response = await fetch(`${API}/course`, {
            method: "GET",
            headers: courseAttainmentHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load courses.");
        }

        courseAttainmentCourses = Array.isArray(data)
            ? data
            : data.courses || data.data || [];

    } catch (error) {
        console.error("COURSE ATTAINMENT COURSE ERROR:", error);
    }
}


/* ================= SEARCH COURSE ================= */

function searchCourseAttainmentCourses() {
    const searchInput = document.getElementById(
        "courseAttainmentCourseSearch"
    );

    const resultsBox = document.getElementById(
        "courseAttainmentCourseResults"
    );

    const hiddenCourse = document.getElementById(
        "courseAttainmentCourse"
    );

    if (!searchInput || !resultsBox || !hiddenCourse) return;

    const keyword = searchInput.value.trim().toLowerCase();

    hiddenCourse.value = "";
    resultsBox.innerHTML = "";

    if (!keyword) return;

    const filteredCourses = courseAttainmentCourses.filter(course => {
        const code = String(course.course_code || "").toLowerCase();
        const title = String(
            course.title || course.course_name || ""
        ).toLowerCase();

        return code.includes(keyword) || title.includes(keyword);
    });

    if (filteredCourses.length === 0) {
        resultsBox.innerHTML =
            `<div class="clo-student-item">No course found</div>`;
        return;
    }

    filteredCourses.slice(0, 10).forEach(course => {
        const item = document.createElement("div");
        item.className = "clo-student-item";

        const code = course.course_code || "";
        const title = course.title || course.course_name || "";

        item.textContent = `${code} - ${title}`;

        item.addEventListener("click", function () {
            searchInput.value = `${code} - ${title}`;
            hiddenCourse.value = course.course_id;
            loadCourseAttainmentOfferings();
            resultsBox.innerHTML = "";

            console.log("Selected Course Attainment Course:", course);
        });

        resultsBox.appendChild(item);
    });
}


/* ================= COURSE SEARCH EVENT ================= */

/* ================= COURSE ATTAINMENT EVENTS ================= */

document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById(
        "courseAttainmentCourseSearch"
    );

    const semesterSelect = document.getElementById(
        "courseAttainmentSemester"
    );

    if (searchInput) {
        searchInput.addEventListener(
            "input",
            searchCourseAttainmentCourses
        );
    }

    if (semesterSelect) {
        semesterSelect.addEventListener("change", function () {
            loadCourseAttainmentOfferings();
        });
    }
});


async function loadCourseAttainmentOfferings() {
    const courseId = document.getElementById(
        "courseAttainmentCourse"
    ).value;

    const semesterId = document.getElementById(
        "courseAttainmentSemester"
    ).value;

    const select = document.getElementById(
        "courseAttainmentOffering"
    );

    select.innerHTML =
        `<option value="">Select Course Offering</option>`;

    if (!courseId || !semesterId) {
        return;
    }

    try {
        const response = await fetch(`${API}/course-offering`, {
            headers: courseAttainmentHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load course offerings."
            );
        }

        const offerings = Array.isArray(data)
            ? data
            : data.offerings || data.courseOfferings || data.data || [];

        for (const offering of offerings) {
            const offeringId =
                offering.offering_id ?? offering.course_offering_id;

            if (!offeringId) continue;

            try {
                const detailResponse = await fetch(
                    `${API}/course-offering/${offeringId}`,
                    {
                        headers: courseAttainmentHeaders()
                    }
                );

                const detail = await detailResponse.json();

                if (!detailResponse.ok) continue;

                const actualCourseId =
                    detail.course_id ?? offering.course_id;

                const actualSemesterId =
                    detail.semester_id ?? offering.semester_id;

                if (
                    String(actualCourseId) === String(courseId) &&
                    String(actualSemesterId) === String(semesterId)
                ) {
                    const option = document.createElement("option");

                    option.value = detail.offering_id ?? offeringId;

                    option.textContent =
                        `${detail.course_code || offering.course_code || offering.course_name || "Course"}` +
                        ` | Section: ${detail.section || offering.section || "-"}` +
                        ` | ${detail.teacher_name || offering.teacher_name || "Instructor"}`;

                    select.appendChild(option);
                }
            } catch (detailError) {
                console.error(
                    "OFFERING DETAIL ERROR:",
                    detailError
                );
            }
        }

        if (select.options.length === 1) {
            console.log(
                "No offering found for the selected course and semester."
            );
        }
    } catch (error) {
        console.error("OFFERING ERROR:", error);
    }
}

async function generateCourseAttainmentReport() {
    const offeringId =
        document.getElementById("courseAttainmentOffering").value;

    if (!offeringId) {
        alert("Please select a Course Offering / Section.");
        return;
    }

    try {
        const response = await fetch(
            `${API}/admin/course-attainment-report/${offeringId}`,
            {
                headers: courseAttainmentHeaders()
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to generate report.");
            return;
        }

        displayCourseAttainmentReport(data);

    } catch (error) {
        console.error("COURSE ATTAINMENT ERROR:", error);
        alert("Error generating Course Attainment Report.");
    }
}

function displayCourseAttainmentReport(data) {

    document.getElementById("courseAttainmentResult").style.display =
        "block";

    // COURSE INFORMATION
    document.getElementById("courseReportCourseName").textContent =
        data.course_offering.course_name || "-";

    document.getElementById("courseReportCode").textContent =
        data.course_offering.course_code || "-";

    document.getElementById("courseReportTitle").textContent =
        data.course_offering.course_name || "-";

    document.getElementById("courseReportCreditHours").textContent =
        data.course_offering.credit_hours || "-";

    document.getElementById("courseReportSemester").textContent =
        data.semester.semester_name || "-";

    document.getElementById("courseReportSession").textContent =
        data.semester.academic_session || "-";

    document.getElementById("courseReportSection").textContent =
        data.course_offering.section || "-";

    document.getElementById("courseReportInstructor").textContent =
        data.instructor.teacher_name || "-";

    // STUDENT SUMMARY
    document.getElementById("courseTotalStudents").textContent =
        data.student_summary.total_students;

    document.getElementById("courseStudentsWithResults").textContent =
        data.student_summary.students_with_results;

    document.getElementById("courseStudentsWithoutResults").textContent =
        data.student_summary.students_without_results;

    // CLO TABLE
    const tbody =
        document.getElementById("courseCLOTableBody");

    tbody.innerHTML = "";

    data.clo_attainment.forEach(clo => {

        const row = document.createElement("tr");

        const percentage =
            clo.average_attainment === null
                ? "-"
                : `${clo.average_attainment}%`;

        row.innerHTML = `
            <td>${clo.clo_code}</td>
            <td>${clo.clo_description || "-"}</td>
            <td>${clo.students_count}</td>
            <td>${percentage}</td>
            <td>${clo.target_percentage}%</td>
            <td>
                <span class="status-badge ${
                    clo.status === "Achieved"
                        ? "status-achieved"
                        : clo.status === "Not Achieved"
                            ? "status-not-achieved"
                            : "status-na"
                }">
                    ${clo.status}
                </span>
            </td>
        `;

        tbody.appendChild(row);
    });

    // OVERALL COURSE ATTAINMENT
    const overall =
        data.course_attainment;

    document.getElementById("courseOverallPercentage").textContent =
        `${overall.attainment_percentage}%`;

    document.getElementById("courseOverallStatus").textContent =
        overall.status;

    const statusElement =
        document.getElementById("courseOverallStatus");

    statusElement.className =
        "status-badge " +
        (
            overall.status === "Achieved"
                ? "status-achieved"
                : overall.status === "Not Achieved"
                    ? "status-not-achieved"
                    : "status-na"
        );

    document.getElementById("courseAttainmentResult")
        .scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
}

// =====================================================
// COURSE / SEMESTER CHANGE
// =====================================================

document.addEventListener("DOMContentLoaded", function () {

    const course =
        document.getElementById("courseAttainmentCourse");

    const semester =
        document.getElementById("courseAttainmentSemester");

    const program =
        document.getElementById("courseAttainmentProgram");

    if (course) {
        course.addEventListener(
            "change",
            loadCourseAttainmentOfferings
        );
    }

    if (semester) {
        semester.addEventListener(
            "change",
            loadCourseAttainmentOfferings
        );
    }

    if (program) {
        program.addEventListener(
            "change",
            loadCourseAttainmentCourses
        );
    }
});
// =====================================================
// PLO MANAGEMENT
// =====================================================


// =====================================================
// AUTH HEADERS
// =====================================================

function ploHeaders() {

    const token = localStorage.getItem("token");

    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
    };
}
// ================= PLO SECTION =================

/* ================= OPEN PLO MANAGEMENT ================= */

function openPLOSection() {

    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");
    const selectionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );
    const ploSection = document.getElementById("ploSection");

    if (cards) {
        cards.style.display = "none";
    }

    if (reports) {
        reports.style.display = "none";
    }

    if (selectionBox) {
        selectionBox.style.display = "none";
    }

    if (ploSection) {
        ploSection.classList.remove("hidden");
        ploSection.style.display = "block";
    }

    loadPLOPrograms();
    loadPLOs();
}


/* ================= CLOSE PLO MANAGEMENT ================= */

function closePLOSection() {

    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");
    const selectionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );
    const ploSection = document.getElementById("ploSection");

    if (ploSection) {
        ploSection.classList.add("hidden");
        ploSection.style.display = "none";
    }

    if (cards) {
        cards.style.display = "grid";
    }

    if (reports) {
        reports.style.display = "block";
    }

    if (selectionBox) {
        selectionBox.style.display = "block";
    }

    hideEditPLOForm();
}

// =====================================================
// LOAD PROGRAMS FOR PLO DROPDOWN
// =====================================================

async function loadPLOPrograms() {

    try {

        const response = await fetch(
            `${API}/plo-programs`,
            {
                method: "GET",
                headers: ploHeaders()
            }
        );

        const data = await response.json();

        console.log("PLO PROGRAMS:", data);


        if (!response.ok) {

            console.error(
                "PLO PROGRAM ERROR:",
                data
            );

            return;
        }


        // ---------------------------------------------
        // ADD PLO DROPDOWN
        // ---------------------------------------------

        const programSelect =
            document.getElementById("ploProgram");

        if (programSelect) {

            programSelect.innerHTML =
                `<option value="">Select Program</option>`;

            data.forEach(program => {

                const option =
                    document.createElement("option");

                option.value = program.program_id;

                option.textContent =
                    `${program.program_name} (${program.program_id})`;

                programSelect.appendChild(option);

            });
        }


        // ---------------------------------------------
        // EDIT PLO DROPDOWN
        // ---------------------------------------------

        const editProgramSelect =
            document.getElementById("editPLOProgram");

        if (editProgramSelect) {

            editProgramSelect.innerHTML =
                `<option value="">Select Program</option>`;

            data.forEach(program => {

                const option =
                    document.createElement("option");

                option.value = program.program_id;

                option.textContent =
                    `${program.program_name} (${program.program_id})`;

                editProgramSelect.appendChild(option);

            });
        }


    } catch (error) {

        console.error(
            "LOAD PLO PROGRAMS ERROR:",
            error
        );

    }
}


// =====================================================
// LOAD ALL PLOs
// =====================================================

async function loadPLOs() {

    try {

        const response = await fetch(
            `${API}/plo`,
            {
                method: "GET",
                headers: ploHeaders()
            }
        );

        const data = await response.json();

        console.log("PLO DATA:", data);


        if (!response.ok) {

            console.error(
                "LOAD PLO ERROR:",
                data
            );

            return;
        }


        const tbody =
            document.getElementById("ploTableBody");

        if (!tbody) {

            console.error(
                "ploTableBody not found in HTML"
            );

            return;
        }


        tbody.innerHTML = "";


        // ---------------------------------------------
        // NO DATA
        // ---------------------------------------------

        if (!Array.isArray(data) || data.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center;">
                        No PLOs available.
                    </td>
                </tr>
            `;

            return;
        }


        // ---------------------------------------------
        // DISPLAY PLOs
        // ---------------------------------------------

        data.forEach(plo => {

            const row =
                document.createElement("tr");

            row.innerHTML = `

                <td>
                    ${plo.plo_id ?? ""}
                </td>

                <td>
                    ${plo.program_name ?? plo.program_id ?? ""}
                </td>

                <td>
                    ${plo.plo_code ?? ""}
                </td>

                <td>
                    ${plo.plo_description ?? ""}
                </td>

                <td>

                    <button
                        type="button"
                        onclick="editPLO(${plo.plo_id})"
                    >
                        <i class="fa fa-edit"></i>
                        Edit
                    </button>

                    <button
                        type="button"
                        onclick="deletePLO(${plo.plo_id})"
                    >
                        <i class="fa fa-trash"></i>
                        Delete
                    </button>

                </td>

            `;

            tbody.appendChild(row);

        });


    } catch (error) {

        console.error(
            "LOAD PLO ERROR:",
            error
        );

    }
}


// =====================================================
// CREATE PLO
// =====================================================

async function addPLO() {

    const program_id =
        document.getElementById("ploProgram").value;

    const plo_code =
        document.getElementById("ploCode").value.trim();

    const plo_description =
        document
            .getElementById("ploDescription")
            .value
            .trim();


    // ---------------------------------------------
    // VALIDATION
    // ---------------------------------------------

    if (!program_id) {

        alert("Please select a program.");

        return;
    }


    if (!plo_code) {

        alert("Please enter PLO code.");

        return;
    }


    if (!plo_description) {

        alert("Please enter PLO description.");

        return;
    }


    try {

        const response = await fetch(
            `${API}/plo`,
            {
                method: "POST",

                headers: ploHeaders(),

                body: JSON.stringify({
                    program_id: Number(program_id),
                    plo_code: plo_code,
                    plo_description: plo_description
                })
            }
        );


        const data = await response.json();

        console.log(
            "CREATE PLO RESPONSE:",
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to create PLO."
            );

            return;
        }


        alert("PLO created successfully.");


        // ---------------------------------------------
        // CLEAR FORM
        // ---------------------------------------------

        document.getElementById(
            "ploProgram"
        ).value = "";

        document.getElementById(
            "ploCode"
        ).value = "";

        document.getElementById(
            "ploDescription"
        ).value = "";


        // ---------------------------------------------
        // REFRESH TABLE
        // ---------------------------------------------

        loadPLOs();


    } catch (error) {

        console.error(
            "CREATE PLO ERROR:",
            error
        );

        alert(
            "Server error while creating PLO."
        );

    }
}


// =====================================================
// EDIT PLO
// =====================================================

async function editPLO(id) {

    try {

        const response = await fetch(
            `${API}/plo/${id}`,
            {
                method: "GET",
                headers: ploHeaders()
            }
        );


        const data = await response.json();

        console.log(
            "EDIT PLO DATA:",
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to load PLO."
            );

            return;
        }


        // ---------------------------------------------
        // GET FORM ELEMENTS
        // ---------------------------------------------

        const editId =
            document.getElementById("editPLOId");

        const editProgram =
            document.getElementById("editPLOProgram");

        const editCode =
            document.getElementById("editPLOCode");

        const editDescription =
            document.getElementById("editPLODescription");

        const editForm =
            document.getElementById("editPLOForm");


        if (
            !editId ||
            !editProgram ||
            !editCode ||
            !editDescription ||
            !editForm
        ) {

            console.error(
                "Edit PLO HTML elements are missing."
            );

            return;
        }


        // ---------------------------------------------
        // FILL EDIT FORM
        // ---------------------------------------------

        editId.value =
            data.plo_id;

        editProgram.value =
            data.program_id;

        editCode.value =
            data.plo_code;

        editDescription.value =
            data.plo_description;


        // ---------------------------------------------
        // SHOW EDIT FORM
        // ---------------------------------------------

        editForm.classList.remove("hidden");


        // Scroll to form
        editForm.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });


    } catch (error) {

        console.error(
            "EDIT PLO ERROR:",
            error
        );

        alert(
            "Server error while loading PLO."
        );

    }
}


// =====================================================
// UPDATE PLO
// =====================================================

async function updatePLO() {

    const id =
        document.getElementById("editPLOId").value;

    const program_id =
        document.getElementById("editPLOProgram").value;

    const plo_code =
        document
            .getElementById("editPLOCode")
            .value
            .trim();

    const plo_description =
        document
            .getElementById("editPLODescription")
            .value
            .trim();


    // ---------------------------------------------
    // VALIDATION
    // ---------------------------------------------

    if (!id) {

        alert("Invalid PLO ID.");

        return;
    }


    if (!program_id) {

        alert("Please select a program.");

        return;
    }


    if (!plo_code) {

        alert("Please enter PLO code.");

        return;
    }


    if (!plo_description) {

        alert("Please enter PLO description.");

        return;
    }


    try {

        const response = await fetch(
            `${API}/plo/${id}`,
            {
                method: "PUT",

                headers: ploHeaders(),

                body: JSON.stringify({
                    program_id: Number(program_id),
                    plo_code: plo_code,
                    plo_description: plo_description
                })
            }
        );


        const data = await response.json();

        console.log(
            "UPDATE PLO RESPONSE:",
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to update PLO."
            );

            return;
        }


        alert("PLO updated successfully.");


        hideEditPLOForm();

        loadPLOs();


    } catch (error) {

        console.error(
            "UPDATE PLO ERROR:",
            error
        );

        alert(
            "Server error while updating PLO."
        );

    }
}


// =====================================================
// HIDE EDIT PLO FORM
// =====================================================

function hideEditPLOForm() {

    const form =
        document.getElementById("editPLOForm");

    if (form) {

        form.classList.add("hidden");

    }


    const id =
        document.getElementById("editPLOId");

    if (id) {

        id.value = "";

    }
}


// =====================================================
// DELETE PLO
// =====================================================

async function deletePLO(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this PLO?"
        );


    if (!confirmDelete) {

        return;

    }


    try {

        const response = await fetch(
            `${API}/plo/${id}`,
            {
                method: "DELETE",
                headers: ploHeaders()
            }
        );


        const data = await response.json();

        console.log(
            "DELETE PLO RESPONSE:",
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to delete PLO."
            );

            return;
        }


        alert("PLO deleted successfully.");


        loadPLOs();


    } catch (error) {

        console.error(
            "DELETE PLO ERROR:",
            error
        );

        alert(
            "Server error while deleting PLO."
        );

    }
}
// =====================================================
// CLO - PLO MAPPING MANAGEMENT

function mappingHeaders() {

    const token = localStorage.getItem("token");

    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
    };
}
// =====================================================
// OPEN CLO - PLO MAPPING SECTION
// =====================================================

async function openCLOPLOMappingSection() {

    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const session = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    // Validate selected Program and Academic Session
    if (
        !programId ||
        !Number.isInteger(Number(programId)) ||
        Number(programId) <= 0 ||
        !/^\d{4}-\d{2}$/.test(session)
    ) {
        alert(
            "Please select a Program and Academic Session first."
        );
        return;
    }

    // Hide dashboard content
    document.querySelector(".cards").style.display = "none";
    document.querySelector(".reports").style.display = "none";

    // Hide Program & Academic Session selection box
    const programSessionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (programSessionBox) {
        programSessionBox.style.display = "none";
    }
// Show CLO-PLO Mapping section
const mappingSection = document.getElementById("cloPloMappingSection");

if (mappingSection) {
    mappingSection.classList.remove("hidden");
    mappingSection.style.display = "block";
}

    // Reset previous selection
    const offeringSelect = document.getElementById("mappingOffering");

    if (offeringSelect) {
        offeringSelect.innerHTML =
            '<option value="">Select Course Offering</option>';
    }

    clearMappingCLO();
    clearMappingPLO();

    // Load mapping data
    await loadMappingOfferings();
    await loadCLOPLOMappings();
}


// =====================================================
// CLOSE CLO - PLO MAPPING SECTION
// =====================================================

function closeCLOPLOMappingSection() {

    // Hide CLO-PLO Mapping section
    const mappingSection = document.getElementById(
        "cloPloMappingSection"
    );

    if (mappingSection) {
        mappingSection.classList.add("hidden");
        mappingSection.style.display = "none";
    }

    // Restore dashboard cards
    const cards = document.querySelector(".cards");

    if (cards) {
        cards.style.display = "grid";
    }

    // Restore reports
    const reports = document.querySelector(".reports");

    if (reports) {
        reports.style.display = "block";
    }

    // Restore Program & Academic Session selection
    const programSessionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (programSessionBox) {
        programSessionBox.style.display = "block";
    }

    // Hide edit form safely
    if (typeof hideEditCLOPLOMappingForm === "function") {
        hideEditCLOPLOMappingForm();
    }
}

// =====================================================
// LOAD COURSE OFFERINGS
// =====================================================

async function loadMappingOfferings() {

    const select = document.getElementById("mappingOffering");
    if (!select) return;

    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const academicSession = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    select.innerHTML = `<option value="">Loading offerings...</option>`;

    if (!programId || !academicSession) {
        select.innerHTML = `
            <option value="">Select Program and Academic Session first</option>
        `;
        return;
    }

    try {
        const headers = mappingHeaders();

        // Existing API: offerings
        const offeringResponse = await fetch(
            `${API}/course-offering`,
            { method: "GET", headers }
        );

        const offerings = await offeringResponse.json();

        if (!offeringResponse.ok || !Array.isArray(offerings)) {
            throw new Error("Course offerings load nahi ho sakin.");
        }

        // Existing API: Program_Course relationships
        const pcResponse = await fetch(
            `${API}/program-course`,
            { method: "GET", headers }
        );

        const programCourses = await pcResponse.json();

        if (!pcResponse.ok || !Array.isArray(programCourses)) {
            throw new Error("Program courses load nahi ho sake.");
        }

        // Selected program ke courses aur semesters
        const validCourseSemesters = new Set(
            programCourses
                .filter(pc =>
                    String(pc.program_id) === programId
                )
                .map(pc =>
                    `${pc.course_id}-${pc.semester_id}`
                )
        );

        // Session filter + selected program ke course-semester relation
        const filteredOfferings = offerings.filter(offering => {

            const session = String(
                offering.academic_session || ""
            ).trim();

            const sessionMatches =
                session === academicSession ||
                session.startsWith(academicSession + "-");

            const relationKey =
                `${offering.course_id}-${offering.semester_id}`;

            return (
                sessionMatches &&
                validCourseSemesters.has(relationKey)
            );
        });

        select.innerHTML = `
            <option value="">Select Course Offering</option>
        `;

        filteredOfferings.forEach(offering => {

            const option = document.createElement("option");

            option.value = offering.offering_id;

            option.textContent =
                `${offering.course_name || offering.course_title || offering.title || "Course"} - ` +
                `${offering.semester_name || ""} ` +
                `${offering.section ? "- Section " + offering.section : ""}`;

            select.appendChild(option);
        });

        if (filteredOfferings.length === 0) {
            select.innerHTML = `
                <option value="">
                    No offerings found for selected Program and Session
                </option>
            `;
        }

        console.log("Selected Program:", programId);
        console.log("Selected Session:", academicSession);
        console.log("Filtered Offerings:", filteredOfferings);

    } catch (error) {

        console.error("LOAD MAPPING OFFERINGS ERROR:", error);

        select.innerHTML = `
            <option value="">Error loading Course Offerings</option>
        `;
    }
}

/* =============================================
   COURSE OFFERING CHANGE EVENT
============================================= */

document.getElementById("mappingOffering")?.addEventListener("change", async function () {

    const offeringId = this.value;

    // Purane CLO aur PLO clear karo
    clearMappingCLO();
    clearMappingPLO();

    // Offering select na ho to stop
    if (!offeringId) {
        return;
    }

    console.log("SELECTED OFFERING ID:", offeringId);

    // CLO load hote hi function ke andar se PLO bhi load hoga
    await loadMappingCLOs(offeringId);

});


// =====================================================
// LOAD CLOs
// =====================================================

async function loadMappingCLOs(
    offeringId
) {

    try {

        const response = await fetch(
            `${API}/clo-plo-mapping/clo/${offeringId}`,
            {
                method: "GET",
                headers: mappingHeaders()
            }
        );


        const data = await response.json();

        console.log(
            "MAPPING CLOs:",
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Error loading CLOs."
            );

            return;
        }


        const cloSelect =
            document.getElementById(
                "mappingCLO"
            );


        if (!cloSelect) return;


        cloSelect.innerHTML = `
            <option value="">
                Select CLO
            </option>
        `;


        data.forEach(clo => {

            const option =
                document.createElement("option");


            option.value =
                clo.clo_id;


            option.textContent =
                `${clo.clo_code} - ${clo.clo_description}`;


            cloSelect.appendChild(option);

        });


        // =============================================
        // EDIT CLO DROPDOWN
        // =============================================

        const editCLO =
            document.getElementById(
                "editMappingCLO"
            );


        if (editCLO) {

            editCLO.innerHTML = `
                <option value="">
                    Select CLO
                </option>
            `;


            data.forEach(clo => {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    clo.clo_id;


                option.textContent =
                    `${clo.clo_code} - ${clo.clo_description}`;


                editCLO.appendChild(option);

            });

        }


        // =============================================
        // FIND PROGRAM FROM OFFERING
        // =============================================

        await loadMappingPLOsFromOffering(
            offeringId
        );


    } catch (error) {

        console.error(
            "LOAD MAPPING CLO ERROR:",
            error
        );

    }

}

async function loadMappingPLOsFromOffering(offeringId) {

    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const academicSession = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    if (!programId || !academicSession || !offeringId) {
        clearMappingPLO();
        return;
    }

    // PLO selected Program se load honge.
    // Course se program dobara guess nahi karna.
    await loadMappingPLOs(programId);
}

// =====================================================
// LOAD PLOs
// =====================================================

async function loadMappingPLOs(
    programId
) {

    try {

        const response =
            await fetch(
                `${API}/clo-plo-mapping/plo/${programId}`,
                {
                    method: "GET",
                    headers: mappingHeaders()
                }
            );


        const data =
            await response.json();


        console.log(
            "MAPPING PLOs:",
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Error loading PLOs."
            );

            return;
        }


        const ploSelect =
            document.getElementById(
                "mappingPLO"
            );


        if (!ploSelect) return;


        ploSelect.innerHTML = `
            <option value="">
                Select PLO
            </option>
        `;


        data.forEach(plo => {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                plo.plo_id;


            option.textContent =
                `${plo.plo_code} - ${plo.plo_description}`;


            ploSelect.appendChild(option);

        });


        // =============================================
        // EDIT PLO DROPDOWN
        // =============================================

        const editPLO =
            document.getElementById(
                "editMappingPLO"
            );


        if (editPLO) {

            editPLO.innerHTML = `
                <option value="">
                    Select PLO
                </option>
            `;


            data.forEach(plo => {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    plo.plo_id;


                option.textContent =
                    `${plo.plo_code} - ${plo.plo_description}`;


                editPLO.appendChild(option);

            });

        }


    } catch (error) {

        console.error(
            "LOAD MAPPING PLO ERROR:",
            error
        );

    }

}


// =====================================================
// CLEAR CLO
// =====================================================

function clearMappingCLO() {

    const select =
        document.getElementById(
            "mappingCLO"
        );


    if (select) {

        select.innerHTML = `
            <option value="">
                Select CLO
            </option>
        `;

    }

}


// =====================================================
// CLEAR PLO
// =====================================================

function clearMappingPLO() {

    const select =
        document.getElementById(
            "mappingPLO"
        );


    if (select) {

        select.innerHTML = `
            <option value="">
                Select PLO
            </option>
        `;

    }

}

// =====================================================
// CREATE CLO - PLO MAPPING
// =====================================================

async function addCLOPLOMapping() {

    const cloId =
        document.getElementById(
            "mappingCLO"
        ).value;


    const ploId =
        document.getElementById(
            "mappingPLO"
        ).value;


    const weight =
        document.getElementById(
            "mappingWeight"
        ).value;


    if (!cloId) {

        alert(
            "Please select CLO."
        );

        return;

    }


    if (!ploId) {

        alert(
            "Please select PLO."
        );

        return;

    }


    if (!weight || Number(weight) <= 0) {

        alert(
            "Please enter a valid mapping weight."
        );

        return;

    }


    try {

        const response =
            await fetch(
                `${API}/clo-plo-mapping`,
                {
                    method: "POST",
                    headers: mappingHeaders(),

                    body: JSON.stringify({

                        clo_id:
                            Number(cloId),

                        plo_id:
                            Number(ploId),

                        mapping_weight:
                            Number(weight)

                    })

                }
            );


        const data =
            await response.json();


        console.log(
            "CREATE MAPPING RESPONSE:",
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to create mapping."
            );

            return;

        }


        alert(
            "CLO-PLO Mapping created successfully."
        );


        document.getElementById(
            "mappingCLO"
        ).value = "";


        document.getElementById(
            "mappingPLO"
        ).value = "";


        document.getElementById(
            "mappingWeight"
        ).value = "1";


        await loadCLOPLOMappings();


    } catch (error) {

        console.error(
            "CREATE MAPPING ERROR:",
            error
        );


        alert(
            "Server error while creating mapping."
        );

    }

}

/* =====================================================
   LOAD ALL CLO-PLO MAPPINGS
/* =====================================================
   LOAD CLO-PLO MAPPINGS
   Filter table by selected Program + Academic Session
   Does NOT change Create Mapping
===================================================== */

async function loadCLOPLOMappings() {

    try {

        const headers = mappingHeaders();

        const programId = String(
            localStorage.getItem("selectedProgramId") || ""
        ).trim();

        const selectedSession = String(
            localStorage.getItem("selectedAcademicSession") || ""
        ).trim();

        const tbody = document.getElementById(
            "cloPloMappingTableBody"
        );

        if (!tbody) return;

        if (!programId || !selectedSession) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align:center;">
                        Please select Program and Academic Session first.
                    </td>
                </tr>
            `;

            return;
        }

        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center;">
                    Loading selected Program mappings...
                </td>
            </tr>
        `;

        // 1. Get existing mappings
        const mappingResponse = await fetch(
            `${API}/clo-plo-mapping`,
            {
                method: "GET",
                headers
            }
        );

        const mappings = await mappingResponse.json();

        if (!mappingResponse.ok || !Array.isArray(mappings)) {
            throw new Error(
                mappings.message || "Failed to load mappings."
            );
        }

        // 2. Get Program-Course-Semester relationships
        const pcResponse = await fetch(
            `${API}/program-course`,
            {
                method: "GET",
                headers
            }
        );

        const programCourses = await pcResponse.json();

        if (!pcResponse.ok || !Array.isArray(programCourses)) {
            throw new Error("Failed to load Program Courses.");
        }

        const validCourseSemesters = new Set(
            programCourses
                .filter(pc =>
                    String(pc.program_id) === programId
                )
                .map(pc =>
                    `${pc.course_id}-${pc.semester_id}`
                )
        );

        // 3. Get Course Offerings
        const offeringResponse = await fetch(
            `${API}/course-offering`,
            {
                method: "GET",
                headers
            }
        );

        const offerings = await offeringResponse.json();

        if (!offeringResponse.ok || !Array.isArray(offerings)) {
            throw new Error("Failed to load Course Offerings.");
        }

        // 4. Filter offerings by Program + Session
        const selectedOfferings = offerings.filter(offering => {

            const session = String(
                offering.academic_session || ""
            ).trim();

            const sessionMatches =
                session === selectedSession ||
                session.startsWith(selectedSession + "-");

            const relationKey =
                `${offering.course_id}-${offering.semester_id}`;

            return (
                sessionMatches &&
                validCourseSemesters.has(relationKey)
            );
        });

        console.log(
            "TABLE FILTER - SELECTED OFFERINGS:",
            selectedOfferings
        );

        // 5. Get CLO IDs belonging to selected offerings
        const validCloIds = new Set();

        for (const offering of selectedOfferings) {

            const cloResponse = await fetch(
                `${API}/clo-plo-mapping/clo/${offering.offering_id}`,
                {
                    method: "GET",
                    headers
                }
            );

            const clos = await cloResponse.json();

            if (!cloResponse.ok || !Array.isArray(clos)) {
                console.error(
                    "Could not load CLOs for offering:",
                    offering.offering_id,
                    clos
                );
                continue;
            }

            clos.forEach(clo => {
                validCloIds.add(String(clo.clo_id));
            });
        }

        // 6. Keep only mappings for those CLOs
        const filteredMappings = mappings.filter(mapping =>
            validCloIds.has(String(mapping.clo_id))
        );

        console.log(
            "TABLE FILTER - FINAL MAPPINGS:",
            filteredMappings
        );

        // 7. Render table
        tbody.innerHTML = "";

        if (filteredMappings.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align:center;">
                        No mappings found for this Program and Academic Session.
                    </td>
                </tr>
            `;

            return;
        }

        filteredMappings.forEach(mapping => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${mapping.mapping_id ?? ""}</td>
                <td>${mapping.course_title ?? ""}</td>
                <td>${mapping.clo_code ?? ""}</td>
                <td>${mapping.clo_description ?? ""}</td>
                <td>${mapping.plo_code ?? ""}</td>
                <td>${mapping.plo_description ?? ""}</td>
                <td>${mapping.mapping_weight ?? ""}</td>
                <td>
                    
                    <button
                        type="button"
                        onclick="deleteCLOPLOMapping(${mapping.mapping_id})"
                    >
                        <i class="fa fa-trash"></i> Delete
                    </button>
                </td>
            `;

            tbody.appendChild(row);
        });

    } catch (error) {

        console.error(
            "LOAD CLO-PLO MAPPINGS ERROR:",
            error
        );

        const tbody = document.getElementById(
            "cloPloMappingTableBody"
        );

        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align:center;">
                        Error loading mappings. Check Console.
                    </td>
                </tr>
            `;
        }
    }
}

// =====================================================
// EDIT MAPPING
// =====================================================
async function editCLOPLOMapping(id) {

    try {

        // =========================================
        // GET EXISTING MAPPING
        // =========================================

        const response = await fetch(
            `${API}/clo-plo-mapping/${id}`,
            {
                method: "GET",
                headers: mappingHeaders()
            }
        );

        const data = await response.json();

        if (!response.ok) {

            alert(
                data.message ||
                "Failed to load mapping."
            );

            return;
        }


        // =========================================
        // SET MAPPING ID
        // =========================================

        document.getElementById(
            "editCLOPLOMappingId"
        ).value = data.mapping_id;


        // =========================================
        // LOAD CLO DROPDOWN
        // =========================================

        const cloResponse = await fetch(
            `${API}/clo-plo-mapping/clo/${data.course_id}`,
            {
                method: "GET",
                headers: mappingHeaders()
            }
        );

        const cloData = await cloResponse.json();

        const cloSelect =
            document.getElementById("editMappingCLO");

        cloSelect.innerHTML =
            `<option value="">Select CLO</option>`;


        if (cloResponse.ok && Array.isArray(cloData)) {

            cloData.forEach(clo => {

                const option =
                    document.createElement("option");

                option.value = clo.clo_id;

                option.textContent =
                    `${clo.clo_code} - ${clo.clo_description}`;

                cloSelect.appendChild(option);

            });

        }


        // =========================================
        // LOAD PLO DROPDOWN
        // =========================================

        const ploResponse = await fetch(
            `${API}/clo-plo-mapping/plo/${data.program_id}`,
            {
                method: "GET",
                headers: mappingHeaders()
            }
        );

        const ploData = await ploResponse.json();

        const ploSelect =
            document.getElementById("editMappingPLO");

        ploSelect.innerHTML =
            `<option value="">Select PLO</option>`;


        if (ploResponse.ok && Array.isArray(ploData)) {

            ploData.forEach(plo => {

                const option =
                    document.createElement("option");

                option.value = plo.plo_id;

                option.textContent =
                    `${plo.plo_code} - ${plo.plo_description}`;

                ploSelect.appendChild(option);

            });

        }


        // =========================================
        // SELECT CURRENT CLO
        // =========================================

        cloSelect.value = data.clo_id;


        // =========================================
        // SELECT CURRENT PLO
        // =========================================

        ploSelect.value = data.plo_id;


        // =========================================
        // SET WEIGHT
        // =========================================

        document.getElementById(
            "editMappingWeight"
        ).value = data.mapping_weight;


        // =========================================
        // SHOW EDIT FORM
        // =========================================

        document
            .getElementById("editCLOPLOMappingForm")
            .classList.remove("hidden");


        document
            .getElementById("editCLOPLOMappingForm")
            .scrollIntoView({
                behavior: "smooth",
                block: "start"
            });


    } catch (error) {

        console.error(
            "EDIT MAPPING ERROR:",
            error
        );

        alert(
            "Error loading mapping for edit."
        );

    }

}
// =====================================================
// UPDATE MAPPING
// =====================================================

async function updateCLOPLOMapping() {

    const id =
        document.getElementById(
            "editCLOPLOMappingId"
        ).value;


    const cloId =
        document.getElementById(
            "editMappingCLO"
        ).value;


    const ploId =
        document.getElementById(
            "editMappingPLO"
        ).value;


    const weight =
        document.getElementById(
            "editMappingWeight"
        ).value;


    if (!id) {

        alert(
            "Invalid mapping ID."
        );

        return;

    }


    if (!cloId) {

        alert(
            "Please select CLO."
        );

        return;

    }


    if (!ploId) {

        alert(
            "Please select PLO."
        );

        return;

    }


    if (!weight || Number(weight) <= 0) {

        alert(
            "Please enter a valid mapping weight."
        );

        return;

    }


    try {

        const response =
            await fetch(
                `${API}/clo-plo-mapping/${id}`,
                {
                    method: "PUT",
                    headers: mappingHeaders(),

                    body: JSON.stringify({

                        clo_id:
                            Number(cloId),

                        plo_id:
                            Number(ploId),

                        mapping_weight:
                            Number(weight)

                    })

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to update mapping."
            );

            return;

        }


        alert(
            "CLO-PLO Mapping updated successfully."
        );


        hideEditCLOPLOMappingForm();

        await loadCLOPLOMappings();


    } catch (error) {

        console.error(
            "UPDATE MAPPING ERROR:",
            error
        );


        alert(
            "Server error while updating mapping."
        );

    }

}


// =====================================================
// HIDE EDIT FORM
// =====================================================

function hideEditCLOPLOMappingForm() {

    const form =
        document.getElementById(
            "editCLOPLOMappingForm"
        );


    if (form) {

        form.classList.add(
            "hidden"
        );

    }


    const id =
        document.getElementById(
            "editCLOPLOMappingId"
        );


    if (id) {

        id.value = "";

    }

}


// =====================================================
// DELETE MAPPING
// =====================================================

async function deleteCLOPLOMapping(
    id
) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this CLO-PLO mapping?"
        );


    if (!confirmDelete) {

        return;

    }


    try {

        const response =
            await fetch(
                `${API}/clo-plo-mapping/${id}`,
                {
                    method: "DELETE",
                    headers: mappingHeaders()
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to delete mapping."
            );

            return;

        }


        alert(
            "CLO-PLO Mapping deleted successfully."
        );


        await loadCLOPLOMappings();


    } catch (error) {

        console.error(
            "DELETE MAPPING ERROR:",
            error
        );


        alert(
            "Server error while deleting mapping."
        );

    }

}
// =====================================================
// PROGRAM LEVEL PLO FINAL REPORT
// DEPARTMENT ADMIN
// =====================================================

let ploFinalAttainmentChart = null;
function ploFinalReportHeaders() {

    const token = localStorage.getItem("token");

    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
    };
}

/* =====================================================
   OPEN PLO FINAL REPORT SECTION
===================================================== */

function openPLOFinalReportSection() {

    // Read current dashboard selections
    const programSelect = document.getElementById("dashboardProgramSelect");
    const sessionSelect = document.getElementById("dashboardSessionSelect");

    const programId = String(programSelect?.value || "").trim();
    const academicSession = String(sessionSelect?.value || "").trim();

    const savedProgramId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const savedSession = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    // Require valid selections that match the saved values
    if (
        !programId ||
        !academicSession ||
        programId !== savedProgramId ||
        academicSession !== savedSession
    ) {
        alert("Please select Program and Academic Session, then click Continue.");
        return;
    }

    // Hide all other sections
    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
    });

    // Hide dashboard cards and reports
    const cards = document.querySelector(".cards");
    const reports = document.querySelector(".reports");

    if (cards) {
        cards.style.display = "none";
    }

    if (reports) {
        reports.style.display = "none";
    }

    // Find PLO Final Report section
    const section = document.getElementById("ploFinalReportSection");

    if (!section) {
        console.error("PLO Final Report Section not found");
        return;
    }

    // Hide the dashboard selection area
    const dashboardSelection = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (dashboardSelection) {
        dashboardSelection.style.display = "none";
    }

    // Hide the previous report
    const result = document.getElementById("ploFinalReportResult");

    if (result) {
        result.style.display = "none";
    }

    // Show the report section
    section.classList.remove("hidden");
    section.style.display = "block";

    console.log("PLO Final Report Program:", programId);
    console.log("PLO Final Report Academic Session:", academicSession);

    // Generate report using the validated selection
    generatePLOFinalReport();
}

/* =====================================================
   CLOSE PLO FINAL REPORT SECTION
===================================================== */

function closePLOFinalReportSection() {

    // Hide complete PLO Final Report section,
    // including heading and report
    const section = document.getElementById(
        "ploFinalReportSection"
    );

    if (section) {
        section.classList.add("hidden");
        section.style.display = "none";
    }

    // Hide report result
    const result = document.getElementById(
        "ploFinalReportResult"
    );

    if (result) {
        result.style.display = "none";
    }

    // Restore Program & Academic Session selection
    const dashboardSelection = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (dashboardSelection) {
        dashboardSelection.style.display = "block";
    }

    // Restore dashboard cards
    const cards = document.querySelector(".cards");

    if (cards) {
        cards.style.display = "grid";
    }

    // Restore dashboard reports
    const reports = document.querySelector(".reports");

    if (reports) {
        reports.style.display = "block";
    }

    // Destroy chart safely
    if (typeof ploFinalAttainmentChart !== "undefined" &&
        ploFinalAttainmentChart) {

        ploFinalAttainmentChart.destroy();
        ploFinalAttainmentChart = null;
    }
}

// =====================================================
// LOAD PROGRAMS
// =====================================================

async function loadPLOFinalReportPrograms() {

    const select =
        document.getElementById(
            "ploFinalProgram"
        );

    if (!select) {
        return;
    }


    select.innerHTML = `
        <option value="">Select Program</option>
    `;


    try {

        /*
         * /plo-programs already works for PLO Management.
         * It returns programs of the logged-in admin's department.
         */

        const response =
            await fetch(
                `${API}/plo-programs`,
                {
                    method: "GET",
                    headers:
                        ploFinalReportHeaders()
                }
            );


        const data =
            await response.json();


        console.log(
            "PLO FINAL REPORT PROGRAMS:",
            data
        );


        if (!response.ok) {

            console.error(
                "PLO FINAL REPORT PROGRAM ERROR:",
                data
            );

            return;
        }


        const programs =
            Array.isArray(data)
                ? data
                : data.programs ||
                  data.data ||
                  [];


        programs.forEach(program => {

            const option =
                document.createElement("option");


            option.value =
                program.program_id;


            option.textContent =
                `${program.program_name} (${program.program_id})`;


            select.appendChild(option);

        });


    } catch (error) {

        console.error(
            "LOAD PLO FINAL REPORT PROGRAMS ERROR:",
            error
        );
    }
}

/* =====================================================
   GENERATE PLO FINAL REPORT
===================================================== */

async function generatePLOFinalReport() {

    // Read selected Program and Academic Session
    const programId = String(
        localStorage.getItem("selectedProgramId") || ""
    ).trim();

    const academicSession = String(
        localStorage.getItem("selectedAcademicSession") || ""
    ).trim();

    // Validate dashboard selections
    if (!programId || !academicSession) {
        alert(
            "Please select a Program and Academic Session on the main dashboard first."
        );
        return;
    }

    const result = document.getElementById(
        "ploFinalReportResult"
    );

    const tbody = document.getElementById(
        "ploFinalReportTableBody"
    );

    // Hide old report before generating a new one
    if (result) {
        result.style.display = "none";
    }

    if (tbody) {
        tbody.innerHTML = "";
    }

    try {

        console.log(
            "PLO FINAL REPORT PROGRAM:",
            programId
        );

        console.log(
            "PLO FINAL REPORT SESSION:",
            academicSession
        );

        const url =
            `${API}/admin/plo-final-report/${encodeURIComponent(programId)}` +
            `?session=${encodeURIComponent(academicSession)}`;

        const response = await fetch(url, {
            method: "GET",
            headers: ploFinalReportHeaders()
        });

        const data = await response.json();

        console.log("PLO REPORT API CHECK:", {
            requestedSession: academicSession,
            returnedSession: data.academic_session,
            totalStudents: data.total_students,
            totalPLOs: data.total_plos,
            status: response.status
        });

        console.log("PLO FINAL REPORT DATA:", data);

        // Handle API errors and semester restrictions
        if (!response.ok) {

            // Ensure no old report remains visible
            if (result) {
                result.style.display = "none";
            }

            if (tbody) {
                tbody.innerHTML = "";
            }

            alert(
                data.message ||
                "Unable to generate PLO Final Report."
            );

            return;
        }

        // Display report only after successful API response
        displayPLOFinalReport(data);

    } catch (error) {

        console.error(
            "GENERATE PLO FINAL REPORT ERROR:",
            error
        );

        // Hide report if request fails
        if (result) {
            result.style.display = "none";
        }

        if (tbody) {
            tbody.innerHTML = "";
        }

        alert(
            error.message ||
            "Error generating PLO Final Report."
        );
    }
}

// =====================================================
// DISPLAY PLO FINAL REPORT
// =====================================================

function displayPLOFinalReport(data) {

    const result =
        document.getElementById(
            "ploFinalReportResult"
        );


    if (!result) {
        return;
    }


    // =================================================
    // PROGRAM INFORMATION
    // =================================================

    const departmentInput =
        document.getElementById(
            "ploReportDepartment"
        );

    const programInput =
        document.getElementById(
            "ploReportProgram"
        );

    const studentsInput =
        document.getElementById(
            "ploReportStudents"
        );

    const totalPLOsInput =
        document.getElementById(
            "ploReportTotalPLOs"
        );


    if (departmentInput) {

        departmentInput.value =
            data.program?.dept_name ||
            "-";
    }


    if (programInput) {

        programInput.value =
            data.program?.program_name ||
            "-";
    }


    if (studentsInput) {

        studentsInput.value =
            data.total_students ??
            0;
    }


    if (totalPLOsInput) {

        totalPLOsInput.value =
            data.total_plos ??
            0;
    }


    // =================================================
    // PLO TABLE
    // =================================================

    const tbody =
        document.getElementById(
            "ploFinalReportTableBody"
        );


    if (tbody) {

        tbody.innerHTML = "";


        const ploData =
            data.plo_attainment || [];


        if (
            !Array.isArray(ploData) ||
            ploData.length === 0
        ) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="9"
                        style="text-align:center;">
                        No PLO attainment data available.
                    </td>
                </tr>
            `;

        } else {


            ploData.forEach(plo => {

                const row =
                    document.createElement("tr");


                // -----------------------------------------
                // Percentage
                // -----------------------------------------

                const average =
                    plo.average_attainment !== null &&
                    plo.average_attainment !== undefined
                        ? `${Number(
                            plo.average_attainment
                          ).toFixed(2)}%`
                        : "-";


                const target =
                    plo.target_percentage !== null &&
                    plo.target_percentage !== undefined
                        ? `${Number(
                            plo.target_percentage
                          ).toFixed(2)}%`
                        : "-";


                const achievementRate =
                    plo.achievement_rate !== null &&
                    plo.achievement_rate !== undefined
                        ? `${Number(
                            plo.achievement_rate
                          ).toFixed(2)}%`
                        : "-";


                // -----------------------------------------
                // Status Class
                // -----------------------------------------

                let statusClass =
                    "plo-not-available";


                if (
                    plo.status === "Achieved"
                ) {

                    statusClass =
                        "plo-achieved";

                } else if (
                    plo.status === "Not Achieved"
                ) {

                    statusClass =
                        "plo-not-achieved";
                }


                // -----------------------------------------
                // Row
                // -----------------------------------------

                row.innerHTML = `

                    <td>
                        ${plo.plo_code || "-"}
                    </td>

                    <td>
                        ${plo.plo_description || "-"}
                    </td>

                    <td>
                        ${plo.students_assessed ?? 0}
                    </td>

                    <td>
                        ${average}
                    </td>

                    <td>
                        ${target}
                    </td>

                    <td>
                        ${plo.achieved_students ?? 0}
                    </td>

                    <td>
                        ${plo.not_achieved_students ?? 0}
                    </td>

                    <td>
                        ${achievementRate}
                    </td>

                    <td>
                        <span class="${statusClass}">
                            ${plo.status || "Not Available"}
                        </span>
                    </td>

                `;


                tbody.appendChild(row);

            });
        }
    }


    // =================================================
    // OVERALL PLO ATTAINMENT
    // =================================================

    const overall =
        data.overall || {};


    const overallPercentage =
        Number(
            overall.attainment_percentage || 0
        );


    const percentageElement =
        document.getElementById(
            "overallPLOPercentage"
        );


    if (percentageElement) {

        percentageElement.textContent =
            `${overallPercentage.toFixed(2)}%`;
    }


    const statusElement =
        document.getElementById(
            "overallPLOStatus"
        );


    if (statusElement) {

        statusElement.textContent =
            overall.status ||
            "Not Available";


        // Remove previous classes
        statusElement.className = "";


        // Add correct class

        if (
            overall.status === "Achieved"
        ) {

            statusElement.classList.add(
                "overall-plo-achieved"
            );

        } else if (
            overall.status === "Not Achieved"
        ) {

            statusElement.classList.add(
                "overall-plo-not-achieved"
            );

        } else {

            statusElement.classList.add(
                "overall-plo-not-available"
            );
        }
    }


    // =================================================
    // SHOW RESULT
    // =================================================

    result.style.display =
        "block";


    // =================================================
    // CREATE CHART
    // =================================================

    loadPLOFinalChartJSAndCreateChart(
        data.plo_attainment || []
    );


    // =================================================
    // SET CURRENT DATE
    // =================================================

    const dateInput =
        document.getElementById(
            "ploReportDate"
        );


    if (dateInput) {

        dateInput.value =
            new Date()
                .toISOString()
                .split("T")[0];
    }


    // =================================================
    // SCROLL TO REPORT
    // =================================================

    result.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// =====================================================
// LOAD CHART.JS
// =====================================================

function loadPLOFinalChartJSAndCreateChart(
    ploData
) {

    // Chart.js already loaded
    if (
        typeof Chart !==
        "undefined"
    ) {

        createPLOFinalAttainmentChart(
            ploData
        );

        return;
    }


    // Load Chart.js
    const script =
        document.createElement("script");


    script.src =
        "https://cdn.jsdelivr.net/npm/chart.js";


    script.onload =
        function () {

            createPLOFinalAttainmentChart(
                ploData
            );
        };


    script.onerror =
        function () {

            console.error(
                "Chart.js could not be loaded."
            );
        };


    document.head.appendChild(
        script
    );
}


// =====================================================
// CREATE PLO ATTAINMENT CHART
// =====================================================

function createPLOFinalAttainmentChart(
    ploData
) {

    const canvas =
        document.getElementById(
            "ploAttainmentChart"
        );


    if (!canvas) {

        console.error(
            "PLO Attainment Chart canvas not found."
        );

        return;
    }


    // Destroy previous chart
    if (ploFinalAttainmentChart) {

        ploFinalAttainmentChart.destroy();

        ploFinalAttainmentChart =
            null;
    }


    // =================================================
    // CHART DATA
    // =================================================

    const labels =
        ploData.map(
            plo =>
                plo.plo_code
        );


    const targetData =
        ploData.map(
            plo =>
                Number(
                    plo.target_percentage || 50
                )
        );


    const attainedData =
        ploData.map(
            plo =>
                plo.average_attainment !== null &&
                plo.average_attainment !== undefined
                    ? Number(
                        plo.average_attainment
                      )
                    : 0
        );


    // =================================================
    // CREATE CHART
    // =================================================

    ploFinalAttainmentChart =
        new Chart(
            canvas,
            {

                type: "bar",


                data: {

                    labels: labels,


                    datasets: [

                        {
                            label:
                                "Target (%)",

                            data:
                                targetData
                        },


                        {
                            label:
                                "Average Attainment (%)",

                            data:
                                attainedData
                        }

                    ]
                },


                options: {

                    responsive: true,

                    maintainAspectRatio:
                        false,


                    scales: {

                        y: {

                            beginAtZero:
                                true,

                            max:
                                100,


                            title: {

                                display:
                                    true,

                                text:
                                    "Percentage (%)"
                            }
                        }
                    },


                    plugins: {

                        legend: {

                            display:
                                true,


                            labels: {

                                boxWidth:
                                    10,

                                boxHeight:
                                    10,

                                padding:
                                    8,

                                font: {

                                    size:
                                        10
                                }
                            }
                        }
                    }
                }
            }
        );
}

function initSemesterSearchDropdown(selectId) {
    const select = document.getElementById(selectId);
    if (!select || select.dataset.searchReady === "true") return;

    select.dataset.searchReady = "true";

    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.width = "100%";

    const search = document.createElement("input");
    search.type = "text";
    search.placeholder = "Search or select semester...";
    search.style.width = "100%";
    search.style.boxSizing = "border-box";
    search.style.marginBottom = "5px";

    const originalParent = select.parentNode;
    originalParent.insertBefore(wrapper, select);
    wrapper.appendChild(search);
    wrapper.appendChild(select);

    select.style.width = "100%";

    search.addEventListener("input", function () {
        const query = search.value.toLowerCase().trim();

        Array.from(select.options).forEach(option => {
            if (!option.value) {
                option.hidden = false;
                return;
            }

            option.hidden = !option.textContent.toLowerCase().includes(query);
        });

        select.size = 1;
    });

    select.addEventListener("change", function () {
        search.value = "";
        Array.from(select.options).forEach(option => {
            option.hidden = false;
        });
        select.size = 1;
    });
}

/* ================= LOAD DASHBOARD PROGRAMS ================= */

async function loadDashboardPrograms() {

    const token = localStorage.getItem("token");

    const programSelect =
        document.getElementById("dashboardProgramSelect");

    const sessionSelect =
        document.getElementById("dashboardSessionSelect");

    try {

        const response = await fetch(
            `${API}/program-course/programs`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load department programs");
        }

        const programs = await response.json();

        programSelect.innerHTML =
            `<option value="">Select Program</option>`;

        programs.forEach(program => {

            programSelect.innerHTML += `
                <option value="${program.program_id}">
                    ${program.program_name}
                </option>
            `;

        });

        // Reset session dropdown
        sessionSelect.innerHTML =
            `<option value="">Select Academic Session</option>`;

        sessionSelect.disabled = true;

    } catch (error) {

        console.error("Dashboard Program Error:", error);

        programSelect.innerHTML =
            `<option value="">Unable to load programs</option>`;

    }
}

/* ================= LOAD SESSIONS FOR SELECTED PROGRAM ================= */

async function loadDashboardSessions() {

    const token = localStorage.getItem("token");

    const programId = document.getElementById(
        "dashboardProgramSelect"
    ).value;
// Clear old dashboard selection when program changes
localStorage.removeItem("selectedProgramId");
localStorage.removeItem("selectedAcademicSession");

document.getElementById("dashboardSessionSelect").value = "";
    const sessionSelect = document.getElementById(
        "dashboardSessionSelect"
    );

    sessionSelect.innerHTML =
        `<option value="">Loading Academic Sessions...</option>`;

    sessionSelect.disabled = true;

    if (!programId) {
        sessionSelect.innerHTML =
            `<option value="">Select Academic Session</option>`;
        return;
    }

    try {

        // Load sessions directly from Academic_Session table
        const response = await fetch(
            `${API}/academic-session?program_id=${encodeURIComponent(programId)}`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Unable to load academic sessions."
            );
        }

        sessionSelect.innerHTML =
            `<option value="">Select Academic Session</option>`;

        result.forEach(session => {

            const option = document.createElement("option");

            // Keep the actual Academic_Session ID
            option.value = session.session_name;

            option.textContent = session.session_name;

            sessionSelect.appendChild(option);

        });

        if (result.length === 0) {

            sessionSelect.innerHTML =
                `<option value="">No Academic Sessions Found</option>`;

            sessionSelect.disabled = true;

        } else {

            sessionSelect.disabled = false;

        }

    } catch (error) {

        console.error("Dashboard Session Error:", error);

        sessionSelect.innerHTML =
            `<option value="">Unable to load academic sessions</option>`;

        sessionSelect.disabled = true;

        alert(error.message);

    }
}

/* ================= INITIALIZE DASHBOARD PROGRAMS ================= */

document.addEventListener("DOMContentLoaded", function () {
    loadDashboardPrograms();
});
/* ================= OPEN SELECTED PROGRAM DASHBOARD ================= */

function openSelectedProgramDashboard() {

    const programSelect =
        document.getElementById("dashboardProgramSelect");

    const sessionSelect =
        document.getElementById("dashboardSessionSelect");

    const programId = programSelect.value;
    const session = sessionSelect.value;

    if (!programId) {
        alert("Please select an Academic Program.");
        return;
    }

    if (!session) {
        alert("Please select an Academic Session.");
        return;
    }

    // Selected program and session save karein
    localStorage.setItem("selectedProgramId", programId);
    localStorage.setItem("selectedAcademicSession", session);

    alert("Program and Academic Session selected successfully.");
}

/* =====================================================
   ACADEMIC SESSION MANAGEMENT - COMBINED CRUD
   Create | Read | Update | Delete | Validation
   ===================================================== */

const SESSION_API_BASE =
    (typeof API !== "undefined" ? API : "http://localhost:3000")
        .replace(/\/$/, "");

const SESSION_API = `${SESSION_API_BASE}/academic-session`;
const SESSION_PROGRAM_API = `${SESSION_API_BASE}/program-course/programs`;

let academicSessionPrograms = [];
let academicSessionRecords = [];


/* ================= COMMON HELPERS ================= */

function sessionToken() {
    return localStorage.getItem("token");
}

function sessionHeaders(json = false) {
    const headers = {
        Authorization: "Bearer " + (sessionToken() || "")
    };

    if (json) {
        headers["Content-Type"] = "application/json";
    }

    return headers;
}

async function sessionReadResponse(response) {
    const contentType = response.headers.get("content-type") || "";
    const rawText = await response.text();

    if (!contentType.includes("application/json")) {
        console.error("Academic Session API error:", {
            url: response.url,
            status: response.status,
            response: rawText.slice(0, 500)
        });

        throw new Error(
            `API se JSON nahi aaya. Status: ${response.status}. ` +
            `URL: ${response.url}. Backend route aur URL check karo.`
        );
    }

    let data;

    try {
        data = JSON.parse(rawText);
    } catch {
        throw new Error("Server ka JSON response valid nahi hai.");
    }

    if (!response.ok) {
        throw new Error(
            data.message || `Request failed: ${response.status}`
        );
    }

    return data;
}

function sessionEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function sessionShowMessage(message, isError = false) {
    const element = document.getElementById("sessionMessage");

    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "#c62828" : "#237447";
}

function sessionGetArray(data, possibleKeys = []) {
    if (Array.isArray(data)) return data;

    for (const key of possibleKeys) {
        if (Array.isArray(data?.[key])) {
            return data[key];
        }
    }

    return [];
}
/* ================= LOAD PROGRAMS ================= */

async function loadSessionPrograms() {
    const createSelect =
        document.getElementById("sessionProgramSelect");

    const filterSelect =
        document.getElementById("sessionFilterProgram");

    if (!createSelect || !filterSelect) {
        console.error("Academic Session ke program dropdowns nahi mile.");
        return;
    }

    createSelect.innerHTML =
        '<option value="">Loading programs...</option>';

    filterSelect.innerHTML =
        '<option value="">Select Program</option>';

    try {
        const response = await fetch(SESSION_PROGRAM_API, {
            method: "GET",
            headers: sessionHeaders()
        });

        const data = await sessionReadResponse(response);

        academicSessionPrograms = sessionGetArray(
            data,
            ["programs", "data", "results"]
        );

        if (academicSessionPrograms.length === 0) {
            createSelect.innerHTML =
                '<option value="">No programs found</option>';

            sessionShowMessage(
                "Program list empty hai. Program API ka response check karo.",
                true
            );

            return;
        }

        const options = academicSessionPrograms.map(program => {
            const id = program.program_id ?? program.id;
            const name =
                program.program_name ??
                program.name ??
                `Program ${id}`;

            return `<option value="${sessionEscape(id)}">` +
                `${sessionEscape(name)}</option>`;
        }).join("");

        createSelect.innerHTML =
            '<option value="">Select Program</option>' + options;

        filterSelect.innerHTML =
            '<option value="">Select Program</option>' + options;

    } catch (error) {
        console.error("Program loading error:", error);

        createSelect.innerHTML =
            '<option value="">Could not load programs</option>';

        filterSelect.innerHTML =
            '<option value="">Could not load programs</option>';

        sessionShowMessage(error.message, true);
    }
}


/* ================= LOAD ACADEMIC SESSIONS ================= */

async function loadAcademicSessions(programId) {
    const table = document.getElementById("academicSessionTable");

    if (!table) return;

    if (!programId) {
        table.innerHTML = `
            <tr>
                <td colspan="4">Select a program to view sessions.</td>
            </tr>
        `;
        academicSessionRecords = [];
        return;
    }

    table.innerHTML = `
        <tr>
            <td colspan="4">Loading academic sessions...</td>
        </tr>
    `;

    try {
        const response = await fetch(
            `${SESSION_API}?program_id=${encodeURIComponent(programId)}`,
            {
                method: "GET",
                headers: sessionHeaders()
            }
        );

        const data = await sessionReadResponse(response);

        academicSessionRecords = sessionGetArray(
            data,
            ["sessions", "academicSessions", "data", "results"]
        );

        if (academicSessionRecords.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="4">Is program ke liye koi session nahi hai.</td>
                </tr>
            `;
            return;
        }

        table.innerHTML = academicSessionRecords.map(session => {
            const id = session.session_id ?? session.id;
            const name =
                session.session_name ??
                session.academic_session ??
                "";

            const programName =
                session.program_name ??
                academicSessionPrograms.find(
                    p => String(p.program_id ?? p.id) ===
                         String(session.program_id)
                )?.program_name ??
                "Selected Program";

            return `
                <tr>
                    <td>${sessionEscape(id)}</td>
                    <td>${sessionEscape(name)}</td>
                    <td>${sessionEscape(programName)}</td>
                    <td>
                        <button type="button"
                            onclick="editAcademicSession(${Number(id)})">
                            <i class="fas fa-edit"></i> Edit
                        </button>

                        <button type="button"
                            onclick="deleteAcademicSession(${Number(id)})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `;
        }).join("");

    } catch (error) {
        console.error("Academic Session loading error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="4">${sessionEscape(error.message)}</td>
            </tr>
        `;

        sessionShowMessage(error.message, true);
    }
}


/* ================= CREATE / UPDATE ================= */

async function saveAcademicSession(event) {
    event.preventDefault();

    const id = document.getElementById("sessionId").value.trim();
    const programId =
        document.getElementById("sessionProgramSelect").value;

    const sessionName =
        document.getElementById("sessionName").value.trim();

    if (!programId) {
        sessionShowMessage("Program select karo.", true);
        return;
    }

    

    const duplicate = academicSessionRecords.some(session => {
        const existingId = session.session_id ?? session.id;

        const existingName =
            session.session_name ??
            session.academic_session ??
            "";

        return String(session.program_id) === String(programId) &&
            existingName.toLowerCase() === sessionName.toLowerCase() &&
            String(existingId) !== String(id);
    });

    if (duplicate) {
        sessionShowMessage(
            "Ye academic session is program mein pehle se mojood hai.",
            true
        );
        return;
    }

    const saveButton = document.getElementById("sessionSaveBtn");

    if (saveButton) {
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";
    }

    try {
        const url = id
            ? `${SESSION_API}/${encodeURIComponent(id)}`
            : SESSION_API;

        const response = await fetch(url, {
            method: id ? "PUT" : "POST",
            headers: sessionHeaders(true),
            body: JSON.stringify({
                program_id: Number(programId),
                session_name: sessionName
            })
        });

        const data = await sessionReadResponse(response);

        sessionShowMessage(
            data.message ||
            (id
                ? "Academic session update ho gaya."
                : "Academic session create ho gaya.")
        );

        resetAcademicSessionForm();

        document.getElementById("sessionFilterProgram").value =
            programId;

        await loadAcademicSessions(programId);

    } catch (error) {
        console.error("Save Academic Session error:", error);
        sessionShowMessage(error.message, true);
    } finally {
        if (saveButton) {
            saveButton.disabled = false;
            saveButton.innerHTML =
                '<i class="fas fa-save"></i> Create Session';
        }
    }
}


/* ================= EDIT ================= */

function editAcademicSession(id) {
    const session = academicSessionRecords.find(item =>
        String(item.session_id ?? item.id) === String(id)
    );

    if (!session) {
        sessionShowMessage("Session record nahi mila. List reload karo.", true);
        return;
    }

    document.getElementById("sessionId").value =
        session.session_id ?? session.id;

    document.getElementById("sessionProgramSelect").value =
        session.program_id;

    document.getElementById("sessionName").value =
        session.session_name ?? session.academic_session ?? "";

    document.getElementById("sessionFormHeading").textContent =
        "Update Academic Session";

    const saveButton = document.getElementById("sessionSaveBtn");

    if (saveButton) {
        saveButton.innerHTML =
            '<i class="fas fa-save"></i> Update Session';
    }

    document.getElementById("sessionCancelBtn").style.display =
        "inline-block";

    sessionShowMessage("Session edit mode mein hai.");

    document.getElementById("academicSessionSection")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
}


/* ================= DELETE ================= */

async function deleteAcademicSession(id) {
    const session = academicSessionRecords.find(item =>
        String(item.session_id ?? item.id) === String(id)
    );

    if (!session) {
        sessionShowMessage("Session record nahi mila.", true);
        return;
    }

    const name =
        session.session_name ??
        session.academic_session ??
        "";

    if (!confirm(`Academic Session "${name}" delete karna hai?`)) {
        return;
    }

    try {
        const response = await fetch(
            `${SESSION_API}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
                headers: sessionHeaders()
            }
        );

        const data = await sessionReadResponse(response);

        sessionShowMessage(
            data.message || "Academic session delete ho gaya."
        );

        const programId =
            document.getElementById("sessionFilterProgram").value;

        if (String(document.getElementById("sessionId").value) ===
            String(id)) {
            resetAcademicSessionForm();
        }

        await loadAcademicSessions(programId);

    } catch (error) {
        console.error("Delete Academic Session error:", error);
        sessionShowMessage(error.message, true);
    }
}


/* ================= RESET FORM ================= */

function resetAcademicSessionForm() {
    const form = document.getElementById("academicSessionForm");

    if (form) form.reset();

    document.getElementById("sessionId").value = "";

    document.getElementById("sessionFormHeading").textContent =
        "Create Academic Session";

    document.getElementById("sessionCancelBtn").style.display =
        "none";

    const saveButton = document.getElementById("sessionSaveBtn");

    if (saveButton) {
        saveButton.innerHTML =
            '<i class="fas fa-save"></i> Create Session';
    }
}


/* ================= INITIALIZE ================= */

function initAcademicSessionManagement() {
    const form = document.getElementById("academicSessionForm");
    const filter = document.getElementById("sessionFilterProgram");
    const cancelButton = document.getElementById("sessionCancelBtn");

    // Agar HTML mein section mojood nahi, initialize na karo.
    if (!form || !filter) return;

    // Duplicate listeners se bachao.
    if (form.dataset.sessionInitialized === "true") return;
    form.dataset.sessionInitialized = "true";

    form.addEventListener("submit", saveAcademicSession);

    filter.addEventListener("change", () => {
        loadAcademicSessions(filter.value);
    });

    cancelButton?.addEventListener("click", () => {
        resetAcademicSessionForm();
        sessionShowMessage("Edit cancel kar di gayi.");
    });

    loadSessionPrograms();
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initAcademicSessionManagement
    );
} else {
    initAcademicSessionManagement();
}

/* =====================================================
   PROGRAM + ACADEMIC SESSION ACCESS RESTRICTION
   Add at the END of admin-dashboard.js
===================================================== */

(function () {
    let accessUnlocked = false;

    const programSelect =
        document.getElementById("dashboardProgramSelect");

    const sessionSelect =
        document.getElementById("dashboardSessionSelect");

    const continueButton =
        document.getElementById("openProgramDashboardBtn");

    function selectionsAreValid() {
        const programId = programSelect?.value?.trim() || "";
        const session = sessionSelect?.value?.trim() || "";

        return (
            programId !== "" &&
            Number.isInteger(Number(programId)) &&
            Number(programId) > 0 &&
            /^\d{4}-\d{2}$/.test(session)
        );
    }

    // Selection change means Continue must be clicked again.
    programSelect?.addEventListener("change", function () {
        accessUnlocked = false;
    });

    sessionSelect?.addEventListener("change", function () {
        accessUnlocked = false;
    });

    // Validate Continue before its existing onclick function runs.
    continueButton?.addEventListener("click", function (event) {
        if (!selectionsAreValid()) {
            accessUnlocked = false;
            event.preventDefault();
            event.stopImmediatePropagation();

            alert("Please select Program and Academic Session first.");
            return;
        }

        accessUnlocked = true;
    }, true);

    // Restrict sidebar sections and report buttons.
    document.addEventListener("click", function (event) {
        const target = event.target;

        if (!(target instanceof Element)) return;

        const sidebarLink = target.closest(".sidebar a");
        const reportButton = target.closest(".reports button");
// Session Management ko selection restriction se exempt rakho.
if (
    sidebarLink &&
    sidebarLink.textContent.trim().toLowerCase().includes("session management")
) {
    return;
}
        // Keep Dashboard navigation accessible.
        if (
            sidebarLink &&
            sidebarLink.textContent.trim().toLowerCase() === "dashboard"
        ) {
            return;
        }

        // Logout and other unrelated buttons are not restricted.
        if (!sidebarLink && !reportButton) return;

        if (!accessUnlocked) {
            event.preventDefault();
            event.stopImmediatePropagation();

            alert(
                "Please select Program and Academic Session, then click Continue."
            );
        }
    }, true);
})();

/* ================= CLOSE COURSE ATTAINMENT ================= */

function closeCourseAttainmentSection() {

    // Hide Course Attainment section
    const attainmentSection = document.getElementById(
        "courseAttainmentSection"
    );

    if (attainmentSection) {
        attainmentSection.classList.add("hidden");
        attainmentSection.style.display = "none";
    }

    // Restore dashboard cards
    const cards = document.querySelector(".cards");

    if (cards) {
        cards.style.display = "grid";
    }

    // Restore reports
    const reports = document.querySelector(".reports");

    if (reports) {
        reports.style.display = "block";
    }

    // Show Program & Academic Session selection
    const programSessionBox = document.getElementById(
        "dashboardProgramSessionSection"
    );

    if (programSessionBox) {
        programSessionBox.style.display = "block";
    }

    // Hide Course Attainment result
    const result = document.getElementById(
        "courseAttainmentResult"
    );

    if (result) {
        result.style.display = "none";
    }
}
