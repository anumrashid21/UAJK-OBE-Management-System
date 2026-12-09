
/* =====================================================
   UAJK OBE
   TEACHER DASHBOARD JAVASCRIPT
===================================================== */

const API = "http://localhost:3000";
const token = localStorage.getItem("token");

/* =====================================================
   GLOBAL DATA
===================================================== */

let courseOfferings = [];
let selectedOfferingId =
    localStorage.getItem("selectedOfferingId") || null;

let selectedOffering =
    JSON.parse(
        localStorage.getItem("selectedOffering") || "null"
    );


/* =====================================================
   AUTH CHECK
===================================================== */

if (!token) {

    window.location.href = "login.html";

}


/* =====================================================
   PAGE LOAD
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    loadTeacherProfile();

    loadCourseOfferings();

    loadCLOs();

    loadAssessments();

    loadQuestions();

    loadStudentScores();

    loadFormOptions();

});


/* =====================================================
   COMMON HEADERS
===================================================== */

function authHeaders() {

    return {

        "Content-Type": "application/json",

        "Authorization": "Bearer " + token

    };

}
function showSection(sectionId, element) {

    /* ==========================================
       CHECK COURSE SELECTION
    ========================================== */

    if (
        sectionId !== "dashboard" &&
        !selectedOfferingId
    ) {

        alert(
            "Please select a course offering first."
        );

        return;
    }


    /* ==========================================
       SHOW SELECTED SECTION
    ========================================== */

    const sections =
        document.querySelectorAll(".content-section");

    sections.forEach(section => {

        section.classList.remove("active");

    });


    const selectedSection =
        document.getElementById(sectionId);

    if (selectedSection) {

        selectedSection.classList.add("active");

    }


    /* ==========================================
       ACTIVE SIDEBAR LINK
    ========================================== */

    const links =
        document.querySelectorAll(".sidebar-link");

    links.forEach(link => {

        link.classList.remove("active");

    });


    if (element) {

        element.classList.add("active");

    }


    /* ==========================================
       SCROLL TOP
    ========================================== */

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });


    /* ==========================================
       LOAD DATA FOR SELECTED COURSE
    ========================================== */

    if (sectionId === "clo") {

        loadCLOs();

    }


    if (sectionId === "assessment") {

        loadAssessments();

    }


    if (sectionId === "question") {

        loadQuestions();

    }


    if (sectionId === "score") {

        loadStudentScores();

    }
    if (sectionId === "cloAttainment") {

    loadCLOAttainment();

}

}

/* =====================================================
   EDIT PROFILE
===================================================== */

function editProfile() {

    const currentName =
        localStorage.getItem("teacherName") || "Teacher";


    const newName =
        prompt(
            "Enter teacher name:",
            currentName
        );


    if (newName === null) {

        return;

    }


    const cleanName =
        newName.trim();


    if (cleanName === "") {

        alert("Teacher name cannot be empty.");

        return;

    }


    localStorage.setItem(
        "teacherName",
        cleanName
    );


    const teacherName =
        document.getElementById("teacherName");

    const welcomeTeacherName =
        document.getElementById("welcomeTeacherName");


    if (teacherName) {

        teacherName.textContent = cleanName;

    }


    if (welcomeTeacherName) {

        welcomeTeacherName.textContent = cleanName;

    }


    /* Open image selector */

    const imageInput =
        document.createElement("input");


    imageInput.type = "file";

    imageInput.accept =
        "image/png,image/jpeg,image/jpg,image/webp";


    imageInput.onchange =
        function (event) {

            const file =
                event.target.files[0];


            if (!file) {

                return;

            }


            if (!file.type.startsWith("image/")) {

                alert("Please select an image file.");

                return;

            }


            const reader =
                new FileReader();


            reader.onload =
                function (e) {

                    const imageData =
                        e.target.result;


                    localStorage.setItem(
                        "teacherImage",
                        imageData
                    );


                    const teacherImage =
                        document.getElementById("teacherImage");


                    if (teacherImage) {

                        teacherImage.src =
                            imageData;

                    }


                    alert(
                        "Profile name and DP saved successfully."
                    );

                };


            reader.readAsDataURL(file);

        };


    imageInput.click();

}


/* =====================================================
   LOGOUT
===================================================== */

function logout() {

    const confirmLogout =
        confirm(
            "Are you sure you want to logout?"
        );


    if (!confirmLogout) {

        return;

    }


    localStorage.removeItem("token");

    localStorage.removeItem("selectedOfferingId");

    localStorage.removeItem("selectedOffering");

    window.location.href =
        "login.html";

}


/* =====================================================
   COURSE OFFERINGS
   TEACHER'S OWN OFFERINGS
===================================================== */

async function loadCourseOfferings() {

    const select = document.getElementById("selectedOffering");

    if (!select) {
        console.error("❌ selectedOffering ID not found in HTML");
        return;
    }

    select.innerHTML = `
        <option value="">Loading course offerings...</option>
    `;

    try {

        console.log("🔥 Loading teacher course offerings...");
        console.log("🔗 API:", `${API}/teacher-offerings`);

        const response = await fetch(
    `${API}/teacher-offerings`,
            {
                method: "GET",
                headers: authHeaders()
            }
        );

        console.log("📡 Status:", response.status);

        const responseText = await response.text();

        console.log("📥 Raw Response:", responseText);

        if (!response.ok) {

            select.innerHTML = `
                <option value="">
                    Server Error ${response.status}
                </option>
            `;

            console.error(
                "❌ Course offering API failed:",
                response.status,
                responseText
            );

            return;
        }

        let data;

        try {
            data = JSON.parse(responseText);
        } catch (error) {

            console.error("❌ Invalid JSON:", error);

            select.innerHTML = `
                <option value="">
                    Invalid server response
                </option>
            `;

            return;
        }

        console.log("📦 Parsed API Data:", data);

        /*
        =====================================================
        HANDLE DIFFERENT BACKEND RESPONSE FORMATS
        =====================================================
        */

        if (Array.isArray(data)) {

            courseOfferings = data;

        } else if (Array.isArray(data.data)) {

            courseOfferings = data.data;

        } else if (Array.isArray(data.offerings)) {

            courseOfferings = data.offerings;

        } else if (Array.isArray(data.courseOfferings)) {

            courseOfferings = data.courseOfferings;

        } else {

            courseOfferings = [];

        }

        console.log(
            "✅ FINAL TEACHER COURSE OFFERINGS:",
            courseOfferings
        );

        /*
        =====================================================
        POPULATE DROPDOWN
        =====================================================
        */

        populateOfferingSelect(courseOfferings);

        /*
        =====================================================
        NO COURSES
        =====================================================
        */

        if (courseOfferings.length === 0) {

            select.innerHTML = `
                <option value="">
                    No course offerings assigned
                </option>
            `;

            console.warn(
                "⚠️ API responded successfully but no offerings array was found."
            );

            return;
        }

        /*
        =====================================================
        RESTORE PREVIOUSLY SELECTED COURSE
        =====================================================
        */

        if (selectedOfferingId) {

            const savedCourse = courseOfferings.find(
                item =>
                    String(item.offering_id) ===
                    String(selectedOfferingId)
            );

            if (savedCourse) {

                select.value = selectedOfferingId;

                selectedOffering = savedCourse;

                localStorage.setItem(
                    "selectedOffering",
                    JSON.stringify(savedCourse)
                );

                window.selectedOffering = savedCourse;

                if (typeof showSelectedCourse === "function") {
                    showSelectedCourse(savedCourse);
                }

            } else {

                selectedOfferingId = null;

                localStorage.removeItem(
                    "selectedOfferingId"
                );

                localStorage.removeItem(
                    "selectedOffering"
                );
            }
        }

    } catch (error) {

        console.error(
            "❌ COURSE OFFERING ERROR:",
            error
        );

        select.innerHTML = `
            <option value="">
                Error loading course offerings
            </option>
        `;
    }
}


/* =====================================================
   POPULATE COURSE OFFERING DROPDOWN
===================================================== */

function populateOfferingSelect(data) {

    const select =
        document.getElementById("selectedOffering");

    if (!select) {

        console.error(
            "❌ selectedOffering dropdown not found"
        );

        return;
    }

    select.innerHTML = `
        <option value="">
            Select your course offering
        </option>
    `;

    if (!Array.isArray(data) || data.length === 0) {

        console.warn(
            "⚠️ No course offering data received:",
            data
        );

        return;
    }

    console.log(
        "🎯 Adding courses to dropdown:",
        data.length
    );

    data.forEach(item => {

        console.log(
            "📚 Adding offering:",
            item
        );

        const option =
            document.createElement("option");

        option.value =
            item.offering_id;

        let text = "";

        if (item.course_code) {

            text += item.course_code;

        }

        if (item.course_name) {

            text +=
                text
                    ? ` - ${item.course_name}`
                    : item.course_name;

        } else if (item.course_title) {

            text +=
                text
                    ? ` - ${item.course_title}`
                    : item.course_title;

        }

        if (!text) {

            text = "Course Offering " + item.offering_id;

        }

        if (item.semester_name) {

            text += ` - ${item.semester_name}`;

        }

        if (item.academic_session) {

            text += ` (${item.academic_session})`;

        }

        if (item.section) {

            text += ` - Section ${item.section}`;

        }

        option.textContent = text;

        select.appendChild(option);

    });

    console.log(
        "✅ Dropdown populated successfully."
    );
}
/* =====================================================
   SEARCH TEACHER COURSE OFFERINGS
===================================================== */

function searchCourseOfferings() {

    const searchInput =
        document.getElementById("courseOfferingSearch");

    const select =
        document.getElementById("selectedOffering");

    if (!searchInput || !select) return;

    const searchText =
        searchInput.value.trim().toLowerCase();

    const filteredOfferings =
        courseOfferings.filter(item => {

            const searchableText = [
                item.course_code,
                item.course_name,
                item.course_title,
                item.semester_name,
                item.academic_session,
                item.section
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return searchableText.includes(searchText);
        });

    const previousValue = select.value;

    select.innerHTML = `
        <option value="">
            Select your course offering
        </option>
    `;

    filteredOfferings.forEach(item => {

        const option =
            document.createElement("option");

        option.value = item.offering_id;

        option.textContent =
            getOfferingDisplayText(item);

        select.appendChild(option);
    });

    // Preserve the current dropdown selection if it
    // still matches the search.
    if (
        previousValue &&
        filteredOfferings.some(
            item =>
                String(item.offering_id) ===
                String(previousValue)
        )
    ) {
        select.value = previousValue;
    }

    if (filteredOfferings.length === 0) {

        const option =
            document.createElement("option");

        option.value = "";
        option.textContent = "No matching courses found";

        select.appendChild(option);
    }
}

/* =====================================================
   COURSE SEARCH EVENT
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const searchInput =
        document.getElementById("courseOfferingSearch");

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            searchCourseOfferings
        );

    }

});

/* =====================================================
   SELECT COURSE OFFERING
===================================================== */

function selectCourseOffering() {

    const select =
        document.getElementById(
            "selectedOffering"
        );


    if (!select) {

        alert(
            "Course selection field not found."
        );

        return;

    }


    const offeringId =
        select.value;


    if (!offeringId) {

        alert(
            "Please select a course offering first."
        );

        return;

    }


    const selectedCourse =
        courseOfferings.find(
            item =>
                String(item.offering_id) ===
                String(offeringId)
        );


    if (!selectedCourse) {

        alert(
            "Selected course offering not found."
        );

        return;

    }


    /* Save selected offering ID */

    selectedOfferingId =
        selectedCourse.offering_id;


    localStorage.setItem(
        "selectedOfferingId",
        selectedCourse.offering_id
    );


    /* Save complete offering */

    selectedOffering =
        selectedCourse;


    localStorage.setItem(
        "selectedOffering",
        JSON.stringify(selectedCourse)
    );


    /* Current page session */

    window.selectedOffering =
        selectedCourse;


    /* Show selected course on dashboard */

    showSelectedCourse(
        selectedCourse
    );


    console.log(
        "✅ SELECTED COURSE OFFERING:",
        selectedCourse
    );


    alert(
        "Course selected successfully!\n\n" +
        getOfferingDisplayText(selectedCourse)
    );


    /* Refresh related dropdowns */

    loadAssessments();

    loadQuestions();

    loadStudentScores();
    loadCLOs();
loadCLOAttainment();
loadQuestionCLOOptions();
loadQuestionAssessmentOptions();
loadScoreQuestionOptions();
loadScoreEnrollmentOptions();
}


/* =====================================================
   SHOW SELECTED COURSE
===================================================== */

function showSelectedCourse(course) {

    const message =
        document.getElementById(
            "selectedCourseMessage"
        );


    const text =
        document.getElementById(
            "selectedCourseText"
        );


    if (!message || !text) {

        return;

    }


    text.textContent =
        "Selected: " +
        getOfferingDisplayText(course);


    message.style.display =
        "block";

}


/* =====================================================
   COURSE OFFERING DISPLAY TEXT
===================================================== */

function getOfferingDisplayText(course) {

    if (!course) {

        return "No course selected.";

    }


    const courseCode =
        course.course_code || "";


    const courseName =
        course.course_name ||
        course.course_title ||
        "Course";


    const semester =
        course.semester_name ||
        "";


    const academicSession =
        course.academic_session ||
        "";


    const section =
        course.section ||
        "";


    let text =
        courseCode
            ? `${courseCode} - ${courseName}`
            : courseName;


    if (semester) {

        text += ` - ${semester}`;

    }


    if (academicSession) {

        text += ` (${academicSession})`;

    }


    if (section) {

        text += ` - Section ${section}`;

    }


    return text;

}
async function loadFormOptions() {

    await loadQuestionCLOOptions();

    await loadScoreQuestionOptions();

    await loadScoreEnrollmentOptions();
}

/* =====================================================
   CLO COURSE OPTIONS
===================================================== */

async function loadCLOCourseOptions() {

    const select =
        document.getElementById(
            "cloCourse"
        );


    if (!select) return;


    try {

        const response =
            await fetch(
                `${API}/course`,
                {
                    headers: authHeaders()
                }
            );


        if (!response.ok) return;


        const courses =
            await response.json();


        select.innerHTML =
            `<option value="">
                Select Course
            </option>`;


        if (Array.isArray(courses)) {

            courses.forEach(course => {

                select.innerHTML += `
                    <option value="${course.course_id}">
                        ${escapeHTML(
                            course.course_code
                                ? course.course_code +
                                  " - " +
                                  course.title
                                : course.title
                        )}
                    </option>
                `;

            });

        }


        /*
           If a course offering is selected,
           automatically select its course.
        */

        if (selectedOffering) {

            select.value =
                selectedOffering.course_id;

        }

    } catch (error) {

        console.error(
            "Course option error:",
            error
        );

    }

}
/* =====================================================
   CLO CODE VALIDATION & AUTO FORMAT
===================================================== */

function formatCLOCode(value) {

    // Remove spaces
    value = value.trim();

    // Agar empty hai
    if (!value) {
        return "";
    }

    // Uppercase
    value = value.toUpperCase();

    /*
       Allow these formats:

       1
       CLO1
       CLO-1
       CLO 1
    */

    // Agar sirf number likha gaya hai
    if (/^\d+$/.test(value)) {

        const number = Number(value);

        if (number > 0) {
            return `CLO-${number}`;
        }

        return "";
    }

    /*
       CLO ke baad optional
       space/hyphen aur number
    */

    const match =
        value.match(/^CLO[\s-]*(\d+)$/);

    if (!match) {
        return "";
    }

    const number =
        Number(match[1]);

    if (number <= 0) {
        return "";
    }

    return `CLO-${number}`;
}
async function createCLO() {

    // Selected course offering
    const offering_id =
        selectedOfferingId;

    const codeInput =
        document.getElementById("cloCode");

    const descriptionInput =
        document.getElementById("cloDescription");


    if (!codeInput || !descriptionInput) {

        alert(
            "CLO form fields not found."
        );

        return;
    }


    // Original user input
    const originalCode =
        codeInput.value.trim();

    const clo_description =
        descriptionInput.value.trim();


    // Check course selection
    if (!offering_id) {

        alert(
            "Please select a course offering first."
        );

        return;
    }


    // Check empty fields
    if (!originalCode) {

        alert(
            "Please enter CLO Code."
        );

        codeInput.focus();

        return;
    }


    if (!clo_description) {

        alert(
            "Please enter CLO Description."
        );

        descriptionInput.focus();

        return;
    }


    /*
    =====================================================
    FORMAT CLO CODE
    =====================================================
    */

    const clo_code =
        formatCLOCode(originalCode);


    if (!clo_code) {

        alert(
            "Invalid CLO Code.\n\n" +
            "Please use a format such as:\n" +
            "CLO-1\n" +
            "CLO-2\n" +
            "CLO-3"
        );

        codeInput.focus();

        return;
    }


    /*
    =====================================================
    SHOW AUTOMATICALLY FORMATTED CODE
    =====================================================
    */

    codeInput.value =
        clo_code;


    /*
    =====================================================
    CHECK DUPLICATE CLO CODE
    =====================================================
    */

    const duplicate =
        allCLOs.some(
            clo =>
                String(clo.clo_code)
                    .trim()
                    .toUpperCase() ===
                clo_code
        );


    if (duplicate) {

        alert(
            `${clo_code} already exists for this course offering.`
        );

        codeInput.focus();

        return;
    }


    /*
    =====================================================
    CREATE CLO
    =====================================================
    */

    try {

        const response =
            await fetch(
                `${API}/clo`,
                {
                    method: "POST",

                    headers:
                        authHeaders(),

                    body:
                        JSON.stringify({
                            offering_id,
                            clo_code,
                            clo_description
                        })
                }
            );


        const result =
            await response.text();


        alert(result);


        if (response.ok) {

            clearCLOForm();

            await loadCLOs();

            await loadQuestionCLOOptions();

        }


    } catch (error) {

        console.error(
            "CLO CREATE ERROR:",
            error
        );

        alert(
            "Error connecting to server."
        );

    }
}

function clearCLOForm() {

    const code =
        document.getElementById(
            "cloCode"
        );

    const description =
        document.getElementById(
            "cloDescription"
        );


    if (code) {
        code.value = "";
    }


    if (description) {
        description.value = "";
    }
}
let allCLOs = [];
async function loadCLOs() {

    const tbody =
        document.getElementById("cloTableBody");

    if (!tbody) return;

    // Agar koi course offering select nahi hui
    if (!selectedOfferingId) {

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-cell">
                    Please select a course offering first.
                </td>
            </tr>
        `;

        updateCLOSelectedCourse();

        return;
    }

    try {

        const response =
            await fetch(
                `${API}/clo/offering/${selectedOfferingId}`,
                {
                    headers: authHeaders()
                }
            );

        if (!response.ok) {
            throw new Error("Failed to load CLOs");
        }

        const data =
            await response.json();

        allCLOs =
            Array.isArray(data)
                ? data
                : [];

        // Selected course show karo
        updateCLOSelectedCourse();

        // Agar CLO nahi hain
        if (allCLOs.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-cell">
                        No CLOs found for this course.
                    </td>
                </tr>
            `;

            return;
        }

        // CLO table fill karo
        tbody.innerHTML =
            allCLOs.map(
                (clo, index) => `
                    <tr>

                        <td>
                            ${index + 1}
                        </td>

                        <td>
                            ${escapeHTML(clo.clo_code)}
                        </td>

                        <td>
                            ${escapeHTML(clo.clo_description)}
                        </td>

                        <td>
                            ${escapeHTML(clo.course_title)}
                        </td>

                        <td>

                            <button
                                class="btn-edit"
                                onclick="editCLO(${clo.clo_id})"
                            >
                                Edit
                            </button>

                            <button
                                class="btn-delete"
                                onclick="deleteCLO(${clo.clo_id})"
                            >
                                Delete
                            </button>

                        </td>

                    </tr>
                `
            ).join("");

    } catch (error) {

        console.error(
            "CLO LOAD ERROR:",
            error
        );

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-cell">
                    Unable to load CLOs.
                </td>
            </tr>
        `;
    }
}
function updateCLOSelectedCourse() {

    const box =
        document.getElementById("cloSelectedCourse");

    if (!box) return;

    // Agar course select nahi hai
    if (!selectedOffering) {

        box.textContent =
            "No course selected";

        return;
    }

    // Selected offering ki complete information show karo
    box.textContent =
        getOfferingDisplayText(selectedOffering);
}
async function editCLO(cloId) {

    try {

        const response =
            await fetch(
                `${API}/clo/${cloId}`,
                {
                    headers: authHeaders()
                }
            );

        if (!response.ok) {
            throw new Error("Failed to get CLO");
        }

        const clo =
            await response.json();

        const newCode =
            prompt(
                "Enter CLO Code:",
                clo.clo_code
            );

        if (newCode === null) {
            return;
        }

        const newDescription =
            prompt(
                "Enter CLO Description:",
                clo.clo_description
            );

        if (newDescription === null) {
            return;
        }

        if (
            !newCode.trim() ||
            !newDescription.trim()
        ) {
            alert(
                "CLO Code and Description are required."
            );
            return;
        }

        const updateResponse =
            await fetch(
                `${API}/clo/${cloId}`,
                {
                    method: "PUT",
                    headers: authHeaders(),
                    body: JSON.stringify({
                        clo_code:
                            newCode.trim(),

                        clo_description:
                            newDescription.trim()
                    })
                }
            );

        const result =
            await updateResponse.text();

        alert(result);

        if (updateResponse.ok) {
            await loadCLOs();
            await loadQuestionCLOOptions();
        }

    } catch (error) {

        console.error(
            "CLO EDIT ERROR:",
            error
        );

        alert(
            "Error updating CLO."
        );
    }
}
async function deleteCLO(cloId) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this CLO?"
        );

    if (!confirmDelete) {
        return;
    }

    try {

        const response =
            await fetch(
                `${API}/clo/${cloId}`,
                {
                    method: "DELETE",
                    headers: authHeaders()
                }
            );

        const result =
            await response.text();

        alert(result);

        if (response.ok) {

            await loadCLOs();

            await loadQuestionCLOOptions();
        }

    } catch (error) {

        console.error(
            "CLO DELETE ERROR:",
            error
        );

        alert(
            "Error deleting CLO."
        );
    }
}
// =====================================================
// LOAD CLO ATTAINMENT
// =====================================================

async function loadCLOAttainment() {

    const tbody = document.getElementById("cloAttainmentTableBody");
    const headerRow = document.getElementById("cloAttainmentHeaderRow");
    const courseText = document.getElementById("cloAttainmentCourseText");

    if (!tbody || !headerRow) {
        console.log("❌ CLO Attainment HTML elements not found");
        return;
    }

    // ---------- NO COURSE SELECTED ----------
    if (!selectedOfferingId) {

        if (courseText) {
            courseText.textContent =
                "Please select a course offering first.";
        }

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-cell">
                    Please select a course offering first.
                </td>
            </tr>
        `;

        return;
    }

    try {

        console.log(
            "🔵 Loading CLO Attainment for Offering:",
            selectedOfferingId
        );

        // =================================================
        // LOAD CLOs
        // =================================================

        const cloResponse = await fetch(
            `${API}/clo/offering/${selectedOfferingId}`,
            {
                headers: authHeaders()
            }
        );

        if (!cloResponse.ok) {
            throw new Error("Failed to load CLOs");
        }

        const cloData = await cloResponse.json();

        const clos = Array.isArray(cloData)
            ? cloData
            : [];

        console.log("✅ CLOs:", clos);


        // =================================================
        // LOAD STUDENTS
        // =================================================

        const studentResponse = await fetch(
            `${API}/teacher/score-students`,
            {
                headers: authHeaders()
            }
        );

        if (!studentResponse.ok) {
            throw new Error("Failed to load students");
        }

        const studentData = await studentResponse.json();

        const students = Array.isArray(studentData)
            ? studentData.filter(
                student =>
                    String(student.offering_id) ===
                    String(selectedOfferingId)
            )
            : [];

        console.log("✅ CLO Attainment Students:", students);


        // =================================================
        // SELECTED COURSE TEXT
        // =================================================

        if (courseText && selectedOffering) {

            courseText.textContent =
                getOfferingDisplayText(selectedOffering);

        }


        // =================================================
        // BUILD CLO HEADERS
        // =================================================

        headerRow.innerHTML = `
            <th>#</th>
            <th>Student</th>
            <th>Registration No</th>

            ${clos.map(clo => `
                <th>
                    ${escapeHTML(clo.clo_code)}
                    <br>
                    <small>Attainment %</small>
                </th>
            `).join("")}

            <th>Overall</th>
        `;


        // =================================================
        // NO CLOs
        // =================================================

        if (clos.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-cell">
                        No CLOs found for this course offering.
                    </td>
                </tr>
            `;

            return;
        }


        // =================================================
        // NO STUDENTS
        // =================================================

        if (students.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="${3 + clos.length + 1}"
                        class="empty-cell">
                        No students found for this course offering.
                    </td>
                </tr>
            `;

            return;
        }


        // =================================================
        // BUILD STUDENT ROWS
        // =================================================

        tbody.innerHTML = students.map((student, index) => {

            return `
                <tr>

                    <td>
                        ${index + 1}
                    </td>

                    <td>
                        ${escapeHTML(student.student_name || "")}
                    </td>

                    <td>
                        ${escapeHTML(student.registration_no || "")}
                    </td>

                    ${clos.map(clo => `
                        <td>
                            <input
                                type="number"
                                class="clo-attainment-input"
                                min="0"
                                max="100"
                                step="0.01"
                                placeholder="%"
                                data-student-id="${student.student_id}"
                                data-clo-id="${clo.clo_id}"
                            >
                        </td>
                    `).join("")}

                    <td>
                        <strong class="clo-overall">
                            -
                        </strong>
                    </td>

                </tr>
            `;

        }).join("");


        console.log("✅ CLO Attainment table loaded successfully.");

    } catch (error) {

        console.error(
            "❌ CLO ATTAINMENT LOAD ERROR:",
            error
        );

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-cell">
                    Unable to load CLO Attainment.
                </td>
            </tr>
        `;
    }
}
async function loadQuestionCLOOptions() {

    const select =
        document.getElementById("questionCLO");

    if (!select) return;

    select.innerHTML = `
        <option value="">
            Select CLO
        </option>
    `;

    if (!selectedOfferingId) {
        return;
    }

    try {

        const response =
            await fetch(
                `${API}/clo/offering/${selectedOfferingId}`,
                {
                    headers: authHeaders()
                }
            );

        if (!response.ok) {
            throw new Error("Failed to load CLOs");
        }

        const data =
            await response.json();

        if (!Array.isArray(data)) {
            return;
        }

        data.forEach(clo => {

            select.innerHTML += `
                <option value="${clo.clo_id}">
                    ${escapeHTML(
                        clo.clo_code +
                        " - " +
                        clo.course_title
                    )}
                </option>
            `;

        });

    } catch (error) {

        console.error(
            "QUESTION CLO OPTIONS ERROR:",
            error
        );

    }
}
async function createAssessment() {

    /* ==========================================
       SELECTED COURSE OFFERING
    ========================================== */

    const offering_id =
        selectedOfferingId;


    /* ==========================================
       FORM VALUES
    ========================================== */

    const title =
        document.getElementById(
            "assessmentTitle"
        ).value.trim();


    const type =
        document.getElementById(
            "assessmentType"
        ).value;


    const total_marks =
        document.getElementById(
            "assessmentMarks"
        ).value;


    /* ==========================================
       VALIDATION
    ========================================== */

    if (!offering_id) {

        alert(
            "Please select a course offering first."
        );

        return;

    }


    if (
        !title ||
        !type ||
        total_marks === ""
    ) {

        alert(
            "Please fill all assessment fields."
        );

        return;

    }


    if (Number(total_marks) <= 0) {

        alert(
            "Total marks must be greater than 0."
        );

        return;

    }


    /* ==========================================
       CREATE ASSESSMENT
    ========================================== */

    try {

        const response =
            await fetch(
                `${API}/assessment`,
                {
                    method: "POST",

                    headers: authHeaders(),

                    body: JSON.stringify({

                        offering_id:
                            Number(offering_id),

                        title:
                            title,

                        type:
                            type,

                        total_marks:
                            Number(total_marks)

                    })
                }
            );


        const result =
            await response.text();


        alert(result);


        /* ==========================================
           SUCCESS
        ========================================== */

        if (response.ok) {

            clearAssessmentForm();

            await loadAssessments();

            await loadQuestionAssessmentOptions();

        }

    } catch (error) {

        console.error(
            "ASSESSMENT CREATE ERROR:",
            error
        );

        alert(
            "Error connecting to server."
        );

    }

}
function clearAssessmentForm() {

    const title =
        document.getElementById(
            "assessmentTitle"
        );


    const type =
        document.getElementById(
            "assessmentType"
        );


    const marks =
        document.getElementById(
            "assessmentMarks"
        );


    if (title) {

        title.value = "";

    }


    if (type) {

        type.value = "";

    }


    if (marks) {

        marks.value = "";

    }

}
async function loadAssessments() {

    const tbody =
        document.getElementById(
            "assessmentTableBody"
        );

    if (!tbody) return;

    /* =========================================
       CHECK SELECTED COURSE OFFERING
    ========================================= */

    if (!selectedOfferingId) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-cell">
                    Please select a course offering first.
                </td>
            </tr>
        `;

        return;
    }

    try {

        const response =
            await fetch(
                `${API}/assessment/offering/${selectedOfferingId}`,
                {
                    headers: authHeaders()
                }
            );

        if (!response.ok) {

            throw new Error(
                "Assessment loading failed"
            );

        }

        const data =
            await response.json();

        allAssessments =
            Array.isArray(data)
                ? data
                : [];

        /* =========================================
           NO ASSESSMENTS
        ========================================= */

        if (!allAssessments.length) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-cell">
                        No assessments found for this course offering.
                    </td>
                </tr>
            `;

            return;
        }

        /* =========================================
           DISPLAY ASSESSMENTS
        ========================================= */

        tbody.innerHTML =
            allAssessments.map(
                (a, index) => `

                <tr>

                    <td>${index + 1}</td>

                    <td>
                        <strong>
                            ${escapeHTML(
                                a.title || "-"
                            )}
                        </strong>
                    </td>

                    <td>
                        ${escapeHTML(
                            a.type || "-"
                        )}
                    </td>

                    <td>
                        ${a.total_marks || 0}
                    </td>

                    <td>
                        ${escapeHTML(
                            a.course_title || "-"
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            a.semester_name || "-"
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            a.section || "-"
                        )}
                    </td>

                    <td>

                        <button
                            class="action-btn edit-btn"
                            onclick="editAssessment(${a.assessment_id})">

                            <i class="fas fa-edit"></i>

                        </button>

                        <button
                            class="action-btn delete-btn"
                            onclick="deleteAssessment(${a.assessment_id})">

                            <i class="fas fa-trash"></i>

                        </button>

                    </td>

                </tr>

            `
            ).join("");

    } catch (error) {

        console.error(
            "LOAD ASSESSMENTS ERROR:",
            error
        );

        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-cell">
                    Unable to load assessments.
                </td>
            </tr>
        `;

    }

}

async function loadQuestionAssessmentOptions() {

    const select =
        document.getElementById(
            "questionAssessment"
        );

    if (!select) return;

    select.innerHTML = `
        <option value="">
            Select Assessment
        </option>
    `;

    if (!selectedOfferingId) {
        return;
    }

    try {

        const response =
            await fetch(
                `${API}/assessment/offering/${selectedOfferingId}`,
                {
                    headers: authHeaders()
                }
            );

        if (!response.ok) {

            throw new Error(
                "Assessment options loading failed"
            );

        }

        const data =
            await response.json();
console.log("QUESTION ASSESSMENT DATA:", data);
        if (!Array.isArray(data)) {
            return;
        }

        data.forEach(a => {

            const option =
                document.createElement("option");

            option.value =
                a.assessment_id;

            option.textContent =
                `${a.title} - ${a.type}`;

            select.appendChild(option);

        });

    } catch (error) {

        console.error(
            "QUESTION ASSESSMENT OPTIONS ERROR:",
            error
        );

    }

}
/* =====================================================
   EDIT ASSESSMENT
===================================================== */

async function editAssessment(id) {

    try {

        const response =
            await fetch(
                `${API}/assessment/${id}`,
                {
                    headers: authHeaders()
                }
            );


        const assessment =
            await response.json();


        if (!assessment) {

            alert(
                "Assessment not found."
            );

            return;

        }


        const title =
            prompt(
                "Assessment Title:",
                assessment.title
            );


        if (title === null) return;


        const totalMarks =
            prompt(
                "Total Marks:",
                assessment.total_marks
            );


        if (totalMarks === null) return;


        const response2 =
            await fetch(
                `${API}/assessment/${id}`,
                {
                    method: "PUT",

                    headers: authHeaders(),

                    body: JSON.stringify({

                        offering_id:
                            assessment.offering_id,

                        title:
                            title.trim(),

                        type:
                            assessment.type,

                        total_marks:
                            Number(totalMarks)

                    })

                }
            );


        const result =
            await response2.text();


        alert(result);


        if (response2.ok) {

            loadAssessments();

        }

    } catch (error) {

        console.error(error);

        alert(
            "Error updating assessment."
        );

    }

}


/* =====================================================
   DELETE ASSESSMENT
===================================================== */

async function deleteAssessment(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this assessment?"
        );


    if (!confirmDelete) return;


    try {

        const response =
            await fetch(
                `${API}/assessment/${id}`,
                {
                    method: "DELETE",

                    headers: authHeaders()
                }
            );


        const result =
            await response.text();


        alert(result);


        if (response.ok) {

            loadAssessments();

            loadQuestionAssessmentOptions();

        }

    } catch (error) {

        console.error(error);

        alert(
            "Error deleting assessment."
        );

    }

}
async function createQuestion() {

    const assessment_id =
        document.getElementById(
            "questionAssessment"
        ).value;


    const question_text =
        document.getElementById(
            "questionText"
        ).value.trim();


    const total_marks =
        document.getElementById(
            "questionMarks"
        ).value;


    const clo_id =
        document.getElementById(
            "questionCLO"
        ).value;


    /* ==========================================
       BASIC VALIDATION
    ========================================== */

    if (
        !assessment_id ||
        !question_text ||
        !total_marks ||
        !clo_id
    ) {

        alert(
            "Please fill all question fields."
        );

        return;
    }


    /* ==========================================
       QUESTION MARKS VALIDATION
    ========================================== */

    const questionMarks =
        Number(total_marks);


    if (
        Number.isNaN(questionMarks) ||
        questionMarks <= 0
    ) {

        alert(
            "Question marks must be greater than 0."
        );

        return;
    }


    try {

        /* ==========================================
           GET SELECTED ASSESSMENT
        ========================================== */

        const assessmentResponse =
            await fetch(
                `${API}/assessment/${assessment_id}`,
                {
                    headers: authHeaders()
                }
            );


        if (!assessmentResponse.ok) {

            throw new Error(
                "Unable to load assessment."
            );

        }


        const assessment =
            await assessmentResponse.json();


        if (!assessment) {

            alert(
                "Selected assessment was not found."
            );

            return;
        }


        /* ==========================================
           ASSESSMENT TOTAL MARKS
        ========================================== */

        const assessmentTotalMarks =
            Number(
                assessment.total_marks || 0
            );


        /* ==========================================
           GET EXISTING QUESTIONS
           OF THIS ASSESSMENT
        ========================================== */

        const questionResponse =
            await fetch(
                `${API}/question/offering/${selectedOfferingId}`,
                {
                    headers: authHeaders()
                }
            );


        if (!questionResponse.ok) {

            throw new Error(
                "Unable to load existing questions."
            );

        }


        const allOfferingQuestions =
            await questionResponse.json();


        const assessmentQuestions =
            Array.isArray(
                allOfferingQuestions
            )
            ? allOfferingQuestions.filter(
                question =>
                    Number(
                        question.assessment_id
                    ) === Number(
                        assessment_id
                    )
            )
            : [];


        /* ==========================================
           CALCULATE USED MARKS
        ========================================== */

        const usedMarks =
            assessmentQuestions.reduce(
                (total, question) =>
                    total +
                    Number(
                        question.total_marks || 0
                    ),
                0
            );


        /* ==========================================
           CALCULATE REMAINING MARKS
        ========================================== */

        const remainingMarks =
            assessmentTotalMarks -
            usedMarks;


        /* ==========================================
           CHECK ASSESSMENT MARK LIMIT
        ========================================== */

        if (remainingMarks <= 0) {

            alert(
                `Assessment marks are already complete.\n\n` +
                `Assessment Total: ${assessmentTotalMarks}\n` +
                `Questions Total: ${usedMarks}\n\n` +
                `No more questions can be added.`
            );

            return;
        }


        if (
            questionMarks >
            remainingMarks
        ) {

            alert(
                `Question marks exceed the remaining assessment marks.\n\n` +
                `Assessment Total: ${assessmentTotalMarks}\n` +
                `Already Used: ${usedMarks}\n` +
                `Remaining Marks: ${remainingMarks}\n` +
                `Your Question Marks: ${questionMarks}`
            );

            return;
        }


        /* ==========================================
           CREATE QUESTION
        ========================================== */

        const response =
            await fetch(
                `${API}/question`,
                {
                    method: "POST",

                    headers:
                        authHeaders(),

                    body:
                        JSON.stringify({

                            assessment_id,

                            question_text,

                            total_marks:
                                questionMarks,

                            clo_id

                        })
                }
            );


        const result =
            await response.text();


        alert(result);


        /* ==========================================
           SUCCESS
        ========================================== */

        if (response.ok) {

            clearQuestionForm();

            await loadQuestions();

        }


    } catch (error) {

        console.error(
            "QUESTION CREATE ERROR:",
            error
        );

        alert(
            "Error connecting to server."
        );

    }

}
/* =====================================================
   CLEAR QUESTION FORM
===================================================== */

function clearQuestionForm() {

    const assessment =
        document.getElementById(
            "questionAssessment"
        );


    const text =
        document.getElementById(
            "questionText"
        );


    const marks =
        document.getElementById(
            "questionMarks"
        );


    const clo =
        document.getElementById(
            "questionCLO"
        );


    if (assessment) {

        assessment.value = "";

    }


    if (text) {

        text.value = "";

    }


    if (marks) {

        marks.value = "";

    }


    if (clo) {

        clo.value = "";

    }

}


/* =====================================================
   LOAD QUESTIONS
===================================================== */

let allQuestions = [];
async function loadQuestions() {

    const tbody =
        document.getElementById(
            "questionTableBody"
        );

    if (!tbody) return;


    // ==========================================
    // COURSE OFFERING SELECT NAHI HAI
    // ==========================================

    if (!selectedOfferingId) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-cell">
                    Please select a course offering first.
                </td>
            </tr>
        `;

        return;
    }


    try {

        // ==========================================
        // QUESTIONS OF SELECTED COURSE OFFERING
        // ==========================================

        const response =
            await fetch(
                `${API}/question/offering/${selectedOfferingId}`,
                {
                    headers: authHeaders()
                }
            );


        if (!response.ok) {

            throw new Error(
                "Question loading failed"
            );

        }


        const data =
            await response.json();


        allQuestions =
            Array.isArray(data)
                ? data
                : [];


        // ==========================================
        // NO QUESTIONS
        // ==========================================

        if (!allQuestions.length) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-cell">
                        No questions found for this course offering.
                    </td>
                </tr>
            `;

            return;
        }


        // ==========================================
        // DISPLAY QUESTIONS
        // ==========================================

        tbody.innerHTML =
            allQuestions.map(
                (q, index) => `

                <tr>

                    <td>
                        ${index + 1}
                    </td>

                    <td>
                        ${escapeHTML(
                            q.question_text || "-"
                        )}
                    </td>

                    <td>
                        ${q.total_marks || 0}
                    </td>

                    <td>
                        ${escapeHTML(
                            q.assessment_title || "-"
                        )}
                    </td>

                    <td>
                        <strong>
                            ${escapeHTML(
                                q.clo_code || "-"
                            )}
                        </strong>
                    </td>

                    <td>

                        <button
                            class="action-btn edit-btn"
                            onclick="editQuestion(${q.question_id})">

                            <i class="fas fa-edit"></i>

                        </button>


                        <button
                            class="action-btn delete-btn"
                            onclick="deleteQuestion(${q.question_id})">

                            <i class="fas fa-trash"></i>

                        </button>

                    </td>

                </tr>

            `
            ).join("");

    } catch (error) {

        console.error(
            "LOAD QUESTIONS ERROR:",
            error
        );

        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-cell">
                    Unable to load questions.
                </td>
            </tr>
        `;

    }

}

/* =====================================================
   EDIT QUESTION
===================================================== */

async function editQuestion(id) {

    try {

        const response =
            await fetch(
                `${API}/question/${id}`,
                {
                    headers: authHeaders()
                }
            );


        const q =
            await response.json();


        if (!q) {

            alert(
                "Question not found."
            );

            return;

        }


        const questionText =
            prompt(
                "Question:",
                q.question_text
            );


        if (questionText === null) return;


        const marks =
            prompt(
                "Total Marks:",
                q.total_marks
            );


        if (marks === null) return;


        const response2 =
            await fetch(
                `${API}/question/${id}`,
                {
                    method: "PUT",

                    headers: authHeaders(),

                    body: JSON.stringify({

                        assessment_id:
                            q.assessment_id,

                        question_text:
                            questionText.trim(),

                        total_marks:
                            Number(marks),

                        clo_id:
                            q.clo_id

                    })

                }
            );


        const result =
            await response2.text();


        alert(result);


        if (response2.ok) {

            loadQuestions();

        }

    } catch (error) {

        console.error(error);

        alert(
            "Error updating question."
        );

    }

}


/* =====================================================
   DELETE QUESTION
===================================================== */

async function deleteQuestion(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this question?"
        );


    if (!confirmDelete) return;


    try {

        const response =
            await fetch(
                `${API}/question/${id}`,
                {
                    method: "DELETE",

                    headers: authHeaders()
                }
            );


        const result =
            await response.text();


        alert(result);


        if (response.ok) {

            loadQuestions();

        }

    } catch (error) {

        console.error(error);

        alert(
            "Error deleting question."
        );

    }

}

/* =====================================================
   STUDENT SCORE - QUESTION WISE MARKS
   COMBINED SYSTEM
===================================================== */

let studentScoreData = {
    offering_id: null,
    students: [],
    questions: [],
    scores: []
};


/* =====================================================
   LOAD STUDENT SCORES
===================================================== */

async function loadStudentScores() {

    const selectedOffering =
        localStorage.getItem("selectedOfferingId");

    const courseBox =
        document.getElementById(
            "scoreSelectedCourse"
        );

    const structureBox =
        document.getElementById(
            "scoreQuestionStructure"
        );

    const head =
        document.getElementById(
            "studentScoreHeaderRow"
        );

    const body =
        document.getElementById(
            "studentScoreBody"
        );

    const totalsBox =
        document.getElementById(
            "assessmentTotalsContainer"
        );

    const cloBox =
        document.getElementById(
            "studentCLOAttainmentContainer"
        );


    if (!selectedOffering) {

        if (courseBox) {
            courseBox.innerHTML =
                "No course selected";
        }

        if (structureBox) {
            structureBox.innerHTML = `
                <div class="loading-cell">
                    Please select a course offering first.
                </div>
            `;
        }

        if (head) {
            head.innerHTML = `
                <th>#</th>
                <th>Student</th>
                <th>Registration No</th>
                <th>Overall</th>
            `;
        }

        if (body) {
            body.innerHTML = `
                <tr>
                    <td colspan="5"
                        class="loading-cell">
                        Please select a course offering first.
                    </td>
                </tr>
            `;
        }

        if (totalsBox) {
            totalsBox.innerHTML = `
                <div class="loading-cell">
                    Assessment totals will appear here.
                </div>
            `;
        }

        if (cloBox) {
            cloBox.innerHTML = `
                <div class="loading-cell">
                    CLO attainment will be calculated automatically
                    after marks are entered.
                </div>
            `;
        }

        return;
    }


    try {

        if (courseBox) {

            courseBox.innerHTML = `
                <strong>
                    Loading course offering...
                </strong>
            `;

        }


        const response =
            await fetch(
                `${API}/student-score/offering/${selectedOffering}`,
                {
                    headers: authHeaders()
                }
            );


        if (!response.ok) {

            throw new Error(
                "Student score data could not be loaded."
            );

        }


        const data =
            await response.json();


        console.log(
            "STUDENT SCORE DATA:",
            data
        );


        studentScoreData =
            data;


        /*
        =================================================
        COURSE OFFERING INFORMATION
        =================================================
        */

        if (courseBox) {

            const selected =
                JSON.parse(
                    localStorage.getItem(
                        "selectedOffering"
                    ) || "null"
                );


            if (selected) {

                courseBox.innerHTML = `
                    <strong>
                        ${escapeHTML(
                            selected.course_code ||
                            ""
                        )}
                        -
                        ${escapeHTML(
                            selected.course_title ||
                            selected.course_name ||
                            ""
                        )}
                    </strong>

                    <br>

                    <span>
                        Section:
                        ${escapeHTML(
                            selected.section ||
                            "-"
                        )}
                        |
                        Semester:
                        ${escapeHTML(
                            selected.semester_name ||
                            "-"
                        )}
                        |
                        Session:
                        ${escapeHTML(
                            selected.academic_session ||
                            "-"
                        )}
                    </span>
                `;

            } else {

                courseBox.innerHTML =
                    `Offering #${selectedOffering}`;

            }

        }


        /*
        =================================================
        QUESTION STRUCTURE
        =================================================
        */

        renderStudentScoreQuestionStructure();


        /*
        =================================================
        STUDENT SCORE TABLE
        =================================================
        */

        renderStudentScoreTable();


        /*
        =================================================
        ASSESSMENT TOTALS
        =================================================
        */

        calculateAssessmentTotals();


        /*
        =================================================
        CLO ATTAINMENT
        =================================================
        */

        calculateStudentCLOAttainment();


    } catch (error) {

        console.error(
            "Student Score Error:",
            error
        );


        if (courseBox) {

            courseBox.innerHTML =
                "Unable to load course offering.";

        }


        if (structureBox) {

            structureBox.innerHTML = `
                <div class="empty-cell">
                    Unable to load questions.
                </div>
            `;

        }


        if (body) {

            body.innerHTML = `
                <tr>
                    <td colspan="5"
                        class="empty-cell">
                        Unable to load student scores.
                    </td>
                </tr>
            `;

        }

    }

}


/* =====================================================
   RENDER QUESTION STRUCTURE
===================================================== */

function renderStudentScoreQuestionStructure() {

    const container =
        document.getElementById(
            "scoreQuestionStructure"
        );


    if (!container) return;


    const questions =
        studentScoreData.questions || [];


    if (!questions.length) {

        container.innerHTML = `
            <div class="empty-cell">
                No questions found for this course offering.
            </div>
        `;

        return;
    }


    /*
    Group questions by assessment
    */

    const assessments = {};


    questions.forEach(q => {

        const assessmentId =
            q.assessment_id;


        if (!assessments[assessmentId]) {

            assessments[assessmentId] = {

                title:
                    q.assessment_title ||
                    "Assessment",

                type:
                    q.assessment_type ||
                    "",

                questions: []

            };

        }


        assessments[
            assessmentId
        ].questions.push(q);

    });


    let html = "";


    Object.keys(assessments).forEach(
        (assessmentId, index) => {

            const assessment =
                assessments[assessmentId];


            html += `

                <div style="
                    margin-bottom:20px;
                    padding:15px;
                    border:1px solid #ddd;
                    border-radius:8px;
                ">

                    <h3>
                        ${index + 1}.
                        ${escapeHTML(
                            assessment.title
                        )}

                        ${
                            assessment.type
                            ? `(${escapeHTML(
                                assessment.type
                            )})`
                            : ""
                        }
                    </h3>

                    <div style="
                        margin-top:10px;
                    ">
            `;
assessment.questions.forEach(
    (q, questionIndex) => {

        html += `

            <div style="
                padding:8px 0;
                border-bottom:1px solid #eee;
            ">

                <strong>
                    Q${questionIndex + 1}
                </strong>

                -
                ${escapeHTML(
                    q.question_text ||
                    "-"
                )}

                <span>
                    |
                    Total Marks:
                    <strong>
                        ${q.total_marks}
                    </strong>

                    |
                    CLO:
                    <strong>
                        ${escapeHTML(
                            q.clo_code ||
                            "-"
                        )}
                    </strong>
                </span>

            </div>

        `;

    }
);
            html += `
                    </div>
                </div>
            `;

        }
    );


    container.innerHTML = html;

}


/* =====================================================
   RENDER STUDENT SCORE TABLE
===================================================== */

function renderStudentScoreTable() {

    const head =
        document.getElementById(
            "studentScoreHeaderRow"
        );

    const body =
        document.getElementById(
            "studentScoreBody"
        );


    if (!head || !body) return;


    const students =
        studentScoreData.students || [];


    const questions =
        studentScoreData.questions || [];


    if (!students.length) {

        head.innerHTML = `
            <th>#</th>
            <th>Student</th>
            <th>Registration No</th>
            <th>Overall</th>
        `;


        body.innerHTML = `
            <tr>
                <td colspan="5"
                    class="empty-cell">
                    No students found for this course offering.
                </td>
            </tr>
        `;

        return;
    }


    if (!questions.length) {

        head.innerHTML = `
            <th>#</th>
            <th>Student</th>
            <th>Registration No</th>
            <th>Overall</th>
        `;


        body.innerHTML = `
            <tr>
                <td colspan="5"
                    class="empty-cell">
                    No questions found for this course offering.
                </td>
            </tr>
        `;

        return;
    }


    /*
    =================================================
    HEADER
    =================================================
    */

    let headerHTML = `
        <th>#</th>
        <th>Student</th>
        <th>Registration No</th>
    `;

questions.forEach((q, questionIndex) => {

    headerHTML += `

        <th style="
            min-width:160px;
            text-align:center;
        ">

            Q${questionIndex + 1}

            <br>

                <small>
                    ${escapeHTML(
                        q.assessment_title ||
                        "Assessment"
                    )}
                </small>

                <br>

                <small>
                    Max: ${q.total_marks}
                </small>

                <br>

                <small>
                    ${escapeHTML(
                        q.clo_code ||
                        "-"
                    )}
                </small>

            </th>

        `;

    });


    headerHTML += `
        <th
            style="
                min-width:100px;
                text-align:center;
            "
        >
            Overall
        </th>
    `;


    head.innerHTML =
        headerHTML;


    /*
    =================================================
    BODY
    =================================================
    */

    let bodyHTML = "";


    students.forEach(
        (student, studentIndex) => {

            bodyHTML += `

                <tr>

                    <td>
                        ${studentIndex + 1}
                    </td>

                    <td>
                        <strong>
                            ${escapeHTML(
                                student.student_name ||
                                "-"
                            )}
                        </strong>
                    </td>

                    <td>
                        ${escapeHTML(
                            student.registration_no ||
                            "-"
                        )}
                    </td>

            `;


            questions.forEach(q => {

                const existingScore =
                    studentScoreData.scores.find(
                        score =>
                            Number(
                                score.enroll_id
                            ) === Number(
                                student.enrollment_id
                            )
                            &&
                            Number(
                                score.question_id
                            ) === Number(
                                q.question_id
                            )
                    );


                const existingMarks =
                    existingScore
                    ? existingScore.obtained_marks
                    : "";


                bodyHTML += `

                    <td style="
                        text-align:center;
                    ">

                        <input
                            type="number"
                            class="student-score-input"
                            data-enroll-id="${
                                student.enrollment_id
                            }"
                            data-question-id="${
                                q.question_id
                            }"
                            data-total-marks="${
                                q.total_marks
                            }"
                            data-clo-id="${
                                q.clo_id
                            }"
                            value="${
                                existingMarks !== null &&
                                existingMarks !== undefined
                                ? existingMarks
                                : ""
                            }"
                            min="0"
                            max="${
                                q.total_marks
                            }"
                            step="0.01"
                            style="
                                width:90px;
                                padding:7px;
                                text-align:center;
                            "
                            oninput="
                                updateStudentScoreCalculations()
                            "
                        >

                    </td>

                `;

            });


            /*
            Overall column
            */

            bodyHTML += `

                <td
                    id="overall-${student.enrollment_id}"
                    style="
                        text-align:center;
                        font-weight:bold;
                    "
                >
                    0
                </td>

            `;


            bodyHTML += `
                </tr>
            `;

        }
    );


    body.innerHTML =
        bodyHTML;


    /*
    Calculate initial overall values
    */

    updateStudentScoreCalculations();

}


/* =====================================================
   UPDATE CALCULATIONS WHEN MARKS CHANGE
===================================================== */

function updateStudentScoreCalculations() {

    const students =
        studentScoreData.students || [];


    students.forEach(student => {

        const inputs =
            document.querySelectorAll(
                `.student-score-input[data-enroll-id="${student.enrollment_id}"]`
            );


        let obtained = 0;
        let total = 0;


        inputs.forEach(input => {

            const marks =
                Number(
                    input.value || 0
                );


            const maxMarks =
                Number(
                    input.dataset.totalMarks ||
                    0
                );


            obtained += marks;
            total += maxMarks;

        });


        const overallCell =
            document.getElementById(
                `overall-${student.enrollment_id}`
            );


        if (overallCell) {

            overallCell.innerHTML = `
                ${obtained.toFixed(2)}
                /
                ${total.toFixed(2)}
            `;

        }

    });


    calculateAssessmentTotals();

    calculateStudentCLOAttainment();

}


/* =====================================================
   CALCULATE ASSESSMENT TOTALS
===================================================== */

function calculateAssessmentTotals() {

    const container =
        document.getElementById(
            "assessmentTotalsContainer"
        );


    if (!container) return;


    const questions =
        studentScoreData.questions || [];


    const students =
        studentScoreData.students || [];


    if (!questions.length ||
        !students.length) {

        container.innerHTML = `
            <div class="loading-cell">
                Assessment totals will appear here.
            </div>
        `;

        return;
    }


    /*
    Group questions by assessment
    */

    const assessments = {};


    questions.forEach(q => {

        if (!assessments[q.assessment_id]) {

            assessments[q.assessment_id] = {

                title:
                    q.assessment_title ||
                    "Assessment",

                type:
                    q.assessment_type ||
                    "",

                totalMarks: 0,

                questions: []

            };

        }


        assessments[
            q.assessment_id
        ].totalMarks +=
            Number(q.total_marks || 0);


        assessments[
            q.assessment_id
        ].questions.push(q);

    });


    let html = `

        <div class="table-container">

            <table>

                <thead>

                    <tr>

                        <th>Student</th>

    `;


    Object.keys(assessments).forEach(
        assessmentId => {

            const a =
                assessments[assessmentId];


            html += `

                <th>
                    ${escapeHTML(
                        a.title
                    )}

                    <br>

                    <small>
                        Total:
                        ${a.totalMarks}
                    </small>
                </th>

            `;

        }
    );


    html += `

                    </tr>

                </thead>

                <tbody>

    `;


    students.forEach(student => {

        html += `

            <tr>

                <td>
                    <strong>
                        ${escapeHTML(
                            student.student_name ||
                            "-"
                        )}
                    </strong>
                </td>

        `;


        Object.keys(assessments).forEach(
            assessmentId => {

                const assessment =
                    assessments[
                        assessmentId
                    ];


                let obtained = 0;


                assessment.questions.forEach(
                    q => {

                        const input =
                            document.querySelector(
                                `.student-score-input[data-enroll-id="${student.enrollment_id}"][data-question-id="${q.question_id}"]`
                            );


                        if (input) {

                            obtained +=
                                Number(
                                    input.value ||
                                    0
                                );

                        }

                    }
                );


                html += `

                    <td>
                        <strong>
                            ${obtained.toFixed(2)}
                        </strong>

                        /
                        ${assessment.totalMarks}
                    </td>

                `;

            }
        );


        html += `
            </tr>
        `;

    });


    html += `

                </tbody>

            </table>

        </div>

    `;


    container.innerHTML =
        html;

}


/* =====================================================
   AUTOMATIC STUDENT CLO ATTAINMENT
===================================================== */

function calculateStudentCLOAttainment() {

    const container =
        document.getElementById(
            "studentCLOAttainmentContainer"
        );


    if (!container) return;


    const students =
        studentScoreData.students || [];


    const questions =
        studentScoreData.questions || [];


    if (!students.length ||
        !questions.length) {

        container.innerHTML = `
            <div class="loading-cell">
                CLO attainment will be calculated automatically
                after marks are entered.
            </div>
        `;

        return;
    }


    /*
    =================================================
    UNIQUE CLOs
    =================================================
    */

    const clos = {};


    questions.forEach(q => {

        const cloId =
            q.clo_id;


        if (!clos[cloId]) {

            clos[cloId] = {

                clo_id:
                    cloId,

                clo_code:
                    q.clo_code ||
                    "-",

                clo_description:
                    q.clo_description ||
                    "",

                totalMarks: 0,

                questions: []

            };

        }


        clos[cloId].totalMarks +=
            Number(
                q.total_marks || 0
            );


        clos[cloId].questions.push(q);

    });


    /*
    =================================================
    TABLE
    =================================================
    */

    let html = `

        <div class="table-container">

            <table>

                <thead>

                    <tr>

                        <th>Student</th>

    `;


    Object.keys(clos).forEach(
        cloId => {

            const clo =
                clos[cloId];


            html += `

                <th>

                    ${escapeHTML(
                        clo.clo_code
                    )}

                    <br>

                    <small>
                        Total:
                        ${clo.totalMarks}
                    </small>

                </th>

            `;

        }
    );


    html += `

                    </tr>

                </thead>

                <tbody>

    `;


    students.forEach(student => {

        html += `

            <tr>

                <td>
                    <strong>
                        ${escapeHTML(
                            student.student_name ||
                            "-"
                        )}
                    </strong>

                    <br>

                    <small>
                        ${escapeHTML(
                            student.registration_no ||
                            "-"
                        )}
                    </small>
                </td>

        `;


        Object.keys(clos).forEach(
            cloId => {

                const clo =
                    clos[cloId];


                let obtained = 0;


                clo.questions.forEach(
                    q => {

                        const input =
                            document.querySelector(
                                `.student-score-input[data-enroll-id="${student.enrollment_id}"][data-question-id="${q.question_id}"]`
                            );


                        if (input) {

                            obtained +=
                                Number(
                                    input.value ||
                                    0
                                );

                        }

                    }
                );


                const percentage =
                    clo.totalMarks > 0
                    ? (
                        obtained /
                        clo.totalMarks
                    ) * 100
                    : 0;


                html += `

                    <td>

                        <strong>
                            ${obtained.toFixed(2)}
                            /
                            ${clo.totalMarks}
                        </strong>

                        <br>

                        <span class="percentage">
                            ${percentage.toFixed(2)}%
                        </span>

                    </td>

                `;

            }
        );


        html += `
            </tr>
        `;

    });


    html += `

                </tbody>

            </table>

        </div>

    `;


    container.innerHTML =
        html;

}

async function saveAllStudentScores() {

    const inputs =
        document.querySelectorAll(
            ".student-score-input"
        );


    if (!inputs.length) {

        alert(
            "There are no question marks to save."
        );

        return;
    }


    /*
    =================================================
    STEP 1
    VALIDATE ALL MARKS BEFORE SAVING ANYTHING
    =================================================
    */

    for (const input of inputs) {

        const question_id =
            input.dataset.questionId;


        const total_marks =
            Number(
                input.dataset.totalMarks || 0
            );


        const value =
            input.value.trim();


        /*
        Blank means no marks entered.
        */

        if (value === "") {
            continue;
        }


        const obtained_marks =
            Number(value);


        /*
        INVALID MARKS
        */

        if (
            Number.isNaN(obtained_marks) ||
            obtained_marks < 0 ||
            obtained_marks > total_marks
        ) {

            alert(
                `Invalid marks for Q${question_id}.\n\n` +
                `Maximum marks: ${total_marks}\n` +
                `Entered marks: ${value}\n\n` +
                `Please correct the marks before saving.`
            );


            input.focus();


            /*
            IMPORTANT:
            Stop the complete save process.
            No POST/PUT request will be sent.
            */

            return;
        }

    }


    /*
    =================================================
    STEP 2
    ALL MARKS ARE VALID
    NOW START SAVE / UPDATE
    =================================================
    */

    let saveCount = 0;
    let updateCount = 0;
    let errorCount = 0;


    for (const input of inputs) {

        const enroll_id =
            input.dataset.enrollId;


        const question_id =
            input.dataset.questionId;


        const value =
            input.value.trim();


        /*
        Blank means no marks entered.
        Do not create/update a database record.
        */

        if (value === "") {
            continue;
        }


        const obtained_marks =
            Number(value);


        /*
        FIND EXISTING SCORE
        */

        const existingScore =
            studentScoreData.scores.find(
                score =>
                    Number(
                        score.enroll_id
                    ) === Number(
                        enroll_id
                    )
                    &&
                    Number(
                        score.question_id
                    ) === Number(
                        question_id
                    )
            );


        try {

            /*
            =================================================
            UPDATE EXISTING SCORE
            =================================================
            */

            if (existingScore) {

                const response =
                    await fetch(
                        `${API}/student-score/${existingScore.score_id}`,
                        {
                            method: "PUT",

                            headers:
                                authHeaders(),

                            body:
                                JSON.stringify({

                                    enroll_id:
                                        Number(
                                            enroll_id
                                        ),

                                    question_id:
                                        Number(
                                            question_id
                                        ),

                                    obtained_marks:
                                        obtained_marks

                                })
                        }
                    );


                if (!response.ok) {

                    console.error(
                        "Update failed:",
                        await response.text()
                    );

                    errorCount++;

                    continue;
                }


                updateCount++;

            }


            /*
            =================================================
            CREATE NEW SCORE
            =================================================
            */

            else {

                const response =
                    await fetch(
                        `${API}/student-score`,
                        {
                            method: "POST",

                            headers:
                                authHeaders(),

                            body:
                                JSON.stringify({

                                    enroll_id:
                                        Number(
                                            enroll_id
                                        ),

                                    question_id:
                                        Number(
                                            question_id
                                        ),

                                    obtained_marks:
                                        obtained_marks

                                })
                        }
                    );


                if (!response.ok) {

                    console.error(
                        "Create failed:",
                        await response.text()
                    );

                    errorCount++;

                    continue;
                }


                saveCount++;

            }

        } catch (error) {

            console.error(
                "Score save error:",
                error
            );

            errorCount++;

        }

    }


    /*
    =================================================
    RESULT
    =================================================
    */

    if (errorCount === 0) {

        alert(
            `Marks saved successfully.\n\n` +
            `New: ${saveCount}\n` +
            `Updated: ${updateCount}`
        );

    } else {

        alert(
            `Marks saving completed with some errors.\n\n` +
            `New: ${saveCount}\n` +
            `Updated: ${updateCount}\n` +
            `Errors: ${errorCount}`
        );

    }


    /*
    =================================================
    RELOAD DATA
    =================================================
    */

    await loadStudentScores();

}

/* =====================================================
   AUTO LOAD SCORE WHEN SCORE SECTION OPENS
===================================================== */

function loadStudentScoreSection() {

    const selectedOfferingId =
        localStorage.getItem(
            "selectedOfferingId"
        );


    if (!selectedOfferingId) {

        console.log(
            "No selected offering."
        );

        return;
    }


    loadStudentScores();

}

/* =====================================================
   CLO ATTAINMENT REPORT
===================================================== */

async function loadCLOAttainmentReport() {

    const container =
        document.getElementById(
            "reportContainer"
        );


    if (!container) {

        console.error(
            "reportContainer not found."
        );

        return;

    }


    container.innerHTML = `
        <div class="empty-report">
            Loading CLO attainment report...
        </div>
    `;


    try {

        const response =
            await fetch(
                `${API}/clo-attainment-report`,
                {
                    headers: authHeaders()
                }
            );


        if (!response.ok) {

            throw new Error(
                "CLO report failed"
            );

        }


        const data =
            await response.json();


        if (
            !Array.isArray(data) ||
            !data.length
        ) {

            container.innerHTML = `
                <div class="empty-report">
                    <i class="fas fa-chart-line"></i>

                    <p>
                        No CLO attainment data available.
                    </p>
                </div>
            `;

            return;

        }


        container.innerHTML = `

            <div class="table-container">

                <table>

                    <thead>

                        <tr>

                            <th>Student</th>

                            <th>Course</th>

                            <th>CLO</th>

                            <th>Total Marks</th>

                            <th>Obtained Marks</th>

                            <th>Attainment</th>

                        </tr>

                    </thead>


                    <tbody>

                        ${data.map(row => `

                            <tr>

                                <td>
                                    ${escapeHTML(
                                        row.student_name || "-"
                                    )}
                                </td>

                                <td>
                                    ${escapeHTML(
                                        row.course_title || "-"
                                    )}
                                </td>

                                <td>
                                    ${escapeHTML(
                                        row.clo_code || "-"
                                    )}
                                </td>

                                <td>
                                    ${row.total_marks || 0}
                                </td>

                                <td>
                                    ${row.obtained_marks || 0}
                                </td>

                                <td class="percentage">

                                    ${Number(
                                        row.calculated_attainment || 0
                                    ).toFixed(2)}%

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

        `;

    } catch (error) {

        console.error(error);

        container.innerHTML = `
            <div class="empty-report">
                Unable to load CLO attainment report.
            </div>
        `;

    }

}


/* =====================================================
   COURSE ATTAINMENT REPORT
===================================================== */

async function loadCourseAttainmentReport() {

    const container =
        document.getElementById(
            "reportContainer"
        );


    if (!container) {

        return;

    }


    container.innerHTML = `
        <div class="empty-report">
            Loading course attainment report...
        </div>
    `;


    try {

        const response =
            await fetch(
                `${API}/course-attainment-report`,
                {
                    headers: authHeaders()
                }
            );


        if (!response.ok) {

            throw new Error(
                "Course report failed"
            );

        }


        const data =
            await response.json();


        if (
            !Array.isArray(data) ||
            !data.length
        ) {

            container.innerHTML = `
                <div class="empty-report">

                    <i class="fas fa-chart-bar"></i>

                    <p>
                        No course attainment data available.
                    </p>

                </div>
            `;

            return;

        }


        container.innerHTML = `

            <div class="table-container">

                <table>

                    <thead>

                        <tr>

                            <th>Course</th>

                            <th>Total Marks</th>

                            <th>Obtained Marks</th>

                            <th>Course Attainment</th>

                        </tr>

                    </thead>


                    <tbody>

                        ${data.map(row => `

                            <tr>

                                <td>
                                    ${escapeHTML(
                                        row.course_title || "-"
                                    )}
                                </td>

                                <td>
                                    ${row.total_marks || 0}
                                </td>

                                <td>
                                    ${row.obtained_marks || 0}
                                </td>

                                <td class="percentage">

                                    ${Number(
                                        row.course_attainment || 0
                                    ).toFixed(2)}%

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

        `;

    } catch (error) {

        console.error(error);

        container.innerHTML = `
            <div class="empty-report">
                Unable to load course attainment report.
            </div>
        `;

    }

}


/* =====================================================
   STUDENT CLO REPORT
===================================================== */

async function openStudentCLOReport() {

    let studentId =
        prompt(
            "Enter Student ID:"
        );


    if (studentId === null) return;


    studentId =
        studentId.trim();


    let courseId =
        prompt(
            "Enter Course ID:"
        );


    if (courseId === null) return;


    courseId =
        courseId.trim();


    if (
        !studentId ||
        !courseId
    ) {

        alert(
            "Student ID and Course ID are required."
        );

        return;

    }


    const container =
        document.getElementById(
            "reportContainer"
        );


    if (!container) return;


    container.innerHTML = `
        <div class="empty-report">
            Loading student CLO report...
        </div>
    `;


    try {

        const response =
            await fetch(
                `${API}/student-clo-report/${studentId}/${courseId}`,
                {
                    headers: authHeaders()
                }
            );


        if (!response.ok) {

            throw new Error(
                "Student CLO report failed"
            );

        }


        const data =
            await response.json();


        if (
            !Array.isArray(data) ||
            !data.length
        ) {

            container.innerHTML = `
                <div class="empty-report">

                    <i class="fas fa-user-graduate"></i>

                    <p>
                        No CLO report found for this student/course.
                    </p>

                </div>
            `;

            return;

        }


        container.innerHTML = `

            <div class="table-container">

                <table>

                    <thead>

                        <tr>

                            <th>Student</th>

                            <th>CLO</th>

                            <th>Description</th>

                            <th>Total Marks</th>

                            <th>Obtained Marks</th>

                            <th>Attainment</th>

                        </tr>

                    </thead>


                    <tbody>

                        ${data.map(row => `

                            <tr>

                                <td>
                                    ${escapeHTML(
                                        row.student_name || "-"
                                    )}
                                </td>

                                <td>
                                    ${escapeHTML(
                                        row.clo_code || "-"
                                    )}
                                </td>

                                <td>
                                    ${escapeHTML(
                                        row.clo_description || "-"
                                    )}
                                </td>

                                <td>
                                    ${row.total_marks || 0}
                                </td>

                                <td>
                                    ${row.obtained_marks || 0}
                                </td>

                                <td class="percentage">

                                    ${Number(
                                        row.attainment_percentage || 0
                                    ).toFixed(2)}%

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

        `;

    } catch (error) {

        console.error(error);

        container.innerHTML = `
            <div class="empty-report">
                Unable to load student CLO report.
            </div>
        `;

    }

}


/* =====================================================
   HTML SAFETY
===================================================== */

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}
