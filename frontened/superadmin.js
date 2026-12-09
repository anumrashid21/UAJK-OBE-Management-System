const API = "http://localhost:3000";

/* ================= INIT ================= */

window.addEventListener("load", function () {

    loadCalendar();

    loadChart();

    loadDashboardCounts();

    document.getElementById("adminSection").classList.add("hidden");

    document.getElementById("singleAdminBox").classList.add("hidden");

    document.getElementById("adminModal").classList.add("hidden");

    document.getElementById("userModal").classList.add("hidden");

});


/* =========================================================
   ================= INPUT VALIDATION =================
   ========================================================= */

/*
   University-level input restrictions:

   Person Name:
   - Letters and spaces only
   - Automatically capitalized

   Department:
   - Letters
   - Spaces
   - &
   - -

   Program:
   - Letters
   - Numbers
   - Spaces
   - &
   - -

   Roll Number:
   - Letters
   - Numbers
   - -

   Registration Number:
   - Letters
   - Numbers
   - -
*/

document.addEventListener("input", function (e) {

    const id = e.target.id;


    /* =====================================================
       PERSON NAME FIELDS
       ===================================================== */

    const nameFields = [
        "userName",
        "adminNameInput",
        "teacherNameInput",
        "studentNameInput",
        "editName",
        "editTName",
        "editSName"
    ];

    if (nameFields.includes(id)) {

        let value = e.target.value;

        /* Remove numbers and special characters */
        value = value.replace(/[^A-Za-z ]/g, "");

        /* Convert everything to lowercase first */
        value = value.toLowerCase();

        /* Capitalize first letter of every word */
        value = value.replace(/\b[a-z]/g, function(letter) {
            return letter.toUpperCase();
        });

        e.target.value = value;
    }


    /* =====================================================
       DEPARTMENT NAME
       ===================================================== */

    const departmentFields = [
        "deptNameInput",
        "editDeptName"
    ];

    if (departmentFields.includes(id)) {

        let value = e.target.value;

        /*
           Allowed:
           A-Z
           a-z
           space
           &
           -
        */

        value = value.replace(/[^A-Za-z &-]/g, "");

        e.target.value = value;
    }


    /* =====================================================
       PROGRAM NAME
       ===================================================== */

    const programFields = [
        "programNameInput",
        "editProgramName"
    ];

    if (programFields.includes(id)) {

        let value = e.target.value;

        /*
           Allowed:
           A-Z
           a-z
           0-9
           space
           &
           -
        */

        value = value.replace(/[^A-Za-z0-9 &-]/g, "");

        e.target.value = value;
    }


    /* =====================================================
       ROLL NUMBER
       ===================================================== */

    const rollFields = [
        "studentRollInput",
        "editSRoll"
    ];

    if (rollFields.includes(id)) {

        let value = e.target.value;

        /*
           Allowed:
           Letters
           Numbers
           Hyphen
        */

        value = value.replace(/[^A-Za-z0-9-]/g, "");

        e.target.value = value;
    }


    /* =====================================================
       REGISTRATION NUMBER
       ===================================================== */

    const registrationFields = [
        "studentRegInput",
        "editSReg"
    ];

    if (registrationFields.includes(id)) {

        let value = e.target.value;

        /*
           Allowed:
           Letters
           Numbers
           Hyphen
        */

        value = value.replace(/[^A-Za-z0-9-]/g, "");

        e.target.value = value;
    }

});


/* ================= LOGOUT ================= */

function logout(){

    localStorage.clear();

    window.location.href = "login.html";
}

/* ================= CALENDAR ================= */

function loadCalendar(){

    const days = document.getElementById("days");

    const monthName = document.getElementById("monthName");

    let d = new Date();

    let month = d.getMonth();

    let year = d.getFullYear();

    let today = d.getDate();

    let months = [
        "Jan","Feb","Mar","Apr","May","Jun",
        "Jul","Aug","Sep","Oct","Nov","Dec"
    ];

    monthName.innerText = months[month] + " " + year;

    let firstDay = new Date(year, month, 1).getDay();

    let totalDays = new Date(year, month + 1, 0).getDate();

    days.innerHTML = "";

    for(let i = 0; i < firstDay; i++){

        days.innerHTML += "<span></span>";
    }

    for(let i = 1; i <= totalDays; i++){

        days.innerHTML += i === today

        ? `<span class="today">${i}</span>`

        : `<span>${i}</span>`;
    }
}


/* ================= CHART ================= */

function loadChart(){

    const ctx = document.getElementById("chart");

    new Chart(ctx,{

        type:"bar",

        data:{

            labels:["Excellent","Average","Unique","Fail"],

            datasets:[{

                label:"Students",

                data:[60,120,40,20],

                backgroundColor:[

                    "#22c55e",
                    "#3b82f6",
                    "#a855f7",
                    "#ef4444"
                ],

                barThickness:14
            }]
        },

        options:{

            plugins:{

                legend:{

                    display:false
                }
            },

            responsive:true
        }
    });
}


/* =========================================================
   ================= VALIDATION FUNCTIONS =================
   ========================================================= */


/* ================= NAME VALIDATION ================= */

function isValidName(name){

    const cleanName = name.trim();

    /*
       Person name:

       - Letters only
       - Spaces allowed
       - 2 to 50 characters
    */

    const nameRegex =
        /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/;

    return (

        cleanName.length >= 2 &&

        cleanName.length <= 50 &&

        nameRegex.test(cleanName)
    );
}


/* ================= GMAIL VALIDATION ================= */

function isValidGmail(email){

    const cleanEmail = email.trim();

    /*
       Only Gmail addresses are accepted.

       Example:
       example@gmail.com
    */

    const gmailRegex =
        /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

    return gmailRegex.test(cleanEmail);
}


/* ================= PASSWORD VALIDATION ================= */

function isValidPassword(password){

    /*
       Password requirements:

       Minimum 8 characters
       At least 1 uppercase letter
       At least 1 lowercase letter
       At least 1 number
    */

    const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    return passwordRegex.test(password);
}


/* ================= DEPARTMENT NAME ================= */

function isValidDepartmentName(name){

    const cleanName = name.trim();

    /*
       Department name can contain:

       Letters
       Spaces
       &
       -

       Examples:

       Computer Science
       Artificial Intelligence
       Computer Science & Engineering
    */

    const departmentRegex =
        /^[A-Za-z]+(?:[ &-][A-Za-z]+)*$/;

    return (

        cleanName.length >= 2 &&

        cleanName.length <= 100 &&

        departmentRegex.test(cleanName)
    );
}


/* ================= PROGRAM NAME ================= */

function isValidProgramName(name){

    const cleanName = name.trim();

    /*
       Program name can contain:

       Letters
       Numbers
       Spaces
       &
       -

       Examples:

       BSCS
       BS Computer Science
       BS Artificial Intelligence
       MS Computer Science
    */

    const programRegex =
        /^[A-Za-z0-9]+(?:[\s&-]+[A-Za-z0-9]+)*$/;

    return (

        cleanName.length >= 2 &&

        cleanName.length <= 100 &&

        programRegex.test(cleanName)
    );
}


/* ================= ROLL NUMBER ================= */

function isValidRollNo(value){

    const cleanValue = value.trim();

    /*
       Roll number:

       Letters
       Numbers
       Hyphen (-)

       Length:
       2 to 30 characters
    */

    const rollRegex =
        /^[A-Za-z0-9-]{2,30}$/;

    return rollRegex.test(cleanValue);
}


/* ================= REGISTRATION NUMBER ================= */

function isValidRegistrationNo(value){

    const cleanValue = value.trim();

    /*
       Registration number:

       Letters
       Numbers
       Hyphen (-)

       Length:
       2 to 30 characters
    */

    const registrationRegex =
        /^[A-Za-z0-9-]{2,30}$/;

    return registrationRegex.test(cleanValue);
}


/* =========================================================
   ================= USER =================
   ========================================================= */

function openUserModal(){

    document
        .getElementById("userModal")
        .classList.remove("hidden");
}


function closeUserModal(){

    document
        .getElementById("userModal")
        .classList.add("hidden");
}


async function saveUser(){

    const token = localStorage.getItem("token");

    let name =
        document.getElementById("userName").value.trim();

    let email =
        document.getElementById("userEmail").value.trim();

    let password =
        document.getElementById("userPassword").value;

    let role =
        document.getElementById("userRole").value;


    /* NAME VALIDATION */

    if(!isValidName(name)){

        alert(
            "Please enter a valid name.\n\n" +
            "Name must contain letters and spaces only " +
            "and must be 2 to 50 characters long."
        );

        return;
    }


    /* EMAIL VALIDATION */

    if(!isValidGmail(email)){

        alert(
            "Please enter a valid Gmail address.\n\n" +
            "Example: example@gmail.com"
        );

        return;
    }


    /* PASSWORD VALIDATION */

    if(!isValidPassword(password)){

        alert(
            "Password must be at least 8 characters long " +
            "and contain at least one uppercase letter, " +
            "one lowercase letter and one number."
        );

        return;
    }


    /* ROLE VALIDATION */

    if(!role){

        alert("Please select a role.");

        return;
    }


    let res = await fetch(`${API}/user`,{

        method:"POST",

        headers:{

            "Content-Type":"application/json",

            "Authorization":"Bearer " + token
        },

        body:JSON.stringify({

            name,

            email,

            password,

            role
        })
    });


    let text = await res.text();

    alert(text);

    closeUserModal();
}

function showSection(id) {

    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
    });

    const selectedSection = document.getElementById(id);

    if (!selectedSection) {
        console.error(`Section not found: ${id}`);
        alert(`The section "${id}" was not found in the HTML.`);
        return;
    }

    selectedSection.classList.remove("hidden");

    if (id === "studentSection") {
        loadStudents();
    }

    if (id === "teacherSection") {
        loadTeachers();
    }

    if (id === "adminSection") {
        loadAdmins();
    }
if (id === "superAdminSection") {
    loadSuperAdmins();
}
    if (id === "departmentSection") {
        loadDepartments();
    }

    if (id === "programSection") {
        loadProgramsTable();
    }
}


/* =========================================================
   ================= ADMIN =================
   ========================================================= */

function openAdminModal(){

    document
        .getElementById("adminModal")
        .classList.remove("hidden");

    loadDepartmentsForAdmin();
}


function closeAdminModal(){

    document
        .getElementById("adminModal")
        .classList.add("hidden");
}


function closeAdminSection(){

    document
        .getElementById("adminSection")
        .classList.add("hidden");
}


async function loadDepartmentsForAdmin(){

    const token = localStorage.getItem("token");

    let res = await fetch(`${API}/department`,{

        headers:{

            "Authorization":"Bearer " + token
        }
    });

    let data = await res.json();

    let dept =
        document.getElementById("adminDept");

    dept.innerHTML =
        '<option value="">Select Department</option>';

    data.forEach(d=>{

        dept.innerHTML +=
            `<option value="${d.dept_id}">${d.dept_name}</option>`;
    });
}


async function saveAdmin(){

    const token = localStorage.getItem("token");

    let name =
        document.getElementById("adminNameInput").value.trim();

    let email =
        document.getElementById("adminEmailInput").value.trim();

    let dept_id =
        document.getElementById("adminDept").value;


    /* NAME VALIDATION */

    if(!isValidName(name)){

        alert(
            "Please enter a valid admin name.\n\n" +
            "Name must contain letters and spaces only " +
            "and must be 2 to 50 characters long."
        );

        return;
    }


    /* EMAIL VALIDATION */

    if(!isValidGmail(email)){

        alert(
            "Please enter a valid Gmail address.\n\n" +
            "Example: example@gmail.com"
        );

        return;
    }


    /* DEPARTMENT VALIDATION */

    if(!dept_id){

        alert("Please select a department.");

        return;
    }


    let res = await fetch(`${API}/admin`,{

        method:"POST",

        headers:{

            "Content-Type":"application/json",

            "Authorization":"Bearer " + token
        },

        body:JSON.stringify({

            name,

            email,

            dept_id
        })
    });


    let text = await res.text();

    alert(text);

    closeAdminModal();

    loadAdmins();
}


async function loadAdmins(){

    const token = localStorage.getItem("token");

    let res = await fetch(`${API}/admin`,{

        headers:{

            "Authorization":"Bearer " + token
        }
    });

    let data = await res.json();

    let tbody =
        document.querySelector("#adminTable tbody");

    tbody.innerHTML = "";

    data.forEach(a=>{

        tbody.innerHTML += `

        <tr>

        <td>${a.admin_id}</td>

        <td>${a.name}</td>

        <td>${a.email}</td>

        <td>${a.dept_name}</td>

        <td>

        <button onclick="editAdmin(${a.admin_id})">

            Update

        </button>

        <button onclick="deleteAdmin(${a.admin_id})">

            Delete

        </button>

        </td>

        </tr>`;
    });
}


/* ================= ADMIN EDIT ================= */

async function editAdmin(id){

    const token = localStorage.getItem("token");

    let res = await fetch(`${API}/admin/${id}`,{

        headers:{

            "Authorization":"Bearer " + token
        }
    });

    let data = await res.json();

    let admin =
        Array.isArray(data) ? data[0] : data;


    if(!admin){

        alert("Admin not found");

        return;
    }


    document
        .getElementById("singleAdminBox")
        .classList.remove("hidden");


    document.getElementById("singleAdminBox").innerHTML = `

    <h3>Edit Admin</h3>

    <input
        id="editName"
        value="${admin.name}"
    >

    <br><br>

    <input
        id="editEmail"
        value="${admin.email}"
    >

    <br><br>

    <input
        id="editDeptId"
        value="${admin.dept_id}"
    >

    <br><br>

    <button onclick="updateAdmin(${admin.admin_id})">

        Save

    </button>

    <button onclick="closeSingleAdmin()">

        Close

    </button>

    `;
}


async function updateAdmin(id){

    const token = localStorage.getItem("token");

    let name =
        document.getElementById("editName").value.trim();

    let email =
        document.getElementById("editEmail").value.trim();

    let dept_id =
        document.getElementById("editDeptId").value.trim();


    /* NAME VALIDATION */

    if(!isValidName(name)){

        alert(
            "Please enter a valid admin name.\n\n" +
            "Name must contain letters and spaces only " +
            "and must be 2 to 50 characters long."
        );

        return;
    }


    /* EMAIL VALIDATION */

    if(!isValidGmail(email)){

        alert(
            "Please enter a valid Gmail address.\n\n" +
            "Example: example@gmail.com"
        );

        return;
    }


    /* DEPARTMENT ID VALIDATION */

    if(!dept_id || !/^\d+$/.test(dept_id)){

        alert("Please enter a valid department.");

        return;
    }


    let res = await fetch(`${API}/admin/${id}`,{

        method:"PUT",

        headers:{

            "Content-Type":"application/json",

            "Authorization":"Bearer " + token
        },

        body: JSON.stringify({

            name,

            email,

            dept_id
        })
    });


    let text = await res.text();

    alert(text);

    closeSingleAdmin();

    loadAdmins();
}


function deleteAdmin(id){

    const token = localStorage.getItem("token");

    fetch(`${API}/admin/${id}`,{

        method:"DELETE",

        headers:{

            "Authorization":"Bearer " + token
        }
    })

    .then(r=>r.text())

    .then(t=>{

        alert(t);

        loadAdmins();
    });
}


function closeSingleAdmin(){

    document
        .getElementById("singleAdminBox")
        .classList.add("hidden");

    document
        .getElementById("singleAdminBox")
        .innerHTML = "";
}


/* =========================================================
   ================= TEACHER =================
   ========================================================= */

function openTeacherModal(){

    document
        .getElementById("teacherModal")
        .classList.remove("hidden");

    loadDepartmentsTeacher();
}


function closeTeacherModal(){

    document
        .getElementById("teacherModal")
        .classList.add("hidden");
}


function closeTeacherSection(){

    document
        .getElementById("teacherSection")
        .classList.add("hidden");
}


async function loadDepartmentsTeacher(){

    const token = localStorage.getItem("token");

    let res = await fetch(`${API}/department`,{

        headers:{

            "Authorization":"Bearer " + token
        }
    });

    let data = await res.json();

    let dept =
        document.getElementById("teacherDept");

    dept.innerHTML =
        '<option value="">Select Department</option>';

    data.forEach(d=>{

        dept.innerHTML +=
            `<option value="${d.dept_id}">${d.dept_name}</option>`;
    });
}


async function saveTeacher(){

    const token = localStorage.getItem("token");

    let name =
        document.getElementById("teacherNameInput").value.trim();

    let email =
        document.getElementById("teacherEmailInput").value.trim();

    let dept_id =
        document.getElementById("teacherDept").value;


    /* NAME VALIDATION */

    if(!isValidName(name)){

        alert(
            "Please enter a valid teacher name.\n\n" +
            "Name must contain letters and spaces only " +
            "and must be 2 to 50 characters long."
        );

        return;
    }


    /* EMAIL VALIDATION */

    if(!isValidGmail(email)){

        alert(
            "Please enter a valid Gmail address.\n\n" +
            "Example: example@gmail.com"
        );

        return;
    }


    /* DEPARTMENT VALIDATION */

    if(!dept_id){

        alert("Please select a department.");

        return;
    }


    let res = await fetch(`${API}/teacher`,{

        method:"POST",

        headers:{

            "Content-Type":"application/json",

            "Authorization":"Bearer " + token
        },

        body:JSON.stringify({

            name,

            email,

            dept_id
        })
    });


    let text = await res.text();

    alert(text);

    closeTeacherModal();

    loadTeachers();
}


async function loadTeachers(){

    const token = localStorage.getItem("token");

    let res = await fetch(`${API}/teacher`,{

        headers:{

            "Authorization":"Bearer " + token
        }
    });

    let data = await res.json();

    console.log("TEACHER DATA:", data);

    let tbody =
        document.querySelector("#teacherTable tbody");

    tbody.innerHTML = "";

    data.forEach(t=>{

        tbody.innerHTML += `

        <tr>

            <td>${t.teacher_id}</td>

            <td>${t.name}</td>

            <td>${t.email}</td>

            <td>${t.dept_name}</td>

            <td>

                <button onclick="editTeacher(${t.teacher_id})">

                    Update

                </button>

                <button onclick="deleteTeacher(${t.teacher_id})">

                    Delete

                </button>

            </td>

        </tr>

        `;
    });
}


/* ================= TEACHER EDIT ================= */

async function editTeacher(id){

    const token = localStorage.getItem("token");

    let res = await fetch(`${API}/teacher/${id}`,{

        headers:{

            "Authorization":"Bearer " + token
        }
    });

    let data = await res.json();

    let t =
        Array.isArray(data) ? data[0] : data;


    if(!t){

        alert("Teacher not found");

        return;
    }


    document
        .getElementById("singleTeacherBox")
        .classList.remove("hidden");


    document.getElementById("singleTeacherBox").innerHTML = `

    <h3>Edit Teacher</h3>

    <input
        id="editTName"
        value="${t.name}"
    >

    <br><br>

    <input
        id="editTEmail"
        value="${t.email}"
    >

    <br><br>

    <input
        id="editTDept"
        value="${t.dept_id}"
    >

    <br><br>

    <button onclick="updateTeacher(${t.teacher_id})">

        Save

    </button>

    <button onclick="closeTeacherEdit()">

        Close

    </button>

    `;
}


async function updateTeacher(id){

    const token = localStorage.getItem("token");

    let name =
        document.getElementById("editTName").value.trim();

    let email =
        document.getElementById("editTEmail").value.trim();

    let dept_id =
        document.getElementById("editTDept").value.trim();


    /* NAME VALIDATION */

    if(!isValidName(name)){

        alert(
            "Please enter a valid teacher name.\n\n" +
            "Name must contain letters and spaces only " +
            "and must be 2 to 50 characters long."
        );

        return;
    }


    /* EMAIL VALIDATION */

    if(!isValidGmail(email)){

        alert(
            "Please enter a valid Gmail address.\n\n" +
            "Example: example@gmail.com"
        );

        return;
    }


    /* DEPARTMENT VALIDATION */

    if(!dept_id || !/^\d+$/.test(dept_id)){

        alert("Please enter a valid department.");

        return;
    }


    let res = await fetch(`${API}/teacher/${id}`,{

        method:"PUT",

        headers:{

            "Content-Type":"application/json",

            "Authorization":"Bearer " + token
        },

        body: JSON.stringify({

            name,

            email,

            dept_id
        })
    });


    let text = await res.text();

    alert(text);

    closeTeacherEdit();

    loadTeachers();
}


function deleteTeacher(id){

    const token = localStorage.getItem("token");

    fetch(`${API}/teacher/${id}`,{

        method:"DELETE",

        headers:{

            "Authorization":"Bearer " + token
        }
    })

    .then(r=>r.text())

    .then(t=>{

        alert(t);

        loadTeachers();
    });
}


function closeTeacherEdit(){

    document
        .getElementById("singleTeacherBox")
        .classList.add("hidden");

    document
        .getElementById("singleTeacherBox")
        .innerHTML = "";
}


/* =========================================================
   ================= STUDENT =================
   
/* =====================================================
   STUDENT MANAGEMENT - SUPER ADMIN DASHBOARD
   ===================================================== */


/* ================= OPEN STUDENT MODAL ================= */

async function openStudentModal() {

    const modal = document.getElementById("studentModal");

    const nameInput = document.getElementById("studentNameInput");
    const emailInput = document.getElementById("studentEmailInput");
    const rollInput = document.getElementById("studentRollInput");
    const regInput = document.getElementById("studentRegInput");

    const programSelect = document.getElementById("studentProgram");
    const sessionSelect = document.getElementById("studentSession");

    if (!modal || !programSelect || !sessionSelect) {
        console.error("Student modal or dropdown elements were not found.");
        alert("Student form could not be opened. Please check the HTML element IDs.");
        return;
    }

    modal.classList.remove("hidden");

    nameInput.value = "";
    emailInput.value = "";
    rollInput.value = "";
    regInput.value = "";

    sessionSelect.innerHTML =
        '<option value="">Select Program First</option>';

    sessionSelect.disabled = true;

    await loadPrograms();

    // Load sessions if a program is already selected.
    if (programSelect.value) {
        await loadAcademicSessions(
            programSelect.value,
            "studentSession"
        );
    }
}


/* ================= CLOSE STUDENT MODAL ================= */

function closeStudentModal() {

    const modal = document.getElementById("studentModal");

    if (modal) {
        modal.classList.add("hidden");
    }
}


/* ================= LOAD PROGRAMS ================= */

async function loadPrograms() {

    const token = localStorage.getItem("token");

    const programSelect = document.getElementById("studentProgram");

    if (!programSelect) {
        console.error("studentProgram dropdown was not found.");
        return;
    }

    try {

        const res = await fetch(`${API}/program`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(
                data.message || data.error || "Failed to load programs."
            );
        }

        if (!Array.isArray(data)) {
            throw new Error("Invalid program data received.");
        }

        const previousValue = programSelect.value;

        programSelect.innerHTML =
            '<option value="">Select Program</option>';

        data.forEach(program => {

            const option = document.createElement("option");

            option.value = program.program_id;
            option.textContent = program.program_name;

            programSelect.appendChild(option);
        });

        // Preserve selection only if it still exists.
        if (
            previousValue &&
            [...programSelect.options].some(
                option => option.value === previousValue
            )
        ) {
            programSelect.value = previousValue;
        }

    } catch (error) {

        console.error("Load programs error:", error);

        alert(
            "Unable to load programs. Please check the Program API."
        );
    }
}


/* ================= PROGRAM CHANGE EVENT ================= */
/* ================= PROGRAM CHANGE EVENT ================= */

document.addEventListener("change", async function (e) {

    if (e.target.id !== "studentProgram") {
        return;
    }

    const programId = e.target.value;
    const sessionSelect = document.getElementById("studentSession");

    if (!sessionSelect) {
        console.error("studentSession dropdown not found");
        return;
    }

    await loadAcademicSessions(programId, "studentSession");

});

/* ================= LOAD ACADEMIC SESSIONS ================= */

async function loadAcademicSessions(programId, selectId) {

    const sessionSelect = document.getElementById(selectId);

    if (!sessionSelect) {
        console.error("Session dropdown not found:", selectId);
        return;
    }

    const requestedProgramId = String(programId || "");

    // Save the current request to prevent old responses overwriting new ones.
    sessionSelect.dataset.requestedProgramId = requestedProgramId;

    sessionSelect.innerHTML =
        '<option value="">Select Academic Session</option>';

    sessionSelect.disabled = true;

    if (!requestedProgramId) {
        sessionSelect.innerHTML =
            '<option value="">Select Program First</option>';
        return;
    }

    try {

        const token = localStorage.getItem("token");

        const res = await fetch(
            `${API}/api/academic-session?program_id=${encodeURIComponent(requestedProgramId)}`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await res.json();

        console.log("Session dropdown:", selectId);
        console.log("Selected program ID:", requestedProgramId);
        console.log("Sessions API response:", data);

        if (!res.ok) {
            throw new Error(
                data.message ||
                data.error ||
                "Failed to load academic sessions."
            );
        }

        if (!Array.isArray(data)) {
            throw new Error("Invalid academic session data received.");
        }

        // Ignore a response if the user has since selected another program.
        if (
            sessionSelect.dataset.requestedProgramId !==
            requestedProgramId
        ) {
            return;
        }

        sessionSelect.innerHTML =
            '<option value="">Select Academic Session</option>';

        data.forEach(session => {

            const option = document.createElement("option");

            option.value = session.session_id;
            option.textContent = session.session_name;

            sessionSelect.appendChild(option);
        });

        if (data.length === 0) {
            sessionSelect.innerHTML =
                '<option value="">No Sessions Available</option>';
            sessionSelect.disabled = true;
            return;
        }

        sessionSelect.disabled = false;

    } catch (error) {

        if (
            sessionSelect.dataset.requestedProgramId !==
            requestedProgramId
        ) {
            return;
        }

        console.error("Load academic sessions error:", error);

        sessionSelect.innerHTML =
            '<option value="">Unable to Load Sessions</option>';

        sessionSelect.disabled = true;
    }
}

/* ================= ADD STUDENT ================= */

async function saveStudent() {

    const token = localStorage.getItem("token");

    const name =
        document.getElementById("studentNameInput").value.trim();

    const email =
        document.getElementById("studentEmailInput").value.trim();

    const roll_no =
        document.getElementById("studentRollInput").value.trim();

    const registration_no =
        document.getElementById("studentRegInput").value.trim();

    const program_id =
        document.getElementById("studentProgram").value;

    const session_id =
        document.getElementById("studentSession").value;


    // Validate student details.
    if (!isValidName(name)) {
        alert("Please enter a valid student name.");
        return;
    }

    if (!isValidGmail(email)) {
        alert("Please enter a valid Gmail address.");
        return;
    }

    if (!isValidRollNo(roll_no)) {
        alert("Please enter a valid Roll No.");
        return;
    }

    if (!isValidRegistrationNo(registration_no)) {
        alert("Please enter a valid Registration No.");
        return;
    }

    if (!program_id || !/^\d+$/.test(program_id)) {
        alert("Please select a program.");
        return;
    }

    if (!session_id || !/^\d+$/.test(session_id)) {
        alert("Please select an academic session.");
        return;
    }


    const body = {
        name,
        email,
        roll_no,
        registration_no,
        program_id: Number(program_id),
        session_id: Number(session_id)
    };


    try {

        const res = await fetch(`${API}/api/student`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(body)
        });

        const data = await res.json();

        if (!res.ok) {
            alert(
                data.message ||
                data.error ||
                "Failed to create student."
            );
            return;
        }

        alert(data.message || "Student created successfully.");

        closeStudentModal();

        await loadStudents();

    } catch (error) {

        console.error("Create student error:", error);

        alert(
            "Unable to create student. Please check the server connection."
        );
    }
}


/* ================= LOAD STUDENTS ================= */

async function loadStudents() {

    const token = localStorage.getItem("token");

    try {

        const res = await fetch(`${API}/api/student`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await res.json();

        if (!res.ok) {
            alert(
                data.message ||
                data.error ||
                "Failed to load students."
            );
            return;
        }

        if (!Array.isArray(data)) {
            alert("Invalid student data received from the server.");
            return;
        }

        const tbody =
            document.querySelector("#studentTable tbody");

        if (!tbody) {
            console.error("Student table body was not found.");
            return;
        }

        tbody.innerHTML = "";

        data.forEach(student => {

            const row = document.createElement("tr");

            const values = [
                student.student_id,
                student.name,
                student.email,
                student.roll_no,
                student.registration_no,
                student.program_name || student.program_id || "",
                student.session_name || student.session_id || "Not Assigned"
            ];

            values.forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            const actions = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Update";
            editButton.onclick = () => editStudent(student.student_id);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteStudent(student.student_id);

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);

            row.appendChild(actions);
            tbody.appendChild(row);
        });

    } catch (error) {

        console.error("Load students error:", error);

        alert("Unable to load students.");
    }
}


/* ================= EDIT STUDENT ================= */

async function editStudent(id) {

    const token = localStorage.getItem("token");

    try {

        const res = await fetch(`${API}/api/student/${id}`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await res.json();

        if (!res.ok) {
            alert(
                data.message ||
                data.error ||
                "Failed to load student details."
            );
            return;
        }

        const student = Array.isArray(data) ? data[0] : data;

        if (!student) {
            alert("Student record not found.");
            return;
        }

        const box = document.getElementById("singleStudentBox");

        if (!box) {
            console.error("singleStudentBox was not found.");
            return;
        }

        box.style.display = "block";
        box.classList.remove("hidden");

        box.innerHTML = `
            <h3>Edit Student</h3>

            <input type="text" id="editSName" placeholder="Student Name">
            <br><br>

            <input type="email" id="editSEmail" placeholder="Student Email">
            <br><br>

            <input type="text" id="editSRoll" placeholder="Roll No">
            <br><br>

            <input type="text" id="editSReg" placeholder="Registration No">
            <br><br>

            <select id="editSProgram">
                <option value="">Select Program</option>
            </select>
            <br><br>

            <select id="editSSession">
                <option value="">Select Academic Session</option>
            </select>
            <br><br>

            <button id="updateStudentButton">Save Changes</button>
            <button id="closeStudentEditButton">Close</button>
        `;

        document.getElementById("editSName").value =
            student.name || "";

        document.getElementById("editSEmail").value =
            student.email || "";

        document.getElementById("editSRoll").value =
            student.roll_no || "";

        document.getElementById("editSReg").value =
            student.registration_no || "";

        const editProgram = document.getElementById("editSProgram");
        const editSession = document.getElementById("editSSession");

        // Populate program options.
        const programRes = await fetch(`${API}/program`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const programs = await programRes.json();

        if (!programRes.ok || !Array.isArray(programs)) {
            throw new Error("Unable to load programs for editing.");
        }

        programs.forEach(program => {

            const option = document.createElement("option");
            option.value = program.program_id;
            option.textContent = program.program_name;

            editProgram.appendChild(option);
        });

        editProgram.value = String(student.program_id || "");

        await loadAcademicSessions(
            editProgram.value,
            "editSSession"
        );

        editSession.value = String(student.session_id || "");

        editProgram.addEventListener("change", async function () {

            await loadAcademicSessions(
                this.value,
                "editSSession"
            );
        });

        document.getElementById("updateStudentButton").onclick =
            () => updateStudent(student.student_id);

        document.getElementById("closeStudentEditButton").onclick =
            closeStudentEdit;

    } catch (error) {

        console.error("Edit student error:", error);

        alert("Unable to load student details.");
    }
}


/* ================= UPDATE STUDENT ================= */

async function updateStudent(id) {

    const token = localStorage.getItem("token");

    const name = document.getElementById("editSName").value.trim();
    const email = document.getElementById("editSEmail").value.trim();
    const roll_no = document.getElementById("editSRoll").value.trim();
    const registration_no = document.getElementById("editSReg").value.trim();
    const program_id = document.getElementById("editSProgram").value;
    const session_id = document.getElementById("editSSession").value;

    if (!isValidName(name)) {
        alert("Please enter a valid student name.");
        return;
    }

    if (!isValidGmail(email)) {
        alert("Please enter a valid Gmail address.");
        return;
    }

    if (!isValidRollNo(roll_no)) {
        alert("Please enter a valid Roll No.");
        return;
    }

    if (!isValidRegistrationNo(registration_no)) {
        alert("Please enter a valid Registration No.");
        return;
    }

    if (!program_id || !/^\d+$/.test(program_id)) {
        alert("Please select a program.");
        return;
    }

    if (!session_id || !/^\d+$/.test(session_id)) {
        alert("Please select an academic session.");
        return;
    }

    const body = {
        name,
        email,
        roll_no,
        registration_no,
        program_id: Number(program_id),
        session_id: Number(session_id)
    };

    try {

        const res = await fetch(`${API}/api/student/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(body)
        });

        const data = await res.json();

        if (!res.ok) {
            alert(
                data.message ||
                data.error ||
                "Failed to update student."
            );
            return;
        }

        alert(data.message || "Student updated successfully.");

        closeStudentEdit();

        await loadStudents();

    } catch (error) {

        console.error("Update student error:", error);

        alert("Unable to update student.");
    }
}


/* ================= DELETE STUDENT ================= */

async function deleteStudent(id) {

    const token = localStorage.getItem("token");

    if (!id) {
        alert("Invalid student ID.");
        return;
    }

    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {

        const res = await fetch(`${API}/api/student/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await res.json();

        if (!res.ok) {
            alert(
                data.message ||
                data.error ||
                "Failed to delete student."
            );
            return;
        }

        alert(data.message || "Student deleted successfully.");

        await loadStudents();

    } catch (error) {

        console.error("Delete student error:", error);

        alert("Unable to delete student.");
    }
}


/* ================= CLOSE STUDENT EDIT ================= */

function closeStudentEdit() {

    const box = document.getElementById("singleStudentBox");

    if (!box) return;

    box.style.display = "none";
    box.classList.add("hidden");
    box.innerHTML = "";
}


/* ================= CLOSE STUDENT SECTION ================= */

function closeStudentSection() {

    document.getElementById("studentSection")
        ?.classList.add("hidden");

    document.querySelectorAll(".section")
        .forEach(section => section.classList.add("hidden"));

    document.querySelector(".main")
        ?.classList.remove("hidden");
}

/* =========================================================
   ================= DEPARTMENT =================
   ========================================================= */

async function saveDepartment(){

    const token = localStorage.getItem("token");

    let dept_name =
        document.getElementById("deptNameInput").value.trim();


    /* DEPARTMENT NAME VALIDATION */

    if(!isValidDepartmentName(dept_name)){

        alert(

            "Please enter a valid department name.\n\n" +

            "Department name must be 2 to 100 characters " +

            "and may contain letters, spaces, & and hyphen (-)."
        );

        return;
    }


    let res = await fetch(`${API}/department`,{

        method:"POST",

        headers:{

            "Content-Type":"application/json",

            "Authorization":"Bearer " + token
        },

        body:JSON.stringify({

            dept_name
        })
    });


    let text = await res.text();

    alert(text);

    closeDepartmentModal();

    loadDepartments();
}


async function loadDepartments(){

    const token = localStorage.getItem("token");

    let res = await fetch(`${API}/department`,{

        headers:{

            "Authorization":"Bearer " + token
        }
    });


    if(!res.ok){

        alert("Error loading departments");

        return;
    }


    let data = await res.json();

    let tbody =
        document.querySelector("#departmentTable tbody");

    tbody.innerHTML = "";


    data.forEach(d=>{

        tbody.innerHTML += `

        <tr>

            <td>${d.dept_id}</td>

            <td>${d.dept_name}</td>

            <td>

                <button onclick="editDepartment(${d.dept_id})">

                    Update

                </button>

                <button onclick="deleteDepartment(${d.dept_id})">

                    Delete

                </button>

            </td>

        </tr>

        `;
    });
}


async function editDepartment(id){

    const token = localStorage.getItem("token");

    let res = await fetch(`${API}/department`,{

        headers:{

            "Authorization":"Bearer " + token
        }
    });


    let data = await res.json();

    let dept =
        data.find(d => d.dept_id == id);


    if(!dept){

        alert("Department not found");

        return;
    }


    document
        .getElementById("singleDepartmentBox")
        .classList.remove("hidden");


    document
        .getElementById("singleDepartmentBox")
        .innerHTML = `

        <h3>Edit Department</h3>

        <input

            id="editDeptName"

            value="${dept.dept_name}"

        >

        <br><br>

        <button onclick="updateDepartment(${dept.dept_id})">

            Save

        </button>

        <button onclick="closeDepartmentEdit()">

            Close

        </button>

    `;
}


async function updateDepartment(id){

    const token = localStorage.getItem("token");

    let dept_name =
        document.getElementById("editDeptName").value.trim();


    /* DEPARTMENT NAME VALIDATION */

    if(!isValidDepartmentName(dept_name)){

        alert(

            "Please enter a valid department name.\n\n" +

            "Department name must be 2 to 100 characters " +

            "and may contain letters, spaces, & and hyphen (-)."
        );

        return;
    }


    try{

        let res = await fetch(`${API}/department/${id}`,{

            method:"PUT",

            headers:{

                "Content-Type":"application/json",

                "Authorization":"Bearer " + token
            },

            body:JSON.stringify({

                dept_name
            })
        });


        /* Backend response text or JSON dono handle karo */

        let data;

        let contentType =
            res.headers.get("content-type");


        if(

            contentType &&

            contentType.includes("application/json")

        ){

            data = await res.json();

        }else{

            data = await res.text();
        }


        console.log("UPDATE RESPONSE:", data);


        alert(

            data.message ||

            data ||

            "Updated"
        );


        closeDepartmentEdit();

        loadDepartments();


    }catch(err){

        console.log("UPDATE ERROR:", err);

        alert("Update failed");
    }
}


function closeDepartmentEdit(){

    document
        .getElementById("singleDepartmentBox")
        .classList.add("hidden");

    document
        .getElementById("singleDepartmentBox")
        .innerHTML = "";
}


function closeDepartmentSection(){

    document
        .getElementById("departmentSection")
        .classList.add("hidden");


    document
        .querySelector(".main")
        .classList.remove("hidden");
}


function openDepartmentModal(){

    document
        .getElementById("departmentModal")
        .classList.remove("hidden");
}


async function deleteDepartment(id){

    const token = localStorage.getItem("token");


    if(!confirm(

        "Are you sure you want to delete this department?"

    )){

        return;
    }


    try{

        const res = await fetch(`${API}/department/${id}`, {

            method:"DELETE",

            headers:{

                "Authorization":"Bearer " + token
            }
        });


        let data;

        const contentType =
            res.headers.get("content-type");


        if(

            contentType &&

            contentType.includes("application/json")

        ){

            data = await res.json();

        }else{

            data = await res.text();
        }


        console.log("DELETE RESPONSE:", data);


        if(!res.ok){

            alert(

                data.message ||

                data ||

                "Department delete failed"
            );

            return;
        }


        alert(

            data.message ||

            data ||

            "Department deleted successfully"
        );


        /* Refresh department table */

        loadDepartments();


    }catch(error){

        console.log("DELETE ERROR:", error);

        alert("Department delete failed");
    }
}


function closeDepartmentModal(){

    document
        .getElementById("departmentModal")
        .classList.add("hidden");
}

/* =====================================================
   PROGRAM MANAGEMENT
===================================================== */


/* ================= OPEN PROGRAM MODAL ================= */

function openProgramModal() {

    document
        .getElementById("programModal")
        .classList.remove("hidden");

    loadDepartmentsForProgram();
}


/* ================= CLOSE PROGRAM MODAL ================= */

function closeProgramModal() {

    document
        .getElementById("programModal")
        .classList.add("hidden");

    document.getElementById("programNameInput").value = "";
    document.getElementById("programDept").value = "";
    document.getElementById("programTotalSemesters").value = "";
}


/* ================= LOAD DEPARTMENTS ================= */

async function loadDepartmentsForProgram() {

    const token = localStorage.getItem("token");

    try {

        const res = await fetch(`${API}/department`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!res.ok) {
            throw new Error("Failed to load departments");
        }

        const data = await res.json();

        const sel = document.getElementById("programDept");

        sel.innerHTML = `<option value="">Select Department</option>`;

        data.forEach(d => {

            const option = document.createElement("option");

            option.value = d.dept_id;
            option.textContent = d.dept_name;

            sel.appendChild(option);
        });

    } catch (err) {

        console.error("LOAD DEPARTMENTS ERROR:", err);
        alert("Unable to load departments.");
    }
}


/* ================= SAVE PROGRAM ================= */

async function saveProgram() {

    const token = localStorage.getItem("token");

    const program_name =
        document.getElementById("programNameInput").value.trim();

    const dept_id =
        document.getElementById("programDept").value;

    const total_semesters =
        document.getElementById("programTotalSemesters").value.trim();


    /* PROGRAM NAME */

    if (!isValidProgramName(program_name)) {

        alert(
            "Please enter a valid program name.\n\n" +
            "Program name must be 2 to 100 characters long " +
            "and may contain letters, numbers, spaces, & and hyphen (-)."
        );

        return;
    }


    /* DEPARTMENT */

    if (!dept_id) {

        alert("Please select a department.");
        return;
    }


    /* TOTAL SEMESTERS */

    if (
        total_semesters === "" ||
        !Number.isInteger(Number(total_semesters)) ||
        Number(total_semesters) < 1
    ) {

        alert("Please enter a valid positive number of semesters.");
        return;
    }


    try {

        const res = await fetch(`${API}/program`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({
                program_name,
                dept_id,
                total_semesters: Number(total_semesters)
            })
        });

        const text = await res.text();

        alert(text);

        if (res.ok) {

            closeProgramModal();
            await loadProgramsTable();
        }

    } catch (err) {

        console.error("SAVE PROGRAM ERROR:", err);
        alert("Unable to save program.");
    }
}


/* ================= LOAD PROGRAMS TABLE ================= */

async function loadProgramsTable() {

    const token = localStorage.getItem("token");

    const tbody = document.querySelector("#programTable tbody");

    try {

        const res = await fetch(`${API}/program`, {

            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!res.ok) {
            throw new Error("Failed to load programs");
        }

        const data = await res.json();

        tbody.innerHTML = "";

        data.forEach(p => {

            const tr = document.createElement("tr");

            const idTd = document.createElement("td");
            idTd.textContent = p.program_id;

            const nameTd = document.createElement("td");
            nameTd.textContent = p.program_name;

            const deptTd = document.createElement("td");
            deptTd.textContent = p.dept_name;

            const semestersTd = document.createElement("td");
            semestersTd.textContent = p.total_semesters ?? "Not set";

            const actionsTd = document.createElement("td");

            const editBtn = document.createElement("button");
            editBtn.textContent = "Update";
            editBtn.onclick = () => editProgram(p.program_id);

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.onclick = () => deleteProgram(p.program_id);

            actionsTd.appendChild(editBtn);
            actionsTd.appendChild(document.createTextNode(" "));
            actionsTd.appendChild(deleteBtn);

            tr.appendChild(idTd);
            tr.appendChild(nameTd);
            tr.appendChild(deptTd);
            tr.appendChild(semestersTd);
            tr.appendChild(actionsTd);

            tbody.appendChild(tr);
        });

    } catch (err) {

        console.error("LOAD PROGRAMS ERROR:", err);
        alert("Unable to load programs.");
    }
}


/* ================= EDIT PROGRAM ================= */

async function editProgram(id) {

    const token = localStorage.getItem("token");

    try {

        const res = await fetch(`${API}/program/${id}`, {

            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!res.ok) {
            throw new Error("Failed to fetch program");
        }

        const data = await res.json();

        const p = Array.isArray(data) ? data[0] : data;

        if (!p) {
            alert("Program not found.");
            return;
        }

        const box = document.getElementById("singleProgramBox");

        box.classList.remove("hidden");

        box.innerHTML = `
            <h3>Edit Program</h3>

            <label for="editProgramName">Program Name:</label>
            <input
                type="text"
                id="editProgramName"
            >

            <br><br>

            <label for="editProgramDept">Department ID:</label>
            <input
                type="number"
                id="editProgramDept"
                min="1"
            >

            <br><br>

            <label for="editProgramTotalSemesters">Total Regular Semesters:</label>
            <input
                type="number"
                id="editProgramTotalSemesters"
                min="1"
                step="1"
                placeholder="Enter total semesters"
            >

            <br><br>

            <button onclick="updateProgram(${Number(p.program_id)})">
                Save Changes
            </button>

            <button onclick="closeProgramEdit()">
                Close
            </button>
        `;

        document.getElementById("editProgramName").value =
            p.program_name ?? "";

        document.getElementById("editProgramDept").value =
            p.dept_id ?? "";

        document.getElementById("editProgramTotalSemesters").value =
            p.total_semesters ?? "";

    } catch (err) {

        console.error("EDIT PROGRAM ERROR:", err);
        alert("Unable to load program details.");
    }
}


/* ================= UPDATE PROGRAM ================= */

async function updateProgram(id) {

    const token = localStorage.getItem("token");

    const program_name =
        document.getElementById("editProgramName").value.trim();

    const dept_id =
        document.getElementById("editProgramDept").value.trim();

    const total_semesters =
        document.getElementById("editProgramTotalSemesters").value.trim();


    /* PROGRAM NAME */

    if (!isValidProgramName(program_name)) {

        alert(
            "Please enter a valid program name.\n\n" +
            "Program name must be 2 to 100 characters long " +
            "and may contain letters, numbers, spaces, & and hyphen (-)."
        );

        return;
    }


    /* DEPARTMENT */

    if (!dept_id || !/^\d+$/.test(dept_id) || Number(dept_id) < 1) {

        alert("Please enter a valid department ID.");
        return;
    }


    /* TOTAL SEMESTERS */

    if (
        total_semesters === "" ||
        !Number.isInteger(Number(total_semesters)) ||
        Number(total_semesters) < 1
    ) {

        alert("Please enter a valid positive number of semesters.");
        return;
    }


    try {

        const res = await fetch(`${API}/program/${id}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({
                program_name,
                dept_id: Number(dept_id),
                total_semesters: Number(total_semesters)
            })
        });

        const text = await res.text();

        alert(text);

        if (res.ok) {

            closeProgramEdit();
            await loadProgramsTable();
        }

    } catch (err) {

        console.error("UPDATE PROGRAM ERROR:", err);
        alert("Unable to update program.");
    }
}


/* ================= DELETE PROGRAM ================= */

async function deleteProgram(id) {

    if (!confirm("Are you sure you want to delete this program?")) {
        return;
    }

    const token = localStorage.getItem("token");

    try {

        const res = await fetch(`${API}/program/${id}`, {

            method: "DELETE",

            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const text = await res.text();

        alert(text);

        if (res.ok) {
            await loadProgramsTable();
        }

    } catch (err) {

        console.error("DELETE PROGRAM ERROR:", err);
        alert("Unable to delete program.");
    }
}


/* ================= CLOSE PROGRAM EDIT ================= */

function closeProgramEdit() {

    document
        .getElementById("singleProgramBox")
        .classList.add("hidden");

    document
        .getElementById("singleProgramBox")
        .innerHTML = "";
}


/* ================= CLOSE PROGRAM SECTION ================= */

function closeProgramSection() {

    document
        .getElementById("programSection")
        .classList.add("hidden");

    document
        .querySelector(".main")
        .classList.remove("hidden");
}

/* =========================================================
   ================= DASHBOARD COUNTS =================
   ========================================================= */

async function loadDashboardCounts(){

    try {

        const token =
            localStorage.getItem("token");


        let res =
            await fetch(`${API}/api/dashboard/counts`, {

                headers: {

                    "Authorization":
                        "Bearer " + token
                }
            });


        let data =
            await res.json();


        console.log(
            "DASHBOARD COUNTS:",
            data
        );


        document
            .getElementById("studentCount")
            .innerText =
            data.students || 0;


        document
            .getElementById("teacherCount")
            .innerText =
            data.teachers || 0;


        document
            .getElementById("adminCount")
            .innerText =
            data.admins || 0;


        document
            .getElementById("deptCount")
            .innerText =
            data.departments || 0;


    } catch (err) {

        console.log(
            "COUNT ERROR:",
            err
        );
    }
}

/* ================= LOAD SUPER ADMINS ================= */

async function loadSuperAdmins() {
    const token = localStorage.getItem("token");
    const tbody = document.querySelector("#superAdminTable tbody");

    if (!tbody) {
        console.error("Super Admin table not found in HTML.");
        return;
    }

    try {
        const response = await fetch(`${API}/user`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to load super admins");
        }

        const users = await response.json();

        const superAdmins = users.filter(
            user => user.role === "super_admin"
        );

        tbody.innerHTML = "";

        if (superAdmins.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4">No Super Admins found.</td>
                </tr>
            `;
            return;
        }

        superAdmins.forEach(user => {
            tbody.innerHTML += `
                <tr>
                    <td>${user.user_id}</td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>
                        <button onclick="editSuperAdmin(${user.user_id})">
                            Edit
                        </button>
                        <button onclick="deleteSuperAdmin(${user.user_id})">
                            Delete
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        console.error("Error loading Super Admins:", error);
        alert("Super Admins load nahi ho sake.");
    }
}

/* ================= EDIT SUPER ADMIN ================= */

async function editSuperAdmin(id) {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API}/user/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Super Admin details load nahi huin.");
        }

        const users = await response.json();
        const user = Array.isArray(users) ? users[0] : users;

        if (!user || user.role !== "super_admin") {
            alert("Selected user Super Admin nahi hai.");
            return;
        }

        const newName = prompt("Super Admin Name:", user.name);
        if (newName === null) return;

        const newEmail = prompt("Super Admin Email:", user.email);
        if (newEmail === null) return;

        if (!newName.trim() || !newEmail.trim()) {
            alert("Name aur Email khali nahi ho sakte.");
            return;
        }

        const updateResponse = await fetch(`${API}/user/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                name: newName.trim(),
                email: newEmail.trim(),
                role: "super_admin"
            })
        });

        const result = await updateResponse.json();

        if (!updateResponse.ok) {
            throw new Error(result.message || "Update failed.");
        }

        alert("Super Admin updated successfully.");
        loadSuperAdmins();

    } catch (error) {
        console.error(error);
        alert(error.message || "Super Admin update nahi ho saka.");
    }
}


/* ================= DELETE SUPER ADMIN ================= */

async function deleteSuperAdmin(id) {
    const confirmed = confirm(
        "you want to delete super admin"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    try {
        // Confirm user role before deleting
        const checkResponse = await fetch(`${API}/user/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!checkResponse.ok) {
            throw new Error("User details not verify ");
        }

        const users = await checkResponse.json();
        const user = Array.isArray(users) ? users[0] : users;

        if (!user || user.role !== "super_admin") {
            alert("not super admin data");
            return;
        }

        const response = await fetch(`${API}/user/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Delete failed.");
        }

        alert("Super Admin deleted successfully.");
        loadSuperAdmins();

    } catch (error) {
        console.error(error);
        alert(error.message || " Super Admin not deleted ");
    }
}

function closeSuperAdminSection() {
    const section = document.getElementById("superAdminSection");

    if (section) {
        section.classList.add("hidden");
    }

    document.querySelector(".cards")?.style.setProperty("display", "");
    document.querySelector(".reports")?.style.setProperty("display", "");
}
