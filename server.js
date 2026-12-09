
process.on('uncaughtException', (err) => {
    console.log('CRASH HUA: ', err);
});
const cors = require("cors");
const express = require('express');
const app = express();
const db = require('./db');
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const authMiddleware = require("./middleware/authMiddleware.js");
const checkRole = require("./middleware/roleMiddleware");

app.use(express.json());
app.use(cors());
app.use(express.static("frontened"));

/* ================= HOME ROUTE ================= */
app.get('/', (req, res) => {
    res.send('Hello OBE System');
});

/* ================= DEPARTMENT CRUD ================= */

/* ➤ CREATE Department */
app.post('/department',authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req, res) => {
    const { dept_name } = req.body;

    const sql = "INSERT INTO Department (dept_name) VALUES (?)";

    db.query(sql, [dept_name], (err) => {
        if (err) {
            console.log(err);
            res.send("❌ Error adding department");
        } else {
            res.send("✅ Department added successfully");
        }
    });
});

/* ➤ READ All Departments */
app.get('/department',authMiddleware, checkRole(["admin", "teacher", "student","super_admin"]), (req, res) => {
    const sql = "SELECT * FROM Department";

    db.query(sql, (err, results) => {
        if (err) {
            res.send("❌ Error fetching departments");
        } else {
            res.send(results);
        }
    });
});

/* ➤ UPDATE Department */
app.put('/department/:id',authMiddleware,checkRole(["admin","super_admin", "teacher"]), (req, res) => {
    const { id } = req.params;
    const { dept_name } = req.body;

    const sql = "UPDATE Department SET dept_name=? WHERE dept_id=?";

    db.query(sql, [dept_name, id], (err) => {
        if (err) {
            console.log(err);
            res.send("❌ Error updating department");
        } else {
            res.send("✅ Department updated successfully");
        }
    });
});

/* ➤ DELETE Department */
app.delete('/department/:id',authMiddleware,checkRole(["admin","super_admin", "teacher"]), (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM Department WHERE dept_id=?";

    db.query(sql, [id], (err) => {
        if (err) {
            console.log(err);
            res.send("❌ Error deleting department");
        } else {
            res.send("✅ Department deleted successfully");
        }
    });
});
// login
 app.post('/login', async (req, res) => {
    const { email, password } = req.body;
const sql = `
SELECT
    u.*,
    COALESCE(a.dept_id, t.dept_id) AS dept_id
FROM User u
LEFT JOIN Admin a
    ON u.user_id = a.user_id
LEFT JOIN Teacher t
    ON u.user_id = t.user_id
WHERE u.email = ?
`;
    db.query(sql, [email], async (err, result) => {

        if (err) {
            return res.status(500).json({ message: "Server Error" });
        }

        if (result.length === 0) {
            return res.status(401).json({ message: "Invalid email" });
        }

        const user = result[0];

        let isMatch = false;

        if (!user.password.startsWith("$2b$")) {
            isMatch = (password === user.password);
        } else {
            isMatch = await bcrypt.compare(password, user.password);
        }

        if (!isMatch) {
            return res.status(401).json({ message: "Wrong password" });
        }
const token = jwt.sign(
{
    id: user.user_id,
    role: user.role,
    dept_id: user.dept_id || null
},
"secretkey",
{
    expiresIn: "2h"
}
);

        res.json({
            message: "Login successful",
            token,
    role: user.role
        });
    });
});
// ================= USER CREATE =================
app.post('/user', authMiddleware, checkRole(["admin", "super_admin", "teacher"]), async (req, res) => {

    const { name, email, password, role } = req.body;

    // User Management se sirf Admin aur Super Admin create honge
    if (role !== "admin" && role !== "super_admin") {
        return res.status(400).json({
            message: "Only Admin or Super Admin users can be created from User Management."
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = "INSERT INTO User (name, email, password, role) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, email, hashedPassword, role], (err) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                message: "Error creating user"
            });
        }

        res.json({
            message: role === "super_admin"
                ? "Super Admin created successfully"
                : "Admin user created successfully"
        });
    });
});
// ================= GET ALL USERS =================
app.get('/user',authMiddleware, checkRole(["admin", "teacher", "student","super_admin"]),(req, res) => {
    const sql = "SELECT * FROM User";

    db.query(sql, (err, results) => {
        if (err) {
            res.send("❌ Error fetching users");
        } else {
            res.send(results);
        }
    });
});


// ================= GET SINGLE USER =================
app.get('/user/:id',authMiddleware,checkRole(["admin","super_admin", "teacher"]), (req, res) => {
    const { id } = req.params;

    const sql = "SELECT * FROM User WHERE user_id=?";

    db.query(sql, [id], (err, results) => {
        if (err) {
            res.send("❌ Error fetching user");
        } else {
            res.send(results);
        }
    });
});
// ================= UPDATE USER =================
app.put('/user/:id', authMiddleware, checkRole(["admin", "super_admin", "teacher"]), async (req, res) => {

    const { id } = req.params;
    const { name, email, password, role, status } = req.body;

    try {

        // Pehle existing user ka data le lo
        const getSql = "SELECT * FROM User WHERE user_id=?";

        db.query(getSql, [id], async (err, results) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    message: "Error fetching existing user"
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            const oldUser = results[0];

            // Agar koi field frontend se nahi ayi
            // to purani value hi maintain hogi
            const updatedName = name ?? oldUser.name;
            const updatedEmail = email ?? oldUser.email;
            const updatedRole = role ?? oldUser.role;
            const updatedStatus = status ?? oldUser.status ?? "active";

            let updatedPassword = oldUser.password;

            // Password sirf tab change hoga jab naya password diya ho
            if (password && password.trim() !== "") {
                updatedPassword = await bcrypt.hash(password, 10);
            }

            const updateSql = `
                UPDATE User
                SET name=?,
                    email=?,
                    password=?,
                    role=?,
                    status=?
                WHERE user_id=?
            `;

            db.query(
                updateSql,
                [
                    updatedName,
                    updatedEmail,
                    updatedPassword,
                    updatedRole,
                    updatedStatus,
                    id
                ],
                (err) => {

                    if (err) {
                        console.log(err);
                        return res.status(500).json({
                            message: "Error updating user"
                        });
                    }

                    res.json({
                        message: "User updated successfully"
                    });
                }
            );
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });
    }
});

// ================= DELETE USER =================
app.delete('/user/:id',authMiddleware,checkRole(["admin","super_admin", "teacher"]), (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM User WHERE user_id=?";

    db.query(sql, [id], (err) => {
        if (err) {
            console.log(err);
            res.send("❌ Error deleting user");
        } else {
            res.send("✅ User deleted successfully");
        }
    });
});

/* =====================================================
   PROGRAM CRUD APIs
===================================================== */

// ================= CREATE PROGRAM =================
app.post(
    '/program',
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        const {
            program_name,
            dept_id,
            total_semesters
        } = req.body;

        if (
            !program_name ||
            !dept_id ||
            ![4, 8].includes(Number(total_semesters))
        ) {
            return res.status(400).send(
                "Program name, department and total semesters (4 or 8) are required."
            );
        }

        const sql = `
            INSERT INTO Program
                (program_name, dept_id, total_semesters)
            VALUES (?, ?, ?)
        `;

        db.query(
            sql,
            [program_name, dept_id, Number(total_semesters)],
            (err) => {
                if (err) {
                    console.log("CREATE PROGRAM ERROR:", err);
                    return res.status(500).send(
                        "❌ Error creating program"
                    );
                }

                res.send("✅ Program created successfully");
            }
        );
    }
);


// ================= GET ALL PROGRAMS =================
app.get(
    '/program',
    authMiddleware,
    checkRole(["admin", "teacher", "student", "super_admin"]),
    (req, res) => {

        const sql = `
            SELECT
                Program.program_id,
                Program.program_name,
                Program.dept_id,
                Program.total_semesters,
                Department.dept_name
            FROM Program
            INNER JOIN Department
                ON Program.dept_id = Department.dept_id
            ORDER BY Program.program_id
        `;

        db.query(sql, (err, results) => {
            if (err) {
                console.log("GET PROGRAMS ERROR:", err);
                return res.status(500).send(
                    "❌ Error fetching programs"
                );
            }

            res.json(results);
        });
    }
);


// ================= GET SINGLE PROGRAM =================
app.get(
    '/program/:id',
    authMiddleware,
    checkRole(["admin", "teacher", "student", "super_admin"]),
    (req, res) => {

        const { id } = req.params;

        const sql = `
            SELECT *
            FROM Program
            WHERE program_id = ?
        `;

        db.query(sql, [id], (err, results) => {
            if (err) {
                console.log("GET SINGLE PROGRAM ERROR:", err);
                return res.status(500).send(
                    "❌ Error fetching program"
                );
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Program not found"
                });
            }

            res.json(results[0]);
        });
    }
);


// ================= UPDATE PROGRAM =================
app.put(
    '/program/:id',
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        const { id } = req.params;

        const {
            program_name,
            dept_id,
            total_semesters
        } = req.body;

        if (
            !program_name ||
            !dept_id ||
            ![4, 8].includes(Number(total_semesters))
        ) {
            return res.status(400).send(
                "Program name, department and total semesters (4 or 8) are required."
            );
        }

        const sql = `
            UPDATE Program
            SET
                program_name = ?,
                dept_id = ?,
                total_semesters = ?
            WHERE program_id = ?
        `;

        db.query(
            sql,
            [
                program_name,
                dept_id,
                Number(total_semesters),
                id
            ],
            (err, result) => {
                if (err) {
                    console.log("UPDATE PROGRAM ERROR:", err);
                    return res.status(500).send(
                        "❌ Error updating program"
                    );
                }

                if (result.affectedRows === 0) {
                    return res.status(404).send(
                        "❌ Program not found"
                    );
                }

                res.send("✅ Program updated successfully");
            }
        );
    }
);


// ================= DELETE PROGRAM =================
app.delete(
    '/program/:id',
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        const { id } = req.params;

        const sql = `
            DELETE FROM Program
            WHERE program_id = ?
        `;

        db.query(sql, [id], (err, result) => {
            if (err) {
                console.log("DELETE PROGRAM ERROR:", err);
                return res.status(500).send(
                    "❌ Error deleting program"
                );
            }

            if (result.affectedRows === 0) {
                return res.status(404).send(
                    "❌ Program not found"
                );
            }

            res.send("✅ Program deleted successfully");
        });
    }
);

// ================= CREATE ADMIN =================
app.post('/admin', authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req, res) => {

const { name, email, dept_id } = req.body;

// 1️⃣ email se user find karo
const findUser = "SELECT user_id FROM User WHERE email=?";

db.query(findUser, [email], (err, result) => {

if(err){
console.log(err);
return res.send("❌ Error finding user");
}

if(result.length === 0){
return res.send("❌ User not found. first create user-id frpm user mangement");
}

const user_id = result[0].user_id;

// 2️⃣ admin insert karo
const sql = `
INSERT INTO Admin (user_id, name, email, dept_id)
VALUES (?, ?, ?, ?)
`;

db.query(sql, [user_id, name, email, dept_id], (err) => {

if(err){
console.log(err);
return res.send("❌ Error creating admin");
}

res.send("✅ Admin created successfully");
});

});

});
// =====================================================
// SEMESTER DMC
// =====================================================
app.get('/semester-dmc/:student_id/:semester_id',authMiddleware,checkRole(["admin","super_admin"]),async(req,res)=>{
try{
const studentId=req.params.student_id;
const semesterId=req.params.semester_id;
const userId=req.user.id;

let departmentId=null;

if(req.user.role!=="super_admin"){
const [adminRows]=await db.promise().query(
"SELECT dept_id FROM Admin WHERE user_id=?",
[userId]
);

if(adminRows.length===0){
return res.status(404).json({message:"Admin department not found"});
}

departmentId=adminRows[0].dept_id;
}

let studentSql=`
SELECT
s.student_id,
s.name,
s.roll_no,
s.registration_no,
s.program_id,
p.program_name,
p.dept_id,
d.dept_name
FROM Student s
INNER JOIN Program p ON s.program_id=p.program_id
LEFT JOIN Department d ON p.dept_id=d.dept_id
WHERE s.student_id=?
`;

let studentParams=[studentId];

if(departmentId!==null){
studentSql+=" AND p.dept_id=?";
studentParams.push(departmentId);
}

const [studentRows]=await db.promise().query(studentSql,studentParams);

if(studentRows.length===0){
return res.status(403).json({
message:"Student does not belong to your department"
});
}

const student=studentRows[0];

const [semesterRows]=await db.promise().query(`
SELECT
semester_id,
semester_name,
academic_session
FROM Semester
WHERE semester_id=?
`,[semesterId]);

if(semesterRows.length===0){
return res.status(404).json({
message:"Semester not found"
});
}

const semester=semesterRows[0];

const [courses]=await db.promise().query(`
SELECT
co.offering_id,
c.course_id,
c.course_code,
c.title AS course_title,
c.credit_hours,
COALESCE(SUM(q.total_marks),0) AS total_marks,
COALESCE(SUM(ss.obtained_marks),0) AS obtained_marks
FROM Enrollment e
INNER JOIN Course_Offering co
ON e.offering_id=co.offering_id
INNER JOIN Course c
ON co.course_id=c.course_id
LEFT JOIN Assessment a
ON a.offering_id=co.offering_id
LEFT JOIN Question q
ON q.assessment_id=a.assessment_id
LEFT JOIN Student_Score ss
ON ss.enroll_id=e.enrollment_id
AND ss.question_id=q.question_id
WHERE e.student_id=?
AND co.semester_id=?
GROUP BY
co.offering_id,
c.course_id,
c.course_code,
c.title,
c.credit_hours
ORDER BY c.course_code
`,[studentId,semesterId]);

function getLetterGrade(percentage){
if(percentage>=90)return"A+";
if(percentage>=80)return"A";
if(percentage>=72.5)return"B+";
if(percentage>=65)return"B";
if(percentage>=50)return"C";
return"F";
}

function getGradePoint(percentage){
if(percentage>=90)return 4.00;
if(percentage>=80)return 4.00;
if(percentage>=72.5)return 3.50;
if(percentage>=65)return 3.00;
if(percentage>=50)return 2.00;
return 0.00;
}

function getCumulativeLetterGrade(cgpa){
if(cgpa>=4.00)return"A+";
if(cgpa>=3.60)return"A";
if(cgpa>=3.20)return"B+";
if(cgpa>=3.00)return"B";
if(cgpa>=2.00)return"C";
return"F";
}

let semesterGrandTotal=0;
let semesterObtained=0;
let totalCreditHours=0;
let totalQualityPoints=0;

const resultCourses=courses.map(course=>{
const totalMarks=Number(course.total_marks)||0;
const obtainedMarks=Number(course.obtained_marks)||0;
const creditHours=Number(course.credit_hours)||0;

const percentage=totalMarks>0
?Number(((obtainedMarks/totalMarks)*100).toFixed(1))
:0;

const letterGrade=getLetterGrade(percentage);
const gradePoint=getGradePoint(percentage);
const qualityPoints=gradePoint*creditHours;

semesterGrandTotal+=totalMarks;
semesterObtained+=obtainedMarks;
totalCreditHours+=creditHours;
totalQualityPoints+=qualityPoints;

return{
course_code:course.course_code,
course_title:course.course_title,
credit_hours:creditHours,
total_marks:totalMarks,
obtained_marks:obtainedMarks,
percentage:percentage,
grade_point:gradePoint,
letter_grade:letterGrade
};
});

const gpa=totalCreditHours>0
?Number((totalQualityPoints/totalCreditHours).toFixed(2))
:0;

const semesterPercentage=semesterGrandTotal>0
?Number(((semesterObtained/semesterGrandTotal)*100).toFixed(1))
:0;

const semesterLetterGrade=getLetterGrade(semesterPercentage);

const [cgpaRows]=await db.promise().query(`
SELECT
SUM(x.credit_hours*x.grade_point) AS quality_points,
SUM(x.credit_hours) AS credit_hours
FROM(
SELECT
c.course_id,
c.credit_hours,
CASE
WHEN (SUM(ss.obtained_marks)/NULLIF(SUM(q.total_marks),0))*100>=90 THEN 4.00
WHEN (SUM(ss.obtained_marks)/NULLIF(SUM(q.total_marks),0))*100>=80 THEN 4.00
WHEN (SUM(ss.obtained_marks)/NULLIF(SUM(q.total_marks),0))*100>=72.5 THEN 3.50
WHEN (SUM(ss.obtained_marks)/NULLIF(SUM(q.total_marks),0))*100>=65 THEN 3.00
WHEN (SUM(ss.obtained_marks)/NULLIF(SUM(q.total_marks),0))*100>=50 THEN 2.00
ELSE 0.00
END AS grade_point
FROM Enrollment e
INNER JOIN Course_Offering co
ON e.offering_id=co.offering_id
INNER JOIN Course c
ON co.course_id=c.course_id
INNER JOIN Assessment a
ON a.offering_id=co.offering_id
INNER JOIN Question q
ON q.assessment_id=a.assessment_id
LEFT JOIN Student_Score ss
ON ss.enroll_id=e.enrollment_id
AND ss.question_id=q.question_id
WHERE e.student_id=?
AND co.semester_id<=?
GROUP BY
e.enrollment_id,
c.course_id,
c.credit_hours
)x
`,[studentId,semesterId]);

const cgpaData=cgpaRows[0]||{};
const cumulativeCredits=Number(cgpaData.credit_hours)||0;
const cumulativeQualityPoints=Number(cgpaData.quality_points)||0;

const cgpa=cumulativeCredits>0
?Number((cumulativeQualityPoints/cumulativeCredits).toFixed(2))
:0;

const cumulativeLetterGrade=getCumulativeLetterGrade(cgpa);

const hasFailed=resultCourses.some(course=>course.letter_grade==="F");

const remarks=hasFailed?"Failed":"Promoted";

return res.json({
student:{
student_id:student.student_id,
name:student.name,
roll_no:student.roll_no,
registration_no:student.registration_no,
father_name:"—",
program:student.program_name,
program_id:student.program_id,
department:student.dept_name,
department_id:student.dept_id
},
semester:{
semester_id:semester.semester_id,
semester_name:semester.semester_name,
academic_session:semester.academic_session
},
courses:resultCourses,
summary:{
semester_grand_total:semesterGrandTotal,
semester_marks_obtained:semesterObtained,
semester_percentage:semesterPercentage,
gpa:gpa,
letter_grade:semesterLetterGrade,
cgpa:cgpa,
cumulative_letter_grade:cumulativeLetterGrade,
remarks:remarks
}
});

}catch(error){
console.error("❌ SEMESTER DMC ERROR:",error);
return res.status(500).json({
message:"Error generating Semester DMC",
error:error.message
});
}
});
// =====================================================
// FINAL DMC / FINAL TRANSCRIPT
// =====================================================

app.get(
    "/final-dmc/:studentId",
    authMiddleware,
    checkRole(["admin", "super_admin"]),
    async (req, res) => {

        const studentId = req.params.studentId;

        try {

            // -------------------------------------------------
            // 1. STUDENT INFORMATION
            // -------------------------------------------------

            const [studentRows] = await db.promise().query(
                `
                SELECT
                    s.student_id,
                    s.registration_no,
                    s.roll_no,
                    u.name AS student_name,
                    p.program_name,
                    d.department_name
                FROM Student s
                JOIN User u
                    ON s.user_id = u.user_id
                LEFT JOIN Enrollment e
                    ON s.student_id = e.student_id
                LEFT JOIN Course_Offering co
                    ON e.offering_id = co.offering_id
                LEFT JOIN Program_Course pc
                    ON co.course_id = pc.course_id
                LEFT JOIN Program p
                    ON pc.program_id = p.program_id
                LEFT JOIN Department d
                    ON p.dept_id = d.dept_id
                WHERE s.student_id = ?
                LIMIT 1
                `,
                [studentId]
            );

            if (studentRows.length === 0) {

                return res.status(404).json({
                    message: "Student not found"
                });

            }

            const student = studentRows[0];

            // -------------------------------------------------
            // 2. GET ALL SEMESTERS OF THIS STUDENT
            // -------------------------------------------------

            const [semesterRows] = await db.promise().query(
                `
                SELECT DISTINCT
                    sem.semester_id,
                    sem.semester_name,
                    sem.academic_session,
                    sem.start_date,
                    sem.end_date
                FROM Enrollment e

                JOIN Course_Offering co
                    ON e.offering_id = co.offering_id

                JOIN Semester sem
                    ON co.semester_id = sem.semester_id

                WHERE e.student_id = ?

                ORDER BY
                    sem.start_date ASC,
                    sem.semester_id ASC
                `,
                [studentId]
            );

            // -------------------------------------------------
            // 3. GET COURSES + RESULTS
            // -------------------------------------------------

            const [courseRows] = await db.promise().query(
                `
                SELECT

                    sem.semester_id,
                    sem.semester_name,
                    sem.academic_session,

                    c.course_id,
                    c.course_code,
                    c.course_name,

                    c.credit_hours,

                    e.enroll_id,

                    COALESCE(
                        SUM(ss.obtained_marks),
                        0
                    ) AS obtained_marks,

                    COALESCE(
                        SUM(q.total_marks),
                        0
                    ) AS total_marks

                FROM Enrollment e

                JOIN Course_Offering co
                    ON e.offering_id = co.offering_id

                JOIN Course c
                    ON co.course_id = c.course_id

                JOIN Semester sem
                    ON co.semester_id = sem.semester_id

                LEFT JOIN Student_Score ss
                    ON e.enroll_id = ss.enroll_id

                LEFT JOIN Question q
                    ON ss.question_id = q.question_id

                WHERE e.student_id = ?

                GROUP BY

                    sem.semester_id,
                    sem.semester_name,
                    sem.academic_session,

                    c.course_id,
                    c.course_code,
                    c.course_name,
                    c.credit_hours,

                    e.enroll_id

                ORDER BY
                    sem.start_date ASC,
                    c.course_code ASC
                `,
                [studentId]
            );

            // -------------------------------------------------
            // 4. PROCESS SEMESTERS
            // -------------------------------------------------

            const semesters = [];

            for (const semester of semesterRows) {

                const courses =
                    courseRows.filter(
                        c =>
                            c.semester_id ===
                            semester.semester_id
                    );

                let semesterTotalMarks = 0;
                let semesterObtainedMarks = 0;
                let semesterCredits = 0;
                let gradePoints = 0;

                courses.forEach(course => {

                    const total =
                        Number(course.total_marks || 0);

                    const obtained =
                        Number(course.obtained_marks || 0);

                    const percentage =
                        total > 0
                            ? (obtained / total) * 100
                            : 0;

                    let letterGrade = "F";
                    let gradePoint = 0;

                    if (percentage >= 85) {
                        letterGrade = "A";
                        gradePoint = 4.0;
                    }
                    else if (percentage >= 80) {
                        letterGrade = "A-";
                        gradePoint = 3.7;
                    }
                    else if (percentage >= 75) {
                        letterGrade = "B+";
                        gradePoint = 3.3;
                    }
                    else if (percentage >= 70) {
                        letterGrade = "B";
                        gradePoint = 3.0;
                    }
                    else if (percentage >= 65) {
                        letterGrade = "B-";
                        gradePoint = 2.7;
                    }
                    else if (percentage >= 60) {
                        letterGrade = "C+";
                        gradePoint = 2.3;
                    }
                    else if (percentage >= 55) {
                        letterGrade = "C";
                        gradePoint = 2.0;
                    }
                    else if (percentage >= 50) {
                        letterGrade = "D";
                        gradePoint = 1.0;
                    }

                    course.percentage =
                        Number(percentage.toFixed(2));

                    course.letter_grade =
                        letterGrade;

                    course.grade_point =
                        gradePoint;

                    semesterTotalMarks += total;

                    semesterObtainedMarks += obtained;

                    semesterCredits +=
                        Number(course.credit_hours || 0);

                    gradePoints +=
                        gradePoint *
                        Number(course.credit_hours || 0);

                });

                const gpa =
                    semesterCredits > 0
                        ? gradePoints / semesterCredits
                        : 0;

                const percentage =
                    semesterTotalMarks > 0
                        ? (
                            semesterObtainedMarks /
                            semesterTotalMarks
                        ) * 100
                        : 0;

                semesters.push({

                    semester_id:
                        semester.semester_id,

                    semester_name:
                        semester.semester_name,

                    academic_session:
                        semester.academic_session,

                    courses,

                    total_credit_hours:
                        semesterCredits,

                    total_marks:
                        semesterTotalMarks,

                    obtained_marks:
                        semesterObtainedMarks,

                    percentage:
                        Number(percentage.toFixed(2)),

                    gpa:
                        Number(gpa.toFixed(2))

                });

            }

            // -------------------------------------------------
            // 5. OVERALL CALCULATION
            // -------------------------------------------------

            let totalCredits = 0;
            let totalMarks = 0;
            let totalObtained = 0;
            let totalQualityPoints = 0;

            semesters.forEach(semester => {

                totalCredits +=
                    semester.total_credit_hours;

                totalMarks +=
                    semester.total_marks;

                totalObtained +=
                    semester.obtained_marks;

                semester.courses.forEach(course => {

                    totalQualityPoints +=
                        Number(course.grade_point || 0) *
                        Number(course.credit_hours || 0);

                });

            });

            const cgpa =
                totalCredits > 0
                    ? totalQualityPoints / totalCredits
                    : 0;

            const overallPercentage =
                totalMarks > 0
                    ? (totalObtained / totalMarks) * 100
                    : 0;

            // -------------------------------------------------
            // 6. FINAL LETTER GRADE
            // -------------------------------------------------

            let finalGrade = "F";

            if (cgpa >= 3.7) {
                finalGrade = "A";
            }
            else if (cgpa >= 3.3) {
                finalGrade = "B+";
            }
            else if (cgpa >= 3.0) {
                finalGrade = "B";
            }
            else if (cgpa >= 2.7) {
                finalGrade = "B-";
            }
            else if (cgpa >= 2.3) {
                finalGrade = "C+";
            }
            else if (cgpa >= 2.0) {
                finalGrade = "C";
            }
            else if (cgpa >= 1.0) {
                finalGrade = "D";
            }

            // -------------------------------------------------
            // 7. FINAL RESPONSE
            // -------------------------------------------------

            res.json({

                student: {

                    student_id:
                        student.student_id,

                    name:
                        student.student_name,

                    roll_no:
                        student.roll_no,

                    registration_no:
                        student.registration_no,

                    program:
                        student.program_name,

                    department:
                        student.department_name

                },

                semesters,

                summary: {

                    total_semesters:
                        semesters.length,

                    total_credit_hours:
                        totalCredits,

                    total_marks:
                        totalMarks,

                    obtained_marks:
                        totalObtained,

                    percentage:
                        Number(
                            overallPercentage.toFixed(2)
                        ),

                    cgpa:
                        Number(
                            cgpa.toFixed(2)
                        ),

                    final_grade:
                        finalGrade,

                    result:
                        finalGrade === "F"
                            ? "Fail"
                            : "Pass"

                }

            });

        }
        catch (error) {

            console.error(
                "FINAL DMC ERROR:",
                error
            );

            res.status(500).json({

                message:
                    "Error generating Final DMC",

                error:
                    error.message

            });

        }

    }
);

/* =====================================================
   REPEAT COURSES API
   GET /repeat-courses/:student_id
   Fetch all course attempts across semesters
===================================================== */

app.get(
    "/repeat-courses/:student_id",
    authMiddleware,
    checkRole(["admin", "super_admin"]),
    async (req, res) => {

        const studentId = Number(req.params.student_id);

        if (!Number.isInteger(studentId) || studentId <= 0) {
            return res.status(400).json({
                message: "Invalid student ID."
            });
        }

        const sql = `
            SELECT
                e.enrollment_id,
                co.offering_id,
                co.semester_id,
                s.semester_name,
                s.academic_session,

                c.course_id,
                c.course_code,
                c.title AS course_title,
                c.credit_hours,

                COALESCE(SUM(q.total_marks), 0) AS total_marks,
                COALESCE(SUM(ss.obtained_marks), 0) AS obtained_marks

            FROM Enrollment e

            INNER JOIN Course_Offering co
                ON e.offering_id = co.offering_id

            INNER JOIN Course c
                ON co.course_id = c.course_id

            INNER JOIN Semester s
                ON co.semester_id = s.semester_id

            LEFT JOIN Assessment a
                ON a.offering_id = co.offering_id

            LEFT JOIN Question q
                ON q.assessment_id = a.assessment_id

            LEFT JOIN Student_Score ss
                ON ss.enroll_id = e.enrollment_id
                AND ss.question_id = q.question_id

            WHERE e.student_id = ?

            GROUP BY
                e.enrollment_id,
                co.offering_id,
                co.semester_id,
                s.semester_name,
                s.academic_session,
                c.course_id,
                c.course_code,
                c.title,
                c.credit_hours

            ORDER BY
                c.course_code,
                co.semester_id,
                e.enrollment_id
        `;

        db.query(sql, [studentId], (error, rows) => {

            if (error) {
                console.error("Repeat Courses API Error:", error);

                return res.status(500).json({
                    message: "Unable to load course attempts."
                });
            }

            const attempts = rows.map(row => {

                const totalMarks = Number(row.total_marks || 0);
                const obtainedMarks = Number(row.obtained_marks || 0);

                const percentage = totalMarks > 0
                    ? (obtainedMarks / totalMarks) * 100
                    : 0;

                let letterGrade = "F";
                let gradePoint = 0;

                if (totalMarks > 0) {
                    if (percentage >= 85) {
                        letterGrade = "A";
                        gradePoint = 4.00;
                    } else if (percentage >= 80) {
                        letterGrade = "A-";
                        gradePoint = 3.70;
                    } else if (percentage >= 75) {
                        letterGrade = "B+";
                        gradePoint = 3.30;
                    } else if (percentage >= 70) {
                        letterGrade = "B";
                        gradePoint = 3.00;
                    } else if (percentage >= 65) {
                        letterGrade = "B-";
                        gradePoint = 2.70;
                    } else if (percentage >= 61) {
                        letterGrade = "C+";
                        gradePoint = 2.30;
                    } else if (percentage >= 58) {
                        letterGrade = "C";
                        gradePoint = 2.00;
                    } else if (percentage >= 55) {
                        letterGrade = "C-";
                        gradePoint = 1.70;
                    } else if (percentage >= 50) {
                        letterGrade = "D";
                        gradePoint = 1.00;
                    }
                }

                return {
                    ...row,
                    total_marks: totalMarks,
                    obtained_marks: obtainedMarks,
                    percentage: Number(percentage.toFixed(2)),
                    letter_grade: letterGrade,
                    grade_point: gradePoint
                };
            });

            return res.json({
                student_id: studentId,
                attempts
            });
        });
    }
);

// =====================================================
// ADMIN CLO REPORT
// AUTOMATIC CLO ATTAINMENT CALCULATION
// =====================================================

app.get(
    '/admin/clo-report/:student_id/:offering_id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const student_id = req.params.student_id;
        const offering_id = req.params.offering_id;

        // -------------------------------------------------
        // 1. GET STUDENT + ENROLLMENT + COURSE INFORMATION
        // -------------------------------------------------

        const infoSql = `
            SELECT
                s.student_id,
                s.name AS student_name,
                s.roll_no,

                p.program_id,
                p.program_name,

                c.course_id,
                c.course_code,
                c.title AS course_name,
                c.credit_hours,

                co.offering_id,

                sem.semester_id,
                sem.semester_name,
                sem.academic_session,

                t.name AS teacher_name,

                e.enrollment_id

            FROM Student s

            JOIN Program p
                ON s.program_id = p.program_id

            JOIN Enrollment e
                ON e.student_id = s.student_id

            JOIN Course_Offering co
                ON e.offering_id = co.offering_id

            JOIN Course c
                ON co.course_id = c.course_id

            JOIN Semester sem
                ON co.semester_id = sem.semester_id

            JOIN Teacher t
                ON co.teacher_id = t.teacher_id

            WHERE s.student_id = ?
              AND co.offering_id = ?

            LIMIT 1
        `;

        db.query(
            infoSql,
            [student_id, offering_id],
            (err, infoResult) => {

                if (err) {
                    console.log("CLO INFO ERROR:", err);

                    return res.status(500).json({
                        message: "Error fetching student information"
                    });
                }

                if (infoResult.length === 0) {

                    return res.status(404).json({
                        message:
                            "Student is not enrolled in this Course Offering"
                    });
                }

                const info = infoResult[0];

                const enrollmentId = info.enrollment_id;
                const courseId = info.course_id;


                // -------------------------------------------------
                // 2. CALCULATE CLO MARKS FROM STUDENT_SCORE
                // -------------------------------------------------

                const scoreSql = `
                    SELECT
                        q.clo_id,
                        SUM(q.total_marks) AS total_marks,
                        SUM(ss.obtained_marks) AS obtained_marks

                    FROM Student_Score ss

                    JOIN Question q
                        ON ss.question_id = q.question_id

                    WHERE ss.enroll_id = ?

                    GROUP BY q.clo_id

                    ORDER BY q.clo_id
                `;

                db.query(
                    scoreSql,
                    [enrollmentId],
                    (err, scoreResult) => {

                        if (err) {
                            console.log("SCORE ERROR:", err);

                            return res.status(500).json({
                                message:
                                    "Error calculating CLO marks"
                            });
                        }

                        if (scoreResult.length === 0) {

                            return res.status(404).json({
                                message:
                                    "No question scores found for this student"
                            });
                        }


                        // -------------------------------------------------
                        // 3. SAVE CLO ATTAINMENT ONE BY ONE
                        // -------------------------------------------------

                        let index = 0;

                        function saveNextCLO() {

                            if (index >= scoreResult.length) {
                                getFinalReport();
                                return;
                            }

                            const clo = scoreResult[index];

                            const cloId = Number(clo.clo_id);
                            const totalMarks = Number(clo.total_marks);
                            const obtainedMarks = Number(clo.obtained_marks);

                            const percentage =
                                totalMarks > 0
                                    ? Number(
                                        (
                                            obtainedMarks /
                                            totalMarks *
                                            100
                                        ).toFixed(2)
                                    )
                                    : 0;


                            // Check existing record
                            const checkSql = `
                                SELECT attainment_id
                                FROM CLO_Attainment
                                WHERE clo_id = ?
                                  AND student_id = ?
                                  AND offering_id = ?
                                LIMIT 1
                            `;

                            db.query(
                                checkSql,
                                [
                                    cloId,
                                    student_id,
                                    offering_id
                                ],
                                (err, existing) => {

                                    if (err) {
                                        console.log(
                                            "CHECK ERROR:",
                                            err
                                        );

                                        return res.status(500).json({
                                            message:
                                                "Error checking CLO attainment"
                                        });
                                    }


                                    // UPDATE
                                    if (existing.length > 0) {

                                        const updateSql = `
                                            UPDATE CLO_Attainment
                                            SET
                                                total_marks = ?,
                                                obtained_marks = ?,
                                                attainment_percentage = ?
                                            WHERE attainment_id = ?
                                        `;

                                        db.query(
                                            updateSql,
                                            [
                                                totalMarks,
                                                obtainedMarks,
                                                percentage,
                                                existing[0].attainment_id
                                            ],
                                            (err) => {

                                                if (err) {
                                                    console.log(
                                                        "UPDATE ERROR:",
                                                        err
                                                    );

                                                    return res.status(500).json({
                                                        message:
                                                            "Error updating CLO attainment"
                                                    });
                                                }

                                                index++;
                                                saveNextCLO();
                                            }
                                        );

                                    }

                                    // INSERT
                                    else {

                                        const insertSql = `
                                            INSERT INTO CLO_Attainment
                                            (
                                                clo_id,
                                                student_id,
                                                offering_id,
                                                total_marks,
                                                obtained_marks,
                                                attainment_percentage
                                            )
                                            VALUES (?, ?, ?, ?, ?, ?)
                                        `;

                                        db.query(
                                            insertSql,
                                            [
                                                cloId,
                                                student_id,
                                                offering_id,
                                                totalMarks,
                                                obtainedMarks,
                                                percentage
                                            ],
                                            (err) => {

                                                if (err) {
                                                    console.log(
                                                        "INSERT ERROR:",
                                                        err
                                                    );

                                                    return res.status(500).json({
                                                        message:
                                                            "Error saving CLO attainment"
                                                    });
                                                }

                                                index++;
                                                saveNextCLO();
                                            }
                                        );
                                    }
                                }
                            );
                        }


                        // Start saving
                        saveNextCLO();


                        // -------------------------------------------------
                        // 4. GET FINAL CLO REPORT
                        // -------------------------------------------------

                        function getFinalReport() {

                            const cloSql = `
                                SELECT
                                    clo.clo_id,
                                    clo.clo_code,
                                    clo.clo_description,

                                    ca.total_marks,
                                    ca.obtained_marks,
                                    ca.attainment_percentage

                                FROM CLO clo

                                LEFT JOIN CLO_Attainment ca
                                    ON ca.clo_id = clo.clo_id
                                    AND ca.student_id = ?
                                    AND ca.offering_id = ?

                                WHERE clo.course_id = ?

                                ORDER BY clo.clo_id
                            `;

                            db.query(
                                cloSql,
                                [
                                    student_id,
                                    offering_id,
                                    courseId
                                ],
                                (err, cloResult) => {

                                    if (err) {
                                        console.log(
                                            "REPORT ERROR:",
                                            err
                                        );

                                        return res.status(500).json({
                                            message:
                                                "Error fetching CLO report"
                                        });
                                    }


                                    // -------------------------------------------------
                                    // TARGET
                                    // -------------------------------------------------

                                    const target = 50;


                                    // -------------------------------------------------
                                    // CLO DATA
                                    // -------------------------------------------------

                                    const cloData = cloResult.map(
                                        clo => {

                                            const attained =
                                                clo.attainment_percentage !== null
                                                    ? Number(
                                                        clo.attainment_percentage
                                                    )
                                                    : null;

                                            let status = "Not Available";

                                            if (attained !== null) {
                                                status =
                                                    attained >= target
                                                        ? "Achieved"
                                                        : "Not Achieved";
                                            }

                                            return {
                                                clo_id: clo.clo_id,
                                                clo_code: clo.clo_code,
                                                clo_description:
                                                    clo.clo_description,
                                                total_marks:
                                                    clo.total_marks,
                                                obtained_marks:
                                                    clo.obtained_marks,
                                                attainment_percentage:
                                                    attained,
                                                target_percentage:
                                                    target,
                                                status: status
                                            };
                                        }
                                    );


                                    // -------------------------------------------------
                                    // OVERALL
                                    // -------------------------------------------------

                                    const availableCLOs =
                                        cloData.filter(
                                            clo =>
                                                clo.attainment_percentage !== null
                                        );

                                    let overall = 0;

                                    if (availableCLOs.length > 0) {

                                        let sum = 0;

                                        availableCLOs.forEach(clo => {
                                            sum +=
                                                clo.attainment_percentage;
                                        });

                                        overall =
                                            sum /
                                            availableCLOs.length;
                                    }

                                    overall =
                                        Number(
                                            overall.toFixed(2)
                                        );


                                    const overallStatus =
                                        availableCLOs.length === 0
                                            ? "Not Available"
                                            : overall >= target
                                                ? "Achieved"
                                                : "Not Achieved";


                                    // -------------------------------------------------
                                    // RESPONSE
                                    // -------------------------------------------------

                                    res.json({

                                        student: {
                                            student_id:
                                                info.student_id,
                                            name:
                                                info.student_name,
                                            roll_no:
                                                info.roll_no
                                        },

                                        program: {
                                            program_id:
                                                info.program_id,
                                            program_name:
                                                info.program_name
                                        },

                                        course: {
                                            course_id:
                                                info.course_id,
                                            course_code:
                                                info.course_code,
                                            course_name:
                                                info.course_name,
                                            credit_hours:
                                                info.credit_hours
                                        },

                                        semester: {
                                            semester_id:
                                                info.semester_id,
                                            semester_name:
                                                info.semester_name,
                                            academic_session:
                                                info.academic_session
                                        },

                                        instructor: {
                                            name:
                                                info.teacher_name
                                        },

                                        target_percentage:
                                            target,

                                        clo_attainment:
                                            cloData,

                                        overall: {
                                            attainment_percentage:
                                                overall,
                                            target_percentage:
                                                target,
                                            status:
                                                overallStatus
                                        }
                                    });
                                }
                            );
                        }
                    }
                );
            }
        );
    }
);
// =====================================================
// ADMIN COURSE ATTAINMENT REPORT
// ALL STUDENTS OF ONE COURSE OFFERING
// =====================================================

app.get(
    '/admin/course-attainment-report/:offering_id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const offering_id = req.params.offering_id;

        // =================================================
        // 1. COURSE + SEMESTER + TEACHER INFORMATION
        // =================================================

        const infoSql = `
            SELECT
                co.offering_id,

                c.course_id,
                c.course_code,
                c.title AS course_name,
                c.credit_hours,

                sem.semester_id,
                sem.semester_name,
                sem.academic_session,

                co.section,

                t.teacher_id,
                t.name AS teacher_name

            FROM Course_Offering co

            INNER JOIN Course c
                ON co.course_id = c.course_id

            INNER JOIN Semester sem
                ON co.semester_id = sem.semester_id

            INNER JOIN Teacher t
                ON co.teacher_id = t.teacher_id

            WHERE co.offering_id = ?

            LIMIT 1
        `;

        db.query(
            infoSql,
            [offering_id],
            (err, infoResult) => {

                if (err) {
                    console.log("COURSE INFO ERROR:", err);

                    return res.status(500).json({
                        message: "Error fetching course information"
                    });
                }

                if (infoResult.length === 0) {

                    return res.status(404).json({
                        message: "Course Offering not found"
                    });
                }

                const info = infoResult[0];

                // =================================================
                // 2. GET ALL STUDENTS OF THIS COURSE OFFERING
                // =================================================

                const studentSql = `
                    SELECT
                        e.enrollment_id,
                        s.student_id,
                        s.name AS student_name,
                        s.roll_no,
                        s.registration_no

                    FROM Enrollment e

                    INNER JOIN Student s
                        ON e.student_id = s.student_id

                    WHERE e.offering_id = ?

                    ORDER BY s.roll_no, s.name
                `;

                db.query(
                    studentSql,
                    [offering_id],
                    (err, students) => {

                        if (err) {
                            console.log("STUDENT ERROR:", err);

                            return res.status(500).json({
                                message:
                                    "Error fetching enrolled students"
                            });
                        }

                        if (students.length === 0) {

                            return res.status(404).json({
                                message:
                                    "No students enrolled in this Course Offering"
                            });
                        }

                        // =================================================
                        // 3. GET CLOs OF THIS COURSE
                        // =================================================

                        const cloSql = `
                            SELECT
                                clo_id,
                                clo_code,
                                clo_description

                            FROM CLO

                            WHERE course_id = ?

                            ORDER BY clo_id
                        `;

                        db.query(
                            cloSql,
                            [info.course_id],
                            (err, clos) => {

                                if (err) {
                                    console.log("CLO ERROR:", err);

                                    return res.status(500).json({
                                        message:
                                            "Error fetching CLOs"
                                    });
                                }

                                if (clos.length === 0) {

                                    return res.status(404).json({
                                        message:
                                            "No CLOs found for this course"
                                    });
                                }

                                // =================================================
                                // 4. GET ALL STUDENT SCORES
                                // =================================================

                                const scoreSql = `
                                    SELECT
                                        e.enrollment_id,
                                        s.student_id,

                                        q.clo_id,
                                        q.total_marks,
                                        ss.obtained_marks

                                    FROM Enrollment e

                                    INNER JOIN Student s
                                        ON e.student_id = s.student_id

                                    INNER JOIN Student_Score ss
                                        ON ss.enroll_id = e.enrollment_id

                                    INNER JOIN Question q
                                        ON ss.question_id = q.question_id

                                    WHERE e.offering_id = ?

                                    ORDER BY
                                        s.student_id,
                                        q.clo_id
                                `;

                                db.query(
                                    scoreSql,
                                    [offering_id],
                                    (err, scores) => {

                                        if (err) {
                                            console.log(
                                                "SCORE ERROR:",
                                                err
                                            );

                                            return res.status(500).json({
                                                message:
                                                    "Error fetching student scores"
                                            });
                                        }

                                        const target = 50;

                                        // =================================================
                                        // 5. CALCULATE EACH STUDENT'S CLO ATTAINMENT
                                        // =================================================

                                        const studentCLOResults = [];

                                        students.forEach(student => {

                                            clos.forEach(clo => {

                                                const cloScores =
                                                    scores.filter(score =>
                                                        Number(
                                                            score.enrollment_id
                                                        ) ===
                                                        Number(
                                                            student.enrollment_id
                                                        )
                                                        &&
                                                        Number(
                                                            score.clo_id
                                                        ) ===
                                                        Number(
                                                            clo.clo_id
                                                        )
                                                    );

                                                if (
                                                    cloScores.length === 0
                                                ) {
                                                    return;
                                                }

                                                let totalMarks = 0;
                                                let obtainedMarks = 0;

                                                cloScores.forEach(score => {

                                                    totalMarks +=
                                                        Number(
                                                            score.total_marks
                                                        ) || 0;

                                                    obtainedMarks +=
                                                        Number(
                                                            score.obtained_marks
                                                        ) || 0;

                                                });

                                                const percentage =
                                                    totalMarks > 0
                                                        ? Number(
                                                            (
                                                                obtainedMarks /
                                                                totalMarks *
                                                                100
                                                            ).toFixed(2)
                                                        )
                                                        : 0;

                                                studentCLOResults.push({

                                                    student_id:
                                                        student.student_id,

                                                    student_name:
                                                        student.student_name,

                                                    roll_no:
                                                        student.roll_no,

                                                    registration_no:
                                                        student.registration_no,

                                                    clo_id:
                                                        clo.clo_id,

                                                    clo_code:
                                                        clo.clo_code,

                                                    total_marks:
                                                        totalMarks,

                                                    obtained_marks:
                                                        obtainedMarks,

                                                    attainment_percentage:
                                                        percentage
                                                });

                                            });

                                        });

                                        // =================================================
                                        // 6. CALCULATE CLASS-WISE CLO ATTAINMENT
                                        // =================================================

                                        const cloAttainment = [];

                                        clos.forEach(clo => {

                                            const results =
                                                studentCLOResults.filter(
                                                    result =>
                                                        Number(
                                                            result.clo_id
                                                        ) ===
                                                        Number(
                                                            clo.clo_id
                                                        )
                                                );

                                            if (results.length === 0) {

                                                cloAttainment.push({

                                                    clo_id:
                                                        clo.clo_id,

                                                    clo_code:
                                                        clo.clo_code,

                                                    clo_description:
                                                        clo.clo_description,

                                                    students_count:
                                                        0,

                                                    average_attainment:
                                                        null,

                                                    target_percentage:
                                                        target,

                                                    status:
                                                        "Not Available"
                                                });

                                                return;
                                            }

                                            let sum = 0;

                                            results.forEach(result => {

                                                sum +=
                                                    Number(
                                                        result.attainment_percentage
                                                    );

                                            });

                                            const average =
                                                Number(
                                                    (
                                                        sum /
                                                        results.length
                                                    ).toFixed(2)
                                                );

                                            cloAttainment.push({

                                                clo_id:
                                                    clo.clo_id,

                                                clo_code:
                                                    clo.clo_code,

                                                clo_description:
                                                    clo.clo_description,

                                                students_count:
                                                    results.length,

                                                average_attainment:
                                                    average,

                                                target_percentage:
                                                    target,

                                                status:
                                                    average >= target
                                                        ? "Achieved"
                                                        : "Not Achieved"
                                            });

                                        });

                                        // =================================================
                                        // 7. OVERALL COURSE ATTAINMENT
                                        // =================================================

                                        const availableCLOs =
                                            cloAttainment.filter(
                                                clo =>
                                                    clo.average_attainment
                                                    !== null
                                            );

                                        let courseAttainment = 0;

                                        if (
                                            availableCLOs.length > 0
                                        ) {

                                            let sum = 0;

                                            availableCLOs.forEach(clo => {

                                                sum +=
                                                    Number(
                                                        clo.average_attainment
                                                    );

                                            });

                                            courseAttainment =
                                                Number(
                                                    (
                                                        sum /
                                                        availableCLOs.length
                                                    ).toFixed(2)
                                                );
                                        }

                                        const courseStatus =
                                            availableCLOs.length === 0
                                                ? "Not Available"
                                                : courseAttainment >= target
                                                    ? "Achieved"
                                                    : "Not Achieved";

                                        // =================================================
                                        // 8. STUDENT SUMMARY
                                        // =================================================

                                        const studentsWithResults =
                                            new Set(
                                                studentCLOResults.map(
                                                    result =>
                                                        result.student_id
                                                )
                                            ).size;

                                        // =================================================
                                        // 9. FINAL RESPONSE
                                        // =================================================

                                        res.json({

                                            course_offering: {

                                                offering_id:
                                                    info.offering_id,

                                                section:
                                                    info.section || null,

                                                course_id:
                                                    info.course_id,

                                                course_code:
                                                    info.course_code,

                                                course_name:
                                                    info.course_name,

                                                credit_hours:
                                                    info.credit_hours
                                            },

                                            semester: {

                                                semester_id:
                                                    info.semester_id,

                                                semester_name:
                                                    info.semester_name,

                                                academic_session:
                                                    info.academic_session
                                            },

                                            instructor: {

                                                teacher_id:
                                                    info.teacher_id,

                                                teacher_name:
                                                    info.teacher_name
                                            },

                                            student_summary: {

                                                total_students:
                                                    students.length,

                                                students_with_results:
                                                    studentsWithResults,

                                                students_without_results:
                                                    students.length -
                                                    studentsWithResults
                                            },

                                            target_percentage:
                                                target,

                                            clo_attainment:
                                                cloAttainment,

                                            course_attainment: {

                                                attainment_percentage:
                                                    courseAttainment,

                                                target_percentage:
                                                    target,

                                                status:
                                                    courseStatus
                                            },

                                            student_clo_details:
                                                studentCLOResults

                                        });

                                    }
                                );
                            }
                        );
                    }
                );
            }
        );
    }
);
// =====================================================
// PROGRAM LEVEL PLO FINAL REPORT

app.get(
    '/admin/plo-final-report/:program_id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const programId = Number(req.params.program_id);
        const academicSession = String(
            req.query.session || ""
        ).trim();

        // =====================================================
        // 1. VALIDATE INPUT
        // =====================================================

        if (!Number.isInteger(programId) || programId <= 0) {
            return res.status(400).json({
                message: "Invalid Program ID"
            });
        }

        if (!academicSession) {
            return res.status(400).json({
                message: "Academic Session is required."
            });
        }

        // =====================================================
        // 2. GET PROGRAM INFORMATION
        // =====================================================

        const programSql = `
            SELECT
                p.program_id,
                p.program_name,
                p.total_semesters,
                d.dept_id,
                d.dept_name
            FROM Program p
            INNER JOIN Department d
                ON p.dept_id = d.dept_id
            WHERE p.program_id = ?
            LIMIT 1
        `;

        db.query(programSql, [programId], (err, programResult) => {

            if (err) {
                console.error("PROGRAM PLO REPORT ERROR:", err);

                return res.status(500).json({
                    message: "Error fetching program information"
                });
            }

            if (programResult.length === 0) {
                return res.status(404).json({
                    message: "Program not found"
                });
            }

            const program = programResult[0];

            const requiredSemesters = Number(
                program.total_semesters
            );

            if (
                !Number.isInteger(requiredSemesters) ||
                requiredSemesters <= 0
            ) {
                return res.status(400).json({
                    message:
                        "Total semesters are not configured for this program."
                });
            }

            // =====================================================
            // 3. CHECK REGULAR SEMESTERS
            // Fall and Spring count; Summer does not count.
            // =====================================================

            const semesterCountSql = `
                SELECT
                    COUNT(
                        DISTINCT sem.academic_session
                    ) AS regular_semesters_count
                FROM Semester sem
                WHERE sem.program_id = ?
                  AND sem.academic_session LIKE CONCAT(?, '-%')
                  AND sem.semester_name IN ('Fall', 'Spring')
            `;

            db.query(
                semesterCountSql,
                [programId, academicSession],
                (countErr, countResult) => {

                    if (countErr) {
                        console.error(
                            "PLO SEMESTER COUNT ERROR:",
                            countErr
                        );

                        return res.status(500).json({
                            message:
                                "Error checking regular semesters."
                        });
                    }

                    const completedSemesterCount = Number(
                        countResult[0]?.regular_semesters_count || 0
                    );

                    console.log("PLO SEMESTER RESTRICTION:", {
                        programId,
                        academicSession,
                        requiredSemesters,
                        regularSemesterRecords: completedSemesterCount
                    });

                    // Block report until required semester count is reached
                    if (
                        completedSemesterCount < requiredSemesters
                    ) {
                        const remaining =
                            requiredSemesters - completedSemesterCount;

                        return res.status(403).json({
                            message:
                                `PLO Final Report is not available yet. ` +
                                `This program requires ${requiredSemesters} ` +
                                `regular semesters, but only ` +
                                `${completedSemesterCount} regular semester ` +
                                `records were found for academic session ` +
                                `${academicSession}. ${remaining} more ` +
                                `regular semester record(s) required.`,
                            program_id: programId,
                            academic_session: academicSession,
                            required_semesters: requiredSemesters,
                            regular_semesters_count:
                                completedSemesterCount,
                            remaining_semesters: remaining
                        });
                    }

                    // =====================================================
                    // 4. GET PLO ATTAINMENT DATA
                    // =====================================================

                    const dataSql = `
                        SELECT
                            sem.academic_session,
                            ca.student_id,
                            s.name AS student_name,
                            s.roll_no,
                            s.registration_no,
                            ca.offering_id,
                            c.course_id,
                            c.course_code,
                            c.title AS course_name,
                            ca.clo_id,
                            clo.clo_code,
                            clo.clo_description,
                            ca.total_marks,
                            ca.obtained_marks,
                            ca.attainment_percentage,
                            m.plo_id,
                            p.plo_code,
                            p.plo_description,
                            m.mapping_weight
                        FROM CLO_Attainment ca
                        INNER JOIN Student s
                            ON ca.student_id = s.student_id
                        INNER JOIN Course_Offering co
                            ON ca.offering_id = co.offering_id
                        INNER JOIN Semester sem
                            ON co.semester_id = sem.semester_id
                        INNER JOIN CLO clo
                            ON ca.clo_id = clo.clo_id
                        INNER JOIN Course c
                            ON clo.course_id = c.course_id
                        INNER JOIN CLO_PLO_Mapping m
                            ON ca.clo_id = m.clo_id
                        INNER JOIN PLO p
                            ON m.plo_id = p.plo_id
                        WHERE s.program_id = ?
                          AND p.program_id = ?
                          AND sem.program_id = ?
                          AND sem.academic_session LIKE CONCAT(?, '-%')
                        ORDER BY
                            p.plo_id,
                            s.student_id,
                            ca.clo_id
                    `;

                    db.query(
                        dataSql,
                        [
                            programId,
                            programId,
                            programId,
                            academicSession
                        ],
                        (err, rows) => {

                            if (err) {
                                console.error(
                                    "PROGRAM PLO DATA ERROR:",
                                    err
                                );

                                return res.status(500).json({
                                    message:
                                        "Error fetching PLO assessment data"
                                });
                            }

                            console.log(
                                "PLO FINAL REPORT FILTER:",
                                {
                                    programId,
                                    requestedSession: academicSession,
                                    matchedRows: rows.length
                                }
                            );

                            // =====================================================
                            // 5. CALCULATE PLO ATTAINMENT PER STUDENT
                            // =====================================================

                            const studentPloMap = {};

                            rows.forEach(row => {

                                const studentId = Number(
                                    row.student_id
                                );

                                const ploId = Number(row.plo_id);

                                const attainment =
                                    Number(
                                        row.attainment_percentage
                                    ) || 0;

                                const weight =
                                    Number(row.mapping_weight) || 0;

                                if (weight <= 0) return;

                                if (!studentPloMap[studentId]) {
                                    studentPloMap[studentId] = {
                                        student_id: studentId,
                                        student_name: row.student_name,
                                        roll_no: row.roll_no,
                                        registration_no:
                                            row.registration_no,
                                        plos: {}
                                    };
                                }

                                const student =
                                    studentPloMap[studentId];

                                if (!student.plos[ploId]) {
                                    student.plos[ploId] = {
                                        plo_id: ploId,
                                        plo_code: row.plo_code,
                                        plo_description:
                                            row.plo_description,
                                        weighted_sum: 0,
                                        total_weight: 0,
                                        clo_contributions: []
                                    };
                                }

                                const plo = student.plos[ploId];

                                plo.weighted_sum +=
                                    attainment * weight;

                                plo.total_weight += weight;

                                plo.clo_contributions.push({
                                    clo_id: Number(row.clo_id),
                                    clo_code: row.clo_code,
                                    course_id: Number(row.course_id),
                                    course_code: row.course_code,
                                    course_name: row.course_name,
                                    clo_attainment: attainment,
                                    mapping_weight: weight,
                                    contribution: Number(
                                        (
                                            attainment * weight
                                        ).toFixed(2)
                                    )
                                });
                            });

                            // =====================================================
                            // 6. CALCULATE EACH STUDENT'S PLO RESULT
                            // =====================================================

                            const studentResults =
                                Object.values(studentPloMap).map(
                                    student => {

                                        const ploResults =
                                            Object.values(student.plos).map(
                                                plo => {

                                                    const percentage =
                                                        plo.total_weight > 0
                                                            ? Number(
                                                                (
                                                                    plo.weighted_sum /
                                                                    plo.total_weight
                                                                ).toFixed(2)
                                                            )
                                                            : 0;

                                                    return {
                                                        plo_id: plo.plo_id,
                                                        plo_code: plo.plo_code,
                                                        plo_description:
                                                            plo.plo_description,
                                                        attainment_percentage:
                                                            percentage,
                                                        clo_contributions:
                                                            plo.clo_contributions
                                                    };
                                                }
                                            );

                                        return {
                                            student_id: student.student_id,
                                            student_name:
                                                student.student_name,
                                            roll_no: student.roll_no,
                                            registration_no:
                                                student.registration_no,
                                            plo_attainment: ploResults
                                        };
                                    }
                                );

                            // =====================================================
                            // 7. CALCULATE PROGRAM-LEVEL PLO AVERAGES
                            // =====================================================

                            const programPloMap = {};

                            studentResults.forEach(student => {

                                student.plo_attainment.forEach(plo => {

                                    const ploId = Number(plo.plo_id);

                                    if (!programPloMap[ploId]) {
                                        programPloMap[ploId] = {
                                            plo_id: ploId,
                                            plo_code: plo.plo_code,
                                            plo_description:
                                                plo.plo_description,
                                            student_scores: [],
                                            total_students: 0,
                                            achieved_students: 0,
                                            not_achieved_students: 0
                                        };
                                    }

                                    const entry =
                                        programPloMap[ploId];

                                    const percentage =
                                        Number(
                                            plo.attainment_percentage
                                        ) || 0;

                                    entry.student_scores.push(
                                        percentage
                                    );

                                    entry.total_students++;

                                    if (percentage >= 50) {
                                        entry.achieved_students++;
                                    } else {
                                        entry.not_achieved_students++;
                                    }
                                });
                            });

                            // =====================================================
                            // 8. FINAL PROGRAM PLO RESULTS
                            // =====================================================

                            const target = 50;

                            const ploFinalReport =
                                Object.values(programPloMap)
                                    .map(plo => {

                                        const sum =
                                            plo.student_scores.reduce(
                                                (total, score) =>
                                                    total +
                                                    Number(score || 0),
                                                0
                                            );

                                        const average =
                                            plo.total_students > 0
                                                ? Number(
                                                    (
                                                        sum /
                                                        plo.total_students
                                                    ).toFixed(2)
                                                )
                                                : 0;

                                        const achievementRate =
                                            plo.total_students > 0
                                                ? Number(
                                                    (
                                                        plo.achieved_students /
                                                        plo.total_students *
                                                        100
                                                    ).toFixed(2)
                                                )
                                                : 0;

                                        return {
                                            plo_id: plo.plo_id,
                                            plo_code: plo.plo_code,
                                            plo_description:
                                                plo.plo_description,
                                            students_assessed:
                                                plo.total_students,
                                            average_attainment:
                                                average,
                                            target_percentage: target,
                                            achieved_students:
                                                plo.achieved_students,
                                            not_achieved_students:
                                                plo.not_achieved_students,
                                            achievement_rate:
                                                achievementRate,
                                            status:
                                                average >= target
                                                    ? "Achieved"
                                                    : "Not Achieved"
                                        };
                                    })
                                    .sort(
                                        (a, b) => a.plo_id - b.plo_id
                                    );

                            // =====================================================
                            // 9. OVERALL PROGRAM PLO ATTAINMENT
                            // =====================================================

                            let overall = 0;

                            if (ploFinalReport.length > 0) {
                                const sum =
                                    ploFinalReport.reduce(
                                        (total, plo) =>
                                            total +
                                            Number(
                                                plo.average_attainment || 0
                                            ),
                                        0
                                    );

                                overall = Number(
                                    (
                                        sum /
                                        ploFinalReport.length
                                    ).toFixed(2)
                                );
                            }

                            const overallStatus =
                                ploFinalReport.length === 0
                                    ? "Not Available"
                                    : overall >= target
                                        ? "Achieved"
                                        : "Not Achieved";

                            console.log(
                                "ACTIVE PLO FINAL REPORT ROUTE HIT:",
                                academicSession
                            );

                            // =====================================================
                            // 10. FINAL RESPONSE
                            // =====================================================

                            return res.json({
                                program: {
                                    program_id: program.program_id,
                                    program_name: program.program_name,
                                    total_semesters:
                                        requiredSemesters,
                                    dept_id: program.dept_id,
                                    dept_name: program.dept_name
                                },

                                academic_session: academicSession,

                                required_semesters: requiredSemesters,
                                regular_semesters_count:
                                    completedSemesterCount,

                                target_percentage: target,
                                total_students: studentResults.length,
                                total_plos: ploFinalReport.length,
                                plo_attainment: ploFinalReport,

                                overall: {
                                    attainment_percentage: overall,
                                    target_percentage: target,
                                    status: overallStatus
                                },

                                student_details: studentResults
                            });
                        }
                    );
                }
            );
        });
    }
);

// ================= GET ALL ADMINS =================
app.get('/admin', authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req, res) => {

const sql = `
SELECT 
Admin.admin_id,
Admin.name,
Admin.email,
Admin.user_id,
Department.dept_name
FROM Admin
LEFT JOIN Department ON Admin.dept_id = Department.dept_id
`;

db.query(sql, (err, results) => {

if(err){
console.log(err);
return res.send("❌ Error fetching admins");
}

res.json(results);

});

});

// ================= GET SINGLE ADMIN =================
app.get('/admin/:id', authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req, res) => {

const { id } = req.params;

const sql = `
SELECT 
Admin.admin_id,
Admin.user_id,
Admin.name,
Admin.email,
Admin.dept_id
FROM Admin
WHERE admin_id=?
`;

db.query(sql, [id], (err, results) => {

if(err){
console.log(err);
return res.send("❌ Error fetching admin");
}

res.json(results[0]); // IMPORTANT FIX
});

});
// ================= UPDATE ADMIN =================
app.put('/admin/:id', authMiddleware, checkRole(["admin", "super_admin", "teacher"]), (req, res) => {

    const { id } = req.params;
    const { name, email, dept_id } = req.body;

    // 1. Pehle Admin record find karo
    const getAdmin = `
        SELECT 
            admin_id,
            user_id,
            name,
            email,
            dept_id
        FROM Admin
        WHERE admin_id = ?
    `;

    db.query(getAdmin, [id], (err, results) => {

        if (err) {
            console.log("❌ GET ADMIN ERROR:", err);

            return res.status(500).json({
                message: "Error fetching admin",
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }

        const oldAdmin = results[0];

        // Existing values preserve karo
        const updatedName = name !== undefined && name !== ""
            ? name
            : oldAdmin.name;

        const updatedEmail = email !== undefined && email !== ""
            ? email
            : oldAdmin.email;

        const updatedDeptId = dept_id !== undefined && dept_id !== ""
            ? dept_id
            : oldAdmin.dept_id;

        // IMPORTANT:
        // Existing user_id ko kabhi NULL nahi karna
        const userId = oldAdmin.user_id;

        if (!userId) {
            console.log("❌ Admin has no user_id:", oldAdmin);

            return res.status(400).json({
                message: "This admin is not linked with a User record"
            });
        }

        // 2. User table update karo
        const updateUser = `
            UPDATE User
            SET name = ?,
                email = ?
            WHERE user_id = ?
        `;

        db.query(
            updateUser,
            [updatedName, updatedEmail, userId],
            (err) => {

                if (err) {
                    console.log("❌ UPDATE USER ERROR:", err);

                    return res.status(500).json({
                        message: "Error updating user",
                        error: err.message
                    });
                }

                // 3. Admin table update karo
                const updateAdmin = `
                    UPDATE Admin
                    SET name = ?,
                        email = ?,
                        dept_id = ?
                    WHERE admin_id = ?
                `;

                db.query(
                    updateAdmin,
                    [
                        updatedName,
                        updatedEmail,
                        updatedDeptId,
                        id
                    ],
                    (err) => {

                        if (err) {
                            console.log("❌ UPDATE ADMIN ERROR:", err);

                            return res.status(500).json({
                                message: "Error updating admin",
                                error: err.message
                            });
                        }

                        return res.json({
                            message: "Admin updated successfully",
                            admin_id: id,
                            user_id: userId
                        });

                    }
                );

            }
        );

    });

});
app.delete('/admin/:id', authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req, res) => {

const { id } = req.params;

const sql = "DELETE FROM Admin WHERE admin_id=?";

db.query(sql, [id], (err) => {

if(err){
console.log(err);
return res.send("❌ Error deleting admin");
}

res.send("✅ Admin deleted successfully");

});

});
// ================= CREATE TEACHER =================
app.post('/teacher', authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req, res) => {

const { name, email, dept_id } = req.body;

if (!name || !email || !dept_id) {
return res.send("❌ Missing fields");
}

// 1️⃣ check if user already exists
const checkUser = "SELECT user_id FROM User WHERE email=?";

db.query(checkUser, [email], (err, result) => {

if (err) {
console.log(err);
return res.send("❌ Error checking user");
}

// 2️⃣ if user not exists → create user first
if (result.length === 0) {

const createUser = `
INSERT INTO User (name, email, password, role)
VALUES (?, ?, ?, ?)
`;

db.query(createUser, [name, email, "123456", "teacher"], (err, userResult) => {

if (err) {
console.log(err);
return res.send("❌ User creation failed");
}

const user_id = userResult.insertId;

// 3️⃣ insert teacher
insertTeacher(user_id);

});

} else {

// user already exists
const user_id = result[0].user_id;
insertTeacher(user_id);

}

});

// 🔥 reusable function
function insertTeacher(user_id) {

const sql = `
INSERT INTO Teacher (user_id, name, email, dept_id)
VALUES (?, ?, ?, ?)
`;

db.query(sql, [user_id, name, email, dept_id], (err) => {

if (err) {
console.log(err);
return res.send("❌ Teacher insert failed");
}

res.send("✅ Teacher created successfully with auto user_id");

});
}

});
app.get('/teacher', authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req, res) => {

const sql = `
SELECT 
Teacher.teacher_id,
Teacher.name,
Teacher.email,
User.role,
Department.dept_name
FROM Teacher
JOIN User ON Teacher.user_id = User.user_id
JOIN Department ON Teacher.dept_id = Department.dept_id
`;

db.query(sql, (err, results) => {
if (err) {
console.log(err);
return res.send("❌ Error fetching teachers");
}
res.json(results);
});

});
// =====================================================
// TEACHER COURSE OFFERINGS
// =====================================================

app.get(
    "/teacher-offerings",
    authMiddleware,
    checkRole(["teacher"]),
    (req, res) => {

        console.log("🔥 TEACHER OFFERINGS API HIT");
        console.log("REQ.USER:", req.user);

        const sql = `
            SELECT
                co.offering_id,
                co.course_id,
                c.course_code,
                c.title AS course_name,
                co.teacher_id,
                t.name AS teacher_name,
                co.semester_id,
                s.semester_name,
                s.academic_session,
                co.section
            FROM Course_Offering co

            JOIN Teacher t
                ON co.teacher_id = t.teacher_id

            JOIN Course c
                ON co.course_id = c.course_id

            JOIN Semester s
                ON co.semester_id = s.semester_id

            WHERE t.user_id = ?

            ORDER BY co.offering_id
        `;

        db.query(sql, [req.user.id], (err, results) => {

            if (err) {
                console.error("❌ TEACHER OFFERINGS SQL ERROR:", err);

                return res.status(500).json({
                    success: false,
                    error: err.message
                });
            }

            console.log("👤 USER ID:", req.user.id);
            console.log("📚 OFFERINGS FOUND:", results.length);
            console.log("📦 OFFERINGS:", results);

            res.status(200).json({
                success: true,
                data: results
            });
        });
    }
);
// =====================================================
// TEACHER SCORE STUDENTS
// GET STUDENTS OF SELECTED COURSE OFFERING
// =====================================================

app.get(
    '/teacher/score-students/:offering_id',
    authMiddleware,
    checkRole(["teacher"]),
    (req, res) => {

        const userId = req.user.id;
        const { offering_id } = req.params;

        console.log("🔥 SCORE API USER:", userId);
        console.log("🔥 SCORE API OFFERING:", offering_id);

        const sql = `
            SELECT
                e.enrollment_id,
                e.student_id,
                e.offering_id,

                s.name AS student_name,
                s.registration_no,
                s.roll_no,

                c.course_id,
                c.course_code,
                c.title AS course_title,

                co.teacher_id,
                co.section,

                sem.semester_name,
                sem.academic_session

            FROM Enrollment e

            INNER JOIN Student s
                ON e.student_id = s.student_id

            INNER JOIN Course_Offering co
                ON e.offering_id = co.offering_id

            INNER JOIN Teacher t
                ON co.teacher_id = t.teacher_id

            INNER JOIN Course c
                ON co.course_id = c.course_id

            INNER JOIN Semester sem
                ON co.semester_id = sem.semester_id

            WHERE t.user_id = ?
              AND co.offering_id = ?

            ORDER BY
                s.registration_no,
                s.name
        `;

        db.query(
            sql,
            [userId, offering_id],
            (err, results) => {

                if (err) {

                    console.log(
                        "❌ TEACHER SCORE STUDENTS SQL ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error fetching teacher score students.",
                        error: err.message
                    });
                }

                console.log(
                    "✅ TEACHER SCORE STUDENTS:",
                    results
                );

                return res.status(200).json(results);
            }
        );
    }
);
// ================= GET TEACHERS OF MY DEPARTMENT =================

app.get(
    '/teacher/my-department',
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        console.log("🔥 Teacher department route hit");

        console.log("USER FROM TOKEN:", req.user);


        // JWT se logged-in admin ki user ID
        const userId = req.user.id;

        console.log("🔍 Admin User ID:", userId);


        // Admin table se department find karo
        const adminSql = `
            SELECT dept_id
            FROM Admin
            WHERE user_id = ?
        `;


        db.query(adminSql, [userId], (err, adminResult) => {

            if (err) {

                console.log("❌ Admin query error:", err);

                return res.status(500).json({
                    message: "Database error"
                });

            }


            console.log("📌 ADMIN TABLE RESULT:", adminResult);


            if (adminResult.length === 0) {

                return res.status(404).json({
                    message: "Admin record not found"
                });

            }


            const deptId = adminResult[0].dept_id;

            console.log("✅ DEPARTMENT ID:", deptId);


            if (!deptId) {

                return res.status(400).json({
                    message: "This admin has no department assigned"
                });

            }


            // ================= GET DEPARTMENT TEACHERS =================

            const teacherSql = `
                SELECT
                    teacher_id,
                    user_id,
                    name,
                    email,
                    dept_id
                FROM Teacher
                WHERE dept_id = ?
                ORDER BY teacher_id
            `;


            db.query(
                teacherSql,
                [deptId],
                (err, teacherResult) => {

                    if (err) {

                        console.log(
                            "❌ Teacher query error:",
                            err
                        );

                        return res.status(500).json({
                            message: "Database error"
                        });

                    }


                    console.log(
                        "✅ TEACHER COUNT:",
                        teacherResult.length
                    );


                    console.log(
                        "📋 TEACHER DATA:",
                        teacherResult
                    );


                    return res.json(teacherResult);

                }
            );

        });

    }
);
app.get('/teacher/:id', authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req, res) => {

const { id } = req.params;

const sql = `
SELECT 
Teacher.teacher_id,
Teacher.name,
Teacher.email,
Teacher.user_id,
Teacher.dept_id
FROM Teacher
WHERE teacher_id=?
`;

db.query(sql, [id], (err, results) => {
if (err) {
console.log(err);
return res.send("❌ Error fetching teacher");
}
res.json(results);
});

});


app.put('/teacher/:id', authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req,res)=>{

const { id } = req.params;
const { name, email, dept_id } = req.body;

const sql = `
UPDATE teacher
SET name=?, email=?, dept_id=?
WHERE teacher_id=?
`;

db.query(sql,[name,email,dept_id,id],(err)=>{

if(err){
console.log(err);
return res.send("❌ Error updating teacher");
}

res.send("✅ Teacher updated successfully");

});

});

app.delete('/teacher/:id', authMiddleware, checkRole(["admin","super_admin", "teacher"]), (req, res) => {

const { id } = req.params;

const sql = "DELETE FROM Teacher WHERE teacher_id=?";

db.query(sql, [id], (err) => {
if (err) {
console.log(err);
return res.send("❌ Error deleting teacher");
}
res.send("✅ Teacher deleted successfully");
});

});

/* =====================================================
   ACADEMIC SESSION API
   GET /api/academic-session?program_id=13
===================================================== */

app.get(
    "/api/academic-session",
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        const { program_id } = req.query;

        if (!program_id || !/^\d+$/.test(program_id)) {
            return res.status(400).json({
                message: "Please provide a valid program ID."
            });
        }

        const sql = `
            SELECT session_id, session_name, program_id
            FROM academic_session
            WHERE program_id = ?
            ORDER BY session_id
        `;

        db.query(sql, [program_id], (err, result) => {

            if (err) {
                console.error(err);

                return res.status(500).json({
                    message: "Failed to load academic sessions."
                });
            }

            res.json(result);
        });
    }
);


/* =====================================================
   CREATE STUDENT
   POST /api/student
===================================================== */

app.post(
    "/api/student",
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        const {
            name,
            email,
            roll_no,
            registration_no,
            program_id,
            session_id
        } = req.body;

        if (
            !name ||
            !email ||
            !roll_no ||
            !registration_no ||
            !program_id ||
            !session_id
        ) {
            return res.status(400).json({
                message: "Name, email, roll number, registration number, program and academic session are required."
            });
        }

        if (
            !/^\d+$/.test(String(program_id)) ||
            !/^\d+$/.test(String(session_id))
        ) {
            return res.status(400).json({
                message: "Invalid program or academic session."
            });
        }

        // Confirm the selected session belongs to this program.
        const sessionSql = `
            SELECT session_id
            FROM academic_session
            WHERE session_id = ?
              AND program_id = ?
        `;

        db.query(
            sessionSql,
            [session_id, program_id],
            (err, sessions) => {

                if (err) {
                    console.error(err);

                    return res.status(500).json({
                        message: "Failed to validate academic session."
                    });
                }

                if (sessions.length === 0) {
                    return res.status(400).json({
                        message: "Selected academic session does not belong to the selected program."
                    });
                }

                // Check for an existing email.
                db.query(
                    "SELECT user_id, role FROM User WHERE email = ?",
                    [email],
                    (err, users) => {

                        if (err) {
                            console.error(err);

                            return res.status(500).json({
                                message: "Failed to check user account."
                            });
                        }

                        if (users.length > 0) {

                            const user = users[0];

                            if (user.role !== "student") {
                                return res.status(409).json({
                                    message: "This email already belongs to a non-student account."
                                });
                            }

                            insertStudent(user.user_id);

                        } else {

                            const createUserSql = `
                                INSERT INTO User
                                    (name, email, password, role)
                                VALUES (?, ?, ?, ?)
                            `;

                            db.query(
                                createUserSql,
                                [name, email, "123456", "student"],
                                (err, userResult) => {

                                    if (err) {
                                        console.error(err);

                                        return res.status(500).json({
                                            message: "Failed to create user account."
                                        });
                                    }

                                    insertStudent(userResult.insertId);
                                }
                            );
                        }
                    }
                );

                function insertStudent(user_id) {

                    // Prevent duplicate student records.
                    db.query(
                        `SELECT student_id
                         FROM Student
                         WHERE user_id = ? OR email = ?`,
                        [user_id, email],
                        (err, existing) => {

                            if (err) {
                                console.error(err);

                                return res.status(500).json({
                                    message: "Failed to check existing student."
                                });
                            }

                            if (existing.length > 0) {
                                return res.status(409).json({
                                    message: "A student with this account or email already exists."
                                });
                            }

                            const insertSql = `
                                INSERT INTO Student (
                                    user_id,
                                    name,
                                    email,
                                    roll_no,
                                    registration_no,
                                    program_id,
                                    session_id
                                )
                                VALUES (?, ?, ?, ?, ?, ?, ?)
                            `;

                            db.query(
                                insertSql,
                                [
                                    user_id,
                                    name,
                                    email,
                                    roll_no,
                                    registration_no,
                                    program_id,
                                    session_id
                                ],
                                (err, result) => {

                                    if (err) {
                                        console.error(err);

                                        return res.status(500).json({
                                            message: "Failed to create student record."
                                        });
                                    }

                                    res.status(201).json({
                                        message: "Student created successfully.",
                                        student_id: result.insertId,
                                        user_id: user_id,
                                        program_id: Number(program_id),
                                        session_id: Number(session_id)
                                    });
                                }
                            );
                        }
                    );
                }
            }
        );
    }
);


/* =====================================================
   GET ALL STUDENTS
   GET /api/student
===================================================== */

app.get(
    "/api/student",
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        const sql = `
            SELECT
                st.student_id,
                st.user_id,
                st.name,
                st.email,
                st.roll_no,
                st.registration_no,
                st.program_id,
                st.session_id,
                p.program_name,
                ac.session_name
            FROM Student st
            LEFT JOIN Program p
                ON p.program_id = st.program_id
            LEFT JOIN academic_session ac
                ON ac.session_id = st.session_id
            ORDER BY st.student_id
        `;

        db.query(sql, (err, result) => {

            if (err) {
                console.error(err);

                return res.status(500).json({
                    message: "Error fetching students."
                });
            }

            res.json(result);
        });
    }
);


/* =====================================================
   GET SINGLE STUDENT
   GET /api/student/:id
===================================================== */

app.get(
    "/api/student/:id",
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        const sql = `
            SELECT
                st.student_id,
                st.user_id,
                st.name,
                st.email,
                st.roll_no,
                st.registration_no,
                st.program_id,
                st.session_id,
                p.program_name,
                ac.session_name
            FROM Student st
            LEFT JOIN Program p
                ON p.program_id = st.program_id
            LEFT JOIN academic_session ac
                ON ac.session_id = st.session_id
            WHERE st.student_id = ?
        `;

        db.query(sql, [req.params.id], (err, result) => {

            if (err) {
                console.error(err);

                return res.status(500).json({
                    message: "Failed to fetch student."
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    message: "Student not found."
                });
            }

            res.json(result[0]);
        });
    }
);


/* =====================================================
   UPDATE STUDENT
   PUT /api/student/:id
===================================================== */

app.put(
    "/api/student/:id",
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        const {
            name,
            email,
            roll_no,
            registration_no,
            program_id,
            session_id
        } = req.body;

        if (
            !name ||
            !email ||
            !roll_no ||
            !registration_no ||
            !program_id ||
            !session_id
        ) {
            return res.status(400).json({
                message: "All student fields, including program and academic session, are required."
            });
        }

        if (
            !/^\d+$/.test(String(program_id)) ||
            !/^\d+$/.test(String(session_id)) ||
            !/^\d+$/.test(String(req.params.id))
        ) {
            return res.status(400).json({
                message: "Invalid student, program or session ID."
            });
        }

        const sessionSql = `
            SELECT session_id
            FROM academic_session
            WHERE session_id = ?
              AND program_id = ?
        `;

        db.query(
            sessionSql,
            [session_id, program_id],
            (err, sessions) => {

                if (err) {
                    console.error(err);

                    return res.status(500).json({
                        message: "Failed to validate academic session."
                    });
                }

                if (sessions.length === 0) {
                    return res.status(400).json({
                        message: "Selected academic session does not belong to the selected program."
                    });
                }

                const updateSql = `
                    UPDATE Student
                    SET
                        name = ?,
                        email = ?,
                        roll_no = ?,
                        registration_no = ?,
                        program_id = ?,
                        session_id = ?
                    WHERE student_id = ?
                `;

                db.query(
                    updateSql,
                    [
                        name,
                        email,
                        roll_no,
                        registration_no,
                        program_id,
                        session_id,
                        req.params.id
                    ],
                    (err, result) => {

                        if (err) {
                            console.error(err);

                            return res.status(500).json({
                                message: "Failed to update student."
                            });
                        }

                        if (result.affectedRows === 0) {
                            return res.status(404).json({
                                message: "Student not found or no changes were made."
                            });
                        }

                        res.json({
                            message: "Student updated successfully."
                        });
                    }
                );
            }
        );
    }
);


/* =====================================================
   DELETE STUDENT
   DELETE /api/student/:id
===================================================== */

app.delete(
    "/api/student/:id",
    authMiddleware,
    checkRole(["admin", "super_admin", "teacher"]),
    (req, res) => {

        db.query(
            "DELETE FROM Student WHERE student_id = ?",
            [req.params.id],
            (err, result) => {

                if (err) {
                    console.error(err);

                    return res.status(500).json({
                        message: "Unable to delete student. Related records may exist."
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: "Student not found."
                    });
                }

                res.json({
                    message: "Student deleted successfully."
                });
            }
        );
    }
);

/* ================= SHOW STUDENTS ON ADMIN DASHBOARD ================= */
/* =====================================================
   GET STUDENTS BY DEPARTMENT AND PROGRAM
   GET /student/my-department?program_id=13

   - program_id optional hai
   - program_id ho to sirf us program ke students
   - program_id na ho to department ke tamam students
   - Academic Session sirf display ke liye hai
===================================================== */

app.get(
    "/student/my-department",
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const userId = req.user.id;
        const rawProgramId = req.query.program_id;

        // Validate Program ID if provided
        let programId = null;

        if (
            rawProgramId !== undefined &&
            String(rawProgramId).trim() !== ""
        ) {
            programId = Number(rawProgramId);

            if (!Number.isInteger(programId) || programId <= 0) {
                return res.status(400).json({
                    message: "Please provide a valid program_id."
                });
            }
        }

        // Get department of logged-in admin
        db.query(
            "SELECT dept_id FROM Admin WHERE user_id = ?",
            [userId],
            (err, admin) => {

                if (err) {
                    console.error("Department error:", err);

                    return res.status(500).json({
                        message: "Failed to get admin department."
                    });
                }

                if (!admin || admin.length === 0) {
                    return res.status(404).json({
                        message: "Admin not found."
                    });
                }

                const deptId = admin[0].dept_id;

                // Base query
                let sql = `
                    SELECT
                        s.student_id,
                        s.name,
                        s.email,
                        s.roll_no,
                        s.registration_no,
                        s.program_id,
                        s.session_id,
                        p.program_name,
                        ac.session_name
                    FROM Student s
                    INNER JOIN Program p
                        ON p.program_id = s.program_id
                    LEFT JOIN academic_session ac
                        ON ac.session_id = s.session_id
                        AND ac.program_id = s.program_id
                    WHERE p.dept_id = ?
                `;

                const params = [deptId];

                // IMPORTANT: Filter by selected Program
                if (programId !== null) {
                    sql += `
                        AND s.program_id = ?
                    `;

                    params.push(programId);
                }

                sql += `
                    ORDER BY s.student_id
                `;

                db.query(sql, params, (err, students) => {

                    if (err) {
                        console.error("Load students error:", err);

                        return res.status(500).json({
                            message: "Failed to load students."
                        });
                    }

                    return res.status(200).json(students);
                });
            }
        );
    }
);
/* =====================================================
   STUDENT ACADEMIC RECORD APIs
   Table: Student_Academic_Record
   Access: Department Admin only
   ===================================================== */

// Get logged-in admin's department
function getAcademicRecordDepartment(userId, callback) {
    db.query(
        "SELECT dept_id FROM Admin WHERE user_id = ?",
        [userId],
        (err, result) => {
            if (err) return callback(err, null);

            if (!result.length) {
                return callback(null, null);
            }

            callback(null, result[0].dept_id);
        }
    );
}

// =====================================================
// GET STUDENTS + THEIR ACADEMIC RECORDS
// GET /api/student-academic-record
// =====================================================

app.get(
    "/api/student-academic-record",
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        getAcademicRecordDepartment(req.user.id, (err, deptId) => {

            if (err) {
                console.error("ACADEMIC RECORD DEPARTMENT ERROR:", err);
                return res.status(500).json({
                    message: "Error checking department"
                });
            }

            if (!deptId) {
                return res.status(403).json({
                    message: "Department not found for this admin"
                });
            }

            const sql = `
                SELECT
                    s.student_id,
                    s.name,
                    s.email,
                    s.roll_no,
                    s.registration_no,
                    s.program_id,
                    p.program_name,
                    ar.academic_record_id,
                    ar.batch_name,
                    ar.current_semester
                FROM Student s
                JOIN Program p
                    ON p.program_id = s.program_id
                LEFT JOIN Student_Academic_Record ar
                    ON ar.student_id = s.student_id
                WHERE p.dept_id = ?
                ORDER BY s.name
            `;

            db.query(sql, [deptId], (err, result) => {

                if (err) {
                    console.error("ACADEMIC RECORD FETCH ERROR:", err);
                    return res.status(500).json({
                        message: "Error fetching academic records"
                    });
                }

                return res.json(result);
            });
        });
    }
);


// =====================================================
// CREATE STUDENT ACADEMIC RECORD
// POST /api/student-academic-record
// Body: { student_id, batch_name, current_semester }
// =====================================================

app.post(
    "/api/student-academic-record",
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const {
            student_id,
            batch_name,
            current_semester
        } = req.body;

        const semester = Number(current_semester);
        const batch = typeof batch_name === "string"
            ? batch_name.trim()
            : "";

        if (
            !student_id ||
            !batch ||
            batch.length > 20 ||
            current_semester === undefined ||
            current_semester === null ||
            current_semester === "" ||
            !Number.isInteger(semester) ||
            semester < 1 ||
            semester > 8
        ) {
            return res.status(400).json({
                message:
                    "Valid student, batch name (max 20 characters) and degree semester (1-8) are required"
            });
        }

        getAcademicRecordDepartment(req.user.id, (err, deptId) => {

            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error checking department"
                });
            }

            if (!deptId) {
                return res.status(403).json({
                    message: "Department not found for this admin"
                });
            }

            const checkStudentSql = `
                SELECT s.student_id
                FROM Student s
                JOIN Program p
                    ON p.program_id = s.program_id
                WHERE s.student_id = ?
                  AND p.dept_id = ?
            `;

            db.query(
                checkStudentSql,
                [student_id, deptId],
                (err, students) => {

                    if (err) {
                        console.error(err);
                        return res.status(500).json({
                            message: "Error checking student"
                        });
                    }

                    if (!students.length) {
                        return res.status(404).json({
                            message:
                                "Student not found in your department"
                        });
                    }

                    const insertSql = `
                        INSERT INTO Student_Academic_Record
                            (student_id, batch_name, current_semester)
                        VALUES (?, ?, ?)
                    `;

                    db.query(
                        insertSql,
                        [student_id, batch, semester],
                        (err, result) => {

                            if (err) {
                                if (err.code === "ER_DUP_ENTRY") {
                                    return res.status(409).json({
                                        message:
                                            "This student already has an academic record. Use Update instead."
                                    });
                                }

                                console.error(
                                    "ACADEMIC RECORD INSERT ERROR:",
                                    err
                                );

                                return res.status(500).json({
                                    message: "Error saving academic record"
                                });
                            }

                            return res.status(201).json({
                                message:
                                    "Student academic record created successfully",
                                academic_record_id: result.insertId
                            });
                        }
                    );
                }
            );
        });
    }
);


// =====================================================
// UPDATE STUDENT ACADEMIC RECORD
// PUT /api/student-academic-record/:student_id
// Body: { batch_name, current_semester }
// =====================================================

app.put(
    "/api/student-academic-record/:student_id",
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const studentId = Number(req.params.student_id);
        const { batch_name, current_semester } = req.body;

        const semester = Number(current_semester);
        const batch = typeof batch_name === "string"
            ? batch_name.trim()
            : "";

        if (
            !Number.isInteger(studentId) ||
            studentId < 1 ||
            !batch ||
            batch.length > 20 ||
            current_semester === undefined ||
            current_semester === null ||
            current_semester === "" ||
            !Number.isInteger(semester) ||
            semester < 1 ||
            semester > 8
        ) {
            return res.status(400).json({
                message:
                    "Valid student ID, batch name and degree semester (1-8) are required"
            });
        }

        getAcademicRecordDepartment(req.user.id, (err, deptId) => {

            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error checking department"
                });
            }

            if (!deptId) {
                return res.status(403).json({
                    message: "Department not found for this admin"
                });
            }

            const sql = `
                UPDATE Student_Academic_Record ar
                JOIN Student s
                    ON s.student_id = ar.student_id
                JOIN Program p
                    ON p.program_id = s.program_id
                SET
                    ar.batch_name = ?,
                    ar.current_semester = ?
                WHERE ar.student_id = ?
                  AND p.dept_id = ?
            `;

            db.query(
                sql,
                [batch, semester, studentId, deptId],
                (err, result) => {

                    if (err) {
                        console.error(
                            "ACADEMIC RECORD UPDATE ERROR:",
                            err
                        );

                        return res.status(500).json({
                            message: "Error updating academic record"
                        });
                    }

                    if (!result.affectedRows) {
                        return res.status(404).json({
                            message:
                                "Academic record not found for this department"
                        });
                    }

                    return res.json({
                        message:
                            "Student academic record updated successfully"
                    });
                }
            );
        });
    }
);


// =====================================================
// DELETE ACADEMIC RECORD ONLY
// DELETE /api/student-academic-record/:student_id
// =====================================================

app.delete(
    "/api/student-academic-record/:student_id",
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const studentId = Number(req.params.student_id);

        if (!Number.isInteger(studentId) || studentId < 1) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        getAcademicRecordDepartment(req.user.id, (err, deptId) => {

            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error checking department"
                });
            }

            if (!deptId) {
                return res.status(403).json({
                    message: "Department not found for this admin"
                });
            }

            const sql = `
                DELETE ar
                FROM Student_Academic_Record ar
                JOIN Student s
                    ON s.student_id = ar.student_id
                JOIN Program p
                    ON p.program_id = s.program_id
                WHERE ar.student_id = ?
                  AND p.dept_id = ?
            `;

            db.query(
                sql,
                [studentId, deptId],
                (err, result) => {

                    if (err) {
                        console.error(
                            "ACADEMIC RECORD DELETE ERROR:",
                            err
                        );

                        return res.status(500).json({
                            message: "Error deleting academic record"
                        });
                    }

                    if (!result.affectedRows) {
                        return res.status(404).json({
                            message:
                                "Academic record not found for this department"
                        });
                    }

                    return res.json({
                        message:
                            "Academic record deleted successfully"
                    });
                }
            );
        });
    }
);

// ================= COURSE CRUD =================

// CREATE COURSE
app.post('/course', authMiddleware, checkRole(["admin", "teacher"]), (req, res) => {

    const { course_code, title, credit_hours } = req.body;
    const dept_id = req.user.dept_id;

    if (!dept_id) {
        return res.status(400).json({
            message: "Department not found for logged-in user"
        });
    }

    if (!course_code || !title || !credit_hours) {
        return res.status(400).json({
            message: "Course code, title and credit hours are required"
        });
    }

    const sql = `
        INSERT INTO Course
        (course_code, title, credit_hours, dept_id)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [course_code, title, credit_hours, dept_id],
        (err, result) => {

            if (err) {
                console.log("Create Course Error:", err);

                return res.status(500).json({
                    message: "Error creating course",
                    error: err.message
                });
            }

            res.status(201).json({
                message: "Course created successfully",
                course_id: result.insertId
            });
        }
    );
});


// GET ALL COURSES OF LOGGED-IN DEPARTMENT
app.get('/course', authMiddleware, checkRole(["admin", "teacher"]), (req, res) => {

    const dept_id = req.user.dept_id;

    if (!dept_id) {
        return res.status(400).json({
            message: "Department not found for logged-in user"
        });
    }

    const sql = `
        SELECT 
            course_id,
            course_code,
            title,
            credit_hours,
            dept_id
        FROM Course
        WHERE dept_id = ?
        ORDER BY course_id
    `;

    db.query(sql, [dept_id], (err, results) => {

        if (err) {
            console.log("Get Courses Error:", err);

            return res.status(500).json({
                message: "Error loading courses",
                error: err.message
            });
        }

        res.json(results);
    });
});


// GET SINGLE COURSE
app.get('/course/:id', authMiddleware, checkRole(["admin", "teacher"]), (req, res) => {

    const courseId = req.params.id;
    const dept_id = req.user.dept_id;

    const sql = `
        SELECT 
            course_id,
            course_code,
            title,
            credit_hours,
            dept_id
        FROM Course
        WHERE course_id = ?
        AND dept_id = ?
    `;

    db.query(sql, [courseId, dept_id], (err, results) => {

        if (err) {
            console.log("Get Course Error:", err);

            return res.status(500).json({
                message: "Error loading course",
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.json(results[0]);
    });
});


// UPDATE COURSE
app.put('/course/:id', authMiddleware, checkRole(["admin", "teacher"]), (req, res) => {

    const courseId = req.params.id;
    const { course_code, title, credit_hours } = req.body;
    const dept_id = req.user.dept_id;

    if (!course_code || !title || !credit_hours) {
        return res.status(400).json({
            message: "Course code, title and credit hours are required"
        });
    }

    const sql = `
        UPDATE Course
        SET 
            course_code = ?,
            title = ?,
            credit_hours = ?
        WHERE course_id = ?
        AND dept_id = ?
    `;

    db.query(
        sql,
        [course_code, title, credit_hours, courseId, dept_id],
        (err, result) => {

            if (err) {
                console.log("Update Course Error:", err);

                return res.status(500).json({
                    message: "Error updating course",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Course not found"
                });
            }

            res.json({
                message: "Course updated successfully"
            });
        }
    );
});


// DELETE COURSE
app.delete('/course/:id', authMiddleware, checkRole(["admin", "teacher"]), (req, res) => {

    const courseId = req.params.id;
    const dept_id = req.user.dept_id;

    const sql = `
        DELETE FROM Course
        WHERE course_id = ?
        AND dept_id = ?
    `;

    db.query(sql, [courseId, dept_id], (err, result) => {

        if (err) {
            console.log("Delete Course Error:", err);

            return res.status(500).json({
                message: "Error deleting course",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.json({
            message: "Course deleted successfully"
        });
    });
});
// ================= CREATE / ASSIGN COURSE =================

app.post(
    '/program-course',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const {
            program_id,
            course_id,
            semester_id
        } = req.body;

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        if (!program_id || !course_id || !semester_id) {
            return res.status(400).json({
                message: "Program, Course and Semester are required"
            });
        }

        // Check Program, Course and Semester
        // all belong to logged-in department

        const checkSql = `
            SELECT
                p.program_id,
                c.course_id,
                s.semester_id
            FROM Program p

            JOIN Course c
                ON c.dept_id = p.dept_id

            JOIN Semester s
                ON s.dept_id = p.dept_id

            WHERE p.program_id = ?
            AND c.course_id = ?
            AND s.semester_id = ?
            AND p.dept_id = ?
            AND c.dept_id = ?
            AND s.dept_id = ?
        `;

        db.query(
            checkSql,
            [
                program_id,
                course_id,
                semester_id,
                dept_id,
                dept_id,
                dept_id
            ],
            (checkErr, checkResults) => {

                if (checkErr) {
                    console.log("Program Course Check Error:", checkErr);

                    return res.status(500).json({
                        message: "Error checking department data"
                    });
                }

                if (checkResults.length === 0) {
                    return res.status(403).json({
                        message:
                            "Program, Course or Semester does not belong to your department"
                    });
                }

                // Insert Program Course

                const sql = `
                    INSERT INTO Program_Course
                    (
                        program_id,
                        course_id,
                        semester_id
                    )
                    VALUES (?, ?, ?)
                `;

                db.query(
                    sql,
                    [
                        program_id,
                        course_id,
                        semester_id
                    ],
                    (err) => {

                        if (err) {
                            console.log("Program Course Insert Error:", err);

                            return res.status(500).json({
                                message: "Error assigning course"
                            });
                        }

                        res.send(
                            "✅ Course assigned successfully"
                        );
                    }
                );
            }
        );
    }
);


// ================= GET DEPARTMENT PROGRAM COURSES =================

app.get(
    '/program-course',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        const sql = `
            SELECT
                pc.program_id,
                p.program_name,

                pc.course_id,
                c.course_code,
                c.title,
                c.credit_hours,

                pc.semester_id,
                s.semester_name,
                s.academic_session

            FROM Program_Course pc

            JOIN Program p
                ON pc.program_id = p.program_id

            JOIN Course c
                ON pc.course_id = c.course_id

            JOIN Semester s
                ON pc.semester_id = s.semester_id

            WHERE p.dept_id = ?
            AND c.dept_id = ?
            AND s.dept_id = ?

            ORDER BY
                p.program_name,
                s.academic_session,
                s.semester_name
        `;

        db.query(
            sql,
            [
                dept_id,
                dept_id,
                dept_id
            ],
            (err, results) => {

                if (err) {
                    console.log(
                        "Program Course Fetch Error:",
                        err
                    );

                    return res.status(500).json({
                        message: "Error fetching program courses"
                    });
                }

                res.json(results);
            }
        );
    }
);


// ======================================================
// GET COURSES FOR PROGRAM COURSE DROPDOWN
// ======================================================

app.get(
    '/program-course/courses',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        const sql = `
            SELECT
                course_id,
                course_code,
                title,
                credit_hours
            FROM Course
            WHERE dept_id = ?
            ORDER BY title
        `;

        db.query(
            sql,
            [dept_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "Program Course Dropdown Error:",
                        err
                    );

                    return res.status(500).json({
                        message: "Error fetching courses"
                    });
                }

                res.json(results);
            }
        );
    }
);


// ======================================================
// GET DEPARTMENT PROGRAMS
// ======================================================

app.get(
    '/program-course/programs',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        const sql = `
            SELECT
                program_id,
                program_name,
                dept_id
            FROM Program
            WHERE dept_id = ?
            ORDER BY program_name
        `;

        db.query(
            sql,
            [dept_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "Program Fetch Error:",
                        err
                    );

                    return res.status(500).json({
                        message: "Error fetching programs"
                    });
                }

                res.json(results);
            }
        );
    }
);

/* =====================================================
   SEMESTER MANAGEMENT - VALIDATION + FILTERING
===================================================== */

const semesterRoles = ["admin"];

// Validate session like 2022-26-I
function validateSemesterSession(session) {
    return /^\d{4}-\d{2}-(I|II|III|IV|V|VI|VII|VIII)$/.test(session || "");
}

// Check selected program belongs to logged-in department
function verifySemesterProgram(programId, deptId, callback) {
    if (!Number.isInteger(Number(programId)) || Number(programId) <= 0) {
        return callback(null, false);
    }

    db.query(
        `SELECT program_id
         FROM Program
         WHERE program_id = ? AND dept_id = ?`,
        [programId, deptId],
        (err, rows) => {
            if (err) return callback(err);
            callback(null, rows.length > 0);
        }
    );
}

/* ================= VALIDATE SEMESTER ================= */

function validateSemesterBody(body) {
    const {
        semester_name,
        academic_session,
        start_date,
        end_date
    } = body;

    if (!["Fall", "Spring", "Summer"].includes(semester_name)) {
        return "Please select a valid semester name.";
    }

    // Summer: year only, e.g. 2022
    if (semester_name === "Summer") {
        if (!/^\d{4}$/.test(academic_session || "")) {
            return "Summer year must be like 2022.";
        }
    }

    // Fall / Spring: existing format, e.g. 2022-26-I
    if (
        semester_name === "Fall" ||
        semester_name === "Spring"
    ) {
        if (!validateSemesterSession(academic_session)) {
            return "Academic Session must be like 2022-26-I.";
        }
    }

    if (
        !start_date ||
        !end_date ||
        !/^\d{4}-\d{2}-\d{2}$/.test(start_date) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(end_date)
    ) {
        return "Enter valid start and end dates.";
    }

    const start = new Date(start_date + "T00:00:00Z");
    const end = new Date(end_date + "T00:00:00Z");

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        start.toISOString().slice(0, 10) !== start_date ||
        end.toISOString().slice(0, 10) !== end_date
    ) {
        return "Invalid calendar date.";
    }

    if (start_date > end_date) {
        return "Start date cannot be after end date.";
    }

    return null;
}

/* =====================================================
   ACADEMIC SESSION CRUD API
   Table: Academic_Session
   Fields: session_id, session_name, program_id
===================================================== */


/* =====================================================
   1. VALIDATE ACADEMIC SESSION NAME
===================================================== */

function validateSessionName(sessionName) {
    if (
        typeof sessionName !== "string" ||
        !sessionName.trim()
    ) {
        return "Academic session name is required. Example: 2022-26.";
    }

    const value = sessionName.trim();
    const match = value.match(/^(\d{4})-(\d{2})$/);

    if (!match) {
        return "Invalid session format. Please use YYYY-YY, e.g., 2022-26.";
    }

    return null;
}

/* =====================================================
   2. CHECK ADMIN AUTHORIZATION
===================================================== */

function checkSessionAdmin(req, res) {
    if (!req.user) {
        res.status(401).json({
            message: "Please log in to continue."
        });
        return false;
    }

    if (!["admin", "super_admin"].includes(req.user.role)) {
        res.status(403).json({
            message: "Only authorized administrators can manage academic sessions."
        });
        return false;
    }

    if (
        req.user.role === "admin" &&
        !req.user.dept_id
    ) {
        res.status(403).json({
            message: "Your administrator account is not assigned to a department."
        });
        return false;
    }

    return true;
}


/* =====================================================
   3. VERIFY PROGRAM ACCESS
===================================================== */

async function getAuthorizedProgram(programId, req) {
    let sql = `
        SELECT program_id, program_name, dept_id
        FROM Program
        WHERE program_id = ?
    `;

    const params = [programId];

    if (req.user.role !== "super_admin") {
        sql += ` AND dept_id = ?`;
        params.push(req.user.dept_id);
    }

    const [rows] = await db.promise().query(sql, params);

    return rows[0] || null;
}


/* =====================================================
   4. CREATE ACADEMIC SESSION
   POST /academic-session

   Body:
   {
       "program_id": 13,
       "session_name": "2022-26"
   }
===================================================== */

app.post(
    "/academic-session",
    authMiddleware,
    async (req, res) => {
        try {
            if (!checkSessionAdmin(req, res)) return;

            const { program_id, session_name } = req.body;

            if (
                !program_id ||
                !Number.isInteger(Number(program_id)) ||
                Number(program_id) <= 0
            ) {
                return res.status(400).json({
                    message: "Please select a valid program."
                });
            }

            const validationError =
                validateSessionName(session_name);

            if (validationError) {
                return res.status(400).json({
                    message: validationError
                });
            }

            const program = await getAuthorizedProgram(
                Number(program_id),
                req
            );

            if (!program) {
                return res.status(403).json({
                    message: "You are not authorized to manage sessions for this program."
                });
            }

            const cleanSessionName = session_name.trim();

            const [existing] = await db.promise().query(
                `SELECT session_id
                 FROM Academic_Session
                 WHERE program_id = ?
                   AND session_name = ?`,
                [Number(program_id), cleanSessionName]
            );

            if (existing.length > 0) {
                return res.status(409).json({
                    message: "This academic session already exists for the selected program."
                });
            }

            const [result] = await db.promise().query(
                `INSERT INTO Academic_Session
                    (session_name, program_id)
                 VALUES (?, ?)`,
                [cleanSessionName, Number(program_id)]
            );

            return res.status(201).json({
                message: "Academic session created successfully.",
                session_id: result.insertId,
                session_name: cleanSessionName,
                program_id: Number(program_id)
            });

        } catch (error) {
            console.error("Create Academic Session Error:", error);

            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "This academic session already exists for the selected program."
                });
            }

            return res.status(500).json({
                message: "A server error occurred while creating the academic session."
            });
        }
    }
);


/* =====================================================
   5. READ ACADEMIC SESSIONS
   GET /academic-session
   GET /academic-session?program_id=13

   Admin: department sessions only
   Super Admin: all department sessions
===================================================== */

app.get(
    "/academic-session",
    authMiddleware,
    async (req, res) => {
        try {
            if (!checkSessionAdmin(req, res)) return;

            const { program_id } = req.query;

            let sql = `
                SELECT
                    a.session_id,
                    a.session_name,
                    a.program_id,
                    p.program_name,
                    p.dept_id
                FROM Academic_Session a
                JOIN Program p
                    ON p.program_id = a.program_id
                WHERE 1 = 1
            `;

            const params = [];

            if (req.user.role !== "super_admin") {
                sql += ` AND p.dept_id = ?`;
                params.push(req.user.dept_id);
            }

            if (program_id !== undefined) {
                if (
                    !/^\d+$/.test(String(program_id)) ||
                    Number(program_id) <= 0
                ) {
                    return res.status(400).json({
                        message: "Please provide a valid program ID."
                    });
                }

                sql += ` AND a.program_id = ?`;
                params.push(Number(program_id));
            }

            sql += ` ORDER BY p.program_name, a.session_name`;

            const [sessions] = await db.promise().query(
                sql,
                params
            );

            return res.status(200).json(sessions);

        } catch (error) {
            console.error("Read Academic Sessions Error:", error);

            return res.status(500).json({
                message: "A server error occurred while retrieving academic sessions."
            });
        }
    }
);


/* =====================================================
   6. UPDATE ACADEMIC SESSION
   PUT /academic-session/:id

   Body:
   {
       "program_id": 13,
       "session_name": "2022-26"
   }
===================================================== */

app.put(
    "/academic-session/:id",
    authMiddleware,
    async (req, res) => {
        try {
            if (!checkSessionAdmin(req, res)) return;

            const sessionId = Number(req.params.id);
            const { program_id, session_name } = req.body;

            if (
                !Number.isInteger(sessionId) ||
                sessionId <= 0
            ) {
                return res.status(400).json({
                    message: "Please provide a valid academic session ID."
                });
            }

            if (
                !program_id ||
                !Number.isInteger(Number(program_id)) ||
                Number(program_id) <= 0
            ) {
                return res.status(400).json({
                    message: "Please select a valid program."
                });
            }

            const validationError =
                validateSessionName(session_name);

            if (validationError) {
                return res.status(400).json({
                    message: validationError
                });
            }

            const program = await getAuthorizedProgram(
                Number(program_id),
                req
            );

            if (!program) {
                return res.status(403).json({
                    message: "You are not authorized to manage sessions for this program."
                });
            }

            // Verify that the existing session is accessible.
            const [currentRows] = await db.promise().query(
                `SELECT a.session_id
                 FROM Academic_Session a
                 JOIN Program p
                    ON p.program_id = a.program_id
                 WHERE a.session_id = ?
                   AND (? = 'super_admin' OR p.dept_id = ?)`,
                [
                    sessionId,
                    req.user.role,
                    req.user.dept_id || null
                ]
            );

            if (currentRows.length === 0) {
                return res.status(404).json({
                    message: "Academic session not found."
                });
            }

            const cleanSessionName = session_name.trim();

            // Prevent duplicate sessions in the selected program.
            const [duplicates] = await db.promise().query(
                `SELECT session_id
                 FROM Academic_Session
                 WHERE program_id = ?
                   AND session_name = ?
                   AND session_id <> ?`,
                [
                    Number(program_id),
                    cleanSessionName,
                    sessionId
                ]
            );

            if (duplicates.length > 0) {
                return res.status(409).json({
                    message: "This academic session already exists for the selected program."
                });
            }

            await db.promise().query(
                `UPDATE Academic_Session
                 SET session_name = ?, program_id = ?
                 WHERE session_id = ?`,
                [
                    cleanSessionName,
                    Number(program_id),
                    sessionId
                ]
            );

            return res.status(200).json({
                message: "Academic session updated successfully."
            });

        } catch (error) {
            console.error("Update Academic Session Error:", error);

            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "This academic session already exists for the selected program."
                });
            }

            return res.status(500).json({
                message: "A server error occurred while updating the academic session."
            });
        }
    }
);


/* =====================================================
   7. DELETE ACADEMIC SESSION
   DELETE /academic-session/:id
===================================================== */

app.delete(
    "/academic-session/:id",
    authMiddleware,
    async (req, res) => {
        try {
            if (!checkSessionAdmin(req, res)) return;

            const sessionId = Number(req.params.id);

            if (
                !Number.isInteger(sessionId) ||
                sessionId <= 0
            ) {
                return res.status(400).json({
                    message: "Please provide a valid academic session ID."
                });
            }

            let sql = `
                SELECT a.session_id
                FROM Academic_Session a
                JOIN Program p
                    ON p.program_id = a.program_id
                WHERE a.session_id = ?
            `;

            const params = [sessionId];

            if (req.user.role !== "super_admin") {
                sql += ` AND p.dept_id = ?`;
                params.push(req.user.dept_id);
            }

            const [sessions] = await db.promise().query(
                sql,
                params
            );

            if (sessions.length === 0) {
                return res.status(404).json({
                    message: "Academic session not found."
                });
            }

            await db.promise().query(
                `DELETE FROM Academic_Session
                 WHERE session_id = ?`,
                [sessionId]
            );

            return res.status(200).json({
                message: "Academic session deleted successfully."
            });

        } catch (error) {
            console.error("Delete Academic Session Error:", error);

            if (
                error.code === "ER_ROW_IS_REFERENCED_2" ||
                error.code === "ER_ROW_IS_REFERENCED"
            ) {
                return res.status(409).json({
                    message: "This academic session is linked to other records and cannot be deleted."
                });
            }

            return res.status(500).json({
                message: "A server error occurred while deleting the academic session."
            });
        }
    }
);

/* =====================================================
   SEMESTER VALIDATION
   Fall / Spring: 2022-26-I
   Summer:        2022
===================================================== */

function validateSemesterSession(session) {
    return /^\d{4}-\d{2}-(I|II|III|IV|V|VI|VII|VIII)$/.test(
        session || ""
    );
}

function validateSemesterBody(body) {
    const {
        semester_name,
        academic_session,
        start_date,
        end_date
    } = body;

    if (!["Fall", "Spring", "Summer"].includes(semester_name)) {
        return "Please select a valid semester name.";
    }

    if (semester_name === "Summer") {
        if (!/^\d{4}$/.test(academic_session || "")) {
            return "Summer year must be like 2022.";
        }
    } else {
        if (!validateSemesterSession(academic_session)) {
            return "Fall/Spring session must be like 2022-26-I.";
        }
    }

    if (
        !start_date ||
        !end_date ||
        !/^\d{4}-\d{2}-\d{2}$/.test(start_date) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(end_date)
    ) {
        return "Enter valid start and end dates.";
    }

    const start = new Date(start_date + "T00:00:00Z");
    const end = new Date(end_date + "T00:00:00Z");

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        start.toISOString().slice(0, 10) !== start_date ||
        end.toISOString().slice(0, 10) !== end_date
    ) {
        return "Invalid calendar date.";
    }

    if (start_date > end_date) {
        return "Start date cannot be after end date.";
    }

    return null;
}


/* =====================================================
   CREATE SEMESTER
   POST /semester
===================================================== */

app.post(
    "/semester",
    authMiddleware,
    checkRole(semesterRoles),
    (req, res) => {
        const deptId = req.user.dept_id;
        const {
            program_id,
            semester_name,
            academic_session,
            start_date,
            end_date
        } = req.body;

        const programId = Number(program_id);
        const validationError = validateSemesterBody(req.body);

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found."
            });
        }

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        if (!Number.isInteger(programId) || programId <= 0) {
            return res.status(400).json({
                message: "A valid program_id is required."
            });
        }

        verifySemesterProgram(programId, deptId, (err, validProgram) => {
            if (err) {
                return res.status(500).json({ message: err.message });
            }

            if (!validProgram) {
                return res.status(403).json({
                    message: "Selected program does not belong to your department."
                });
            }

            const sql = `
                SELECT semester_id
                FROM Semester
                WHERE program_id = ?
                  AND semester_name = ?
                  AND academic_session = ?
                LIMIT 1
            `;

            db.query(
                sql,
                [programId, semester_name, academic_session],
                (err, rows) => {
                    if (err) {
                        return res.status(500).json({
                            message: err.message
                        });
                    }

                    if (rows.length > 0) {
                        return res.status(409).json({
                            message: "This semester already exists for the selected program."
                        });
                    }

                    const insertSql = `
                        INSERT INTO Semester
                        (
                            semester_name,
                            academic_session,
                            start_date,
                            end_date,
                            dept_id,
                            program_id
                        )
                        VALUES (?, ?, ?, ?, ?, ?)
                    `;

                    db.query(
                        insertSql,
                        [
                            semester_name,
                            academic_session,
                            start_date,
                            end_date,
                            deptId,
                            programId
                        ],
                        (err, result) => {
                            if (err) {
                                return res.status(500).json({
                                    message: err.message
                                });
                            }

                            return res.status(201).json({
                                message: "Semester created successfully.",
                                semester_id: result.insertId
                            });
                        }
                    );
                }
            );
        });
    }
);


/* =====================================================
   READ SEMESTERS
   GET /semester?program_id=13&session=2022-26
===================================================== */

app.get(
    "/semester",
    authMiddleware,
    checkRole(["admin", "teacher", "student"]),
    (req, res) => {

        const deptId = req.user.dept_id;
        const programId = Number(req.query.program_id);
        const session = req.query.session;

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found."
            });
        }

        if (!Number.isInteger(programId) || programId <= 0) {
            return res.status(400).json({
                message: "A valid program_id is required."
            });
        }

        if (!/^\d{4}-\d{2}$/.test(session || "")) {
            return res.status(400).json({
                message: "Academic session must be like 2022-26."
            });
        }

        verifySemesterProgram(programId, deptId, (err, validProgram) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (!validProgram) {
                return res.status(403).json({
                    message: "Program does not belong to your department."
                });
            }

            const sql = `
                SELECT
                    semester_id,
                    semester_name,
                    academic_session,
                    DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
                    DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date,
                    program_id
                FROM Semester
                WHERE dept_id = ?
                  AND program_id = ?
                  AND (
                      (
                          semester_name IN ('Fall', 'Spring')
                          AND academic_session LIKE CONCAT(?, '-%')
                      )
                      OR semester_name = 'Summer'
                  )
                ORDER BY
                    CASE semester_name
                        WHEN 'Fall' THEN 1
                        WHEN 'Spring' THEN 2
                        WHEN 'Summer' THEN 3
                        ELSE 4
                    END,
                    semester_id
            `;

            db.query(
                sql,
                [deptId, programId, session],
                (err, rows) => {

                    if (err) {
                        console.error("GET /semester error:", err);

                        return res.status(500).json({
                            message: err.message
                        });
                    }

                    return res.json(rows);
                }
            );
        });
    }
);

/* =====================================================
   UPDATE SEMESTER
   PUT /semester/:id
===================================================== */

app.put(
    "/semester/:id",
    authMiddleware,
    checkRole(semesterRoles),
    (req, res) => {
        const deptId = req.user.dept_id;
        const semesterId = Number(req.params.id);
        const programId = Number(req.body.program_id);

        const {
            semester_name,
            academic_session,
            start_date,
            end_date
        } = req.body;

        const validationError = validateSemesterBody(req.body);

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found."
            });
        }

        if (!Number.isInteger(semesterId) || semesterId <= 0) {
            return res.status(400).json({
                message: "Invalid semester ID."
            });
        }

        if (!Number.isInteger(programId) || programId <= 0) {
            return res.status(400).json({
                message: "A valid program_id is required."
            });
        }

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        verifySemesterProgram(programId, deptId, (err, validProgram) => {
            if (err) {
                return res.status(500).json({ message: err.message });
            }

            if (!validProgram) {
                return res.status(403).json({
                    message: "Invalid selected program."
                });
            }

            const duplicateSql = `
                SELECT semester_id
                FROM Semester
                WHERE program_id = ?
                  AND semester_name = ?
                  AND academic_session = ?
                  AND semester_id <> ?
                LIMIT 1
            `;

            db.query(
                duplicateSql,
                [programId, semester_name, academic_session, semesterId],
                (err, rows) => {
                    if (err) {
                        return res.status(500).json({
                            message: err.message
                        });
                    }

                    if (rows.length > 0) {
                        return res.status(409).json({
                            message: "Another semester with this name and session already exists."
                        });
                    }

                    const updateSql = `
                        UPDATE Semester
                        SET semester_name = ?,
                            academic_session = ?,
                            start_date = ?,
                            end_date = ?
                        WHERE semester_id = ?
                          AND dept_id = ?
                          AND program_id = ?
                    `;

                    db.query(
                        updateSql,
                        [
                            semester_name,
                            academic_session,
                            start_date,
                            end_date,
                            semesterId,
                            deptId,
                            programId
                        ],
                        (err, result) => {
                            if (err) {
                                return res.status(500).json({
                                    message: err.message
                                });
                            }

                            if (result.affectedRows === 0) {
                                return res.status(404).json({
                                    message: "Semester not found for this program."
                                });
                            }

                            return res.json({
                                message: "Semester updated successfully."
                            });
                        }
                    );
                }
            );
        });
    }
);


/* =====================================================
   DELETE SEMESTER
   DELETE /semester/:id?program_id=13
===================================================== */

app.delete(
    "/semester/:id",
    authMiddleware,
    checkRole(semesterRoles),
    (req, res) => {
        const deptId = req.user.dept_id;
        const semesterId = Number(req.params.id);
        const programId = Number(req.query.program_id);

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found."
            });
        }

        if (
            !Number.isInteger(semesterId) ||
            semesterId <= 0 ||
            !Number.isInteger(programId) ||
            programId <= 0
        ) {
            return res.status(400).json({
                message: "Valid semester ID and program_id are required."
            });
        }

        verifySemesterProgram(programId, deptId, (err, validProgram) => {
            if (err) {
                return res.status(500).json({ message: err.message });
            }

            if (!validProgram) {
                return res.status(403).json({
                    message: "Program does not belong to your department."
                });
            }

            const sql = `
                DELETE FROM Semester
                WHERE semester_id = ?
                  AND dept_id = ?
                  AND program_id = ?
            `;

            db.query(
                sql,
                [semesterId, deptId, programId],
                (err, result) => {
                    if (err) {
                        if (err.code === "ER_ROW_IS_REFERENCED_2") {
                            return res.status(409).json({
                                message: "Semester is linked to other records and cannot be deleted."
                            });
                        }

                        return res.status(500).json({
                            message: err.message
                        });
                    }

                    if (result.affectedRows === 0) {
                        return res.status(404).json({
                            message: "Semester not found for this program."
                        });
                    }

                    return res.json({
                        message: "Semester deleted successfully."
                    });
                }
            );
        });
    }
);


/* ================= CREATE (ASSIGN COURSE) ================= */

/* ================= CREATE (ASSIGN COURSE) ================= */

app.post(
    "/program-course",
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const { program_id, course_id, semester_id } = req.body;
        const dept_id = req.user.dept_id;

        // Validate required fields
        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        if (!program_id || !course_id || !semester_id) {
            return res.status(400).json({
                message: "Program, Course and Semester are required"
            });
        }

        const programId = Number(program_id);
        const courseId = Number(course_id);
        const semesterId = Number(semester_id);

        if (
            !Number.isInteger(programId) || programId <= 0 ||
            !Number.isInteger(courseId) || courseId <= 0 ||
            !Number.isInteger(semesterId) || semesterId <= 0
        ) {
            return res.status(400).json({
                message: "Invalid Program, Course or Semester ID"
            });
        }

        // Verify program, semester and course
        const checkSql = `
            SELECT
                p.program_id,
                s.semester_id,
                c.course_id
            FROM Program p
            JOIN Semester s
                ON s.program_id = p.program_id
               AND s.dept_id = p.dept_id
            JOIN Course c
                ON c.course_id = ?
            WHERE p.program_id = ?
              AND s.semester_id = ?
              AND p.dept_id = ?
        `;

        db.query(
            checkSql,
            [courseId, programId, semesterId, dept_id],
            (checkErr, rows) => {

                if (checkErr) {
                    console.error(
                        "PROGRAM COURSE VALIDATION ERROR:",
                        checkErr
                    );

                    return res.status(500).json({
                        message: "Error checking Program, Course and Semester",
                        error: checkErr.sqlMessage || checkErr.message,
                        code: checkErr.code || "UNKNOWN"
                    });
                }

                if (!rows || rows.length === 0) {
                    return res.status(400).json({
                        message:
                            "Selected Program, Course or Semester is invalid, or does not belong to your department."
                    });
                }

                // Assign course to program and semester
                const insertSql = `
                    INSERT INTO Program_Course
                        (program_id, course_id, semester_id)
                    VALUES (?, ?, ?)
                `;

                db.query(
                    insertSql,
                    [programId, courseId, semesterId],
                    (insertErr, result) => {

                        if (insertErr) {
                            console.error(
                                "PROGRAM COURSE INSERT ERROR:",
                                insertErr
                            );

                            if (insertErr.code === "ER_DUP_ENTRY") {
                                return res.status(409).json({
                                    message:
                                        "This course is already assigned to this program and semester.",
                                    code: insertErr.code
                                });
                            }

                            return res.status(500).json({
                                message: "Error assigning course",
                                error:
                                    insertErr.sqlMessage ||
                                    insertErr.message ||
                                    "Unknown database error",
                                code: insertErr.code || "UNKNOWN"
                            });
                        }

                        return res.status(201).json({
                            message: "Course assigned successfully",
                            affectedRows: result.affectedRows
                        });
                    }
                );
            }
        );
    }
);

/* ================ GET PROGRAM COURSES ================ */

app.get(
    "/program-course",
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const deptId = req.user.dept_id;
        const programId = Number(req.query.program_id);
        const session = req.query.session;

        // Validate department
        if (!deptId) {
            return res.status(400).json({
                message: "Department not found."
            });
        }

        // Validate selected program
        if (!Number.isInteger(programId) || programId <= 0) {
            return res.status(400).json({
                message: "Please select a valid program."
            });
        }

        // Validate academic session, e.g. 2021-25 or 2022-26
        if (!session || !/^\d{4}-\d{2}$/.test(session)) {
            return res.status(400).json({
                message: "Please select a valid academic session."
            });
        }

        const sql = `
            SELECT
                pc.program_id,
                p.program_name,
                pc.course_id,
                c.course_code,
                c.title,
                c.credit_hours,
                pc.semester_id,
                s.semester_name,
                s.academic_session

            FROM Program_Course pc

            INNER JOIN Program p
                ON p.program_id = pc.program_id

            INNER JOIN Course c
                ON c.course_id = pc.course_id

            INNER JOIN Semester s
                ON s.semester_id = pc.semester_id

            WHERE
                p.dept_id = ?
                AND pc.program_id = ?
                AND s.program_id = pc.program_id
                AND s.dept_id = ?
                AND s.academic_session LIKE CONCAT(?, '-%')

            ORDER BY
                s.semester_id ASC,
                c.title ASC
        `;

        db.query(
            sql,
            [deptId, programId, deptId, session],
            (err, results) => {

                if (err) {
                    console.error(
                        "Error loading program courses:",
                        err
                    );

                    return res.status(500).json({
                        message: "Failed to load program courses."
                    });
                }

                return res.status(200).json(results);
            }
        );
    }
);

// ======================================================
// GET COURSES FOR PROGRAM COURSE DROPDOWN
// ======================================================

app.get(
    '/program-course/courses',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        /*
         * Course table does not have dept_id.
         * Therefore courses are identified through
         * Program_Course -> Program -> Department.
         *
         * Existing courses already linked to this
         * department will appear here.
         */

        const sql = `
            SELECT DISTINCT
                c.course_id,
                c.course_code,
                c.title,
                c.credit_hours

            FROM Course c

            JOIN Program_Course pc
                ON c.course_id = pc.course_id

            JOIN Program p
                ON pc.program_id = p.program_id

            WHERE p.dept_id = ?

            ORDER BY c.title
        `;

        db.query(sql, [dept_id], (err, results) => {

            if (err) {
                console.log(err);

                return res.status(500).send(
                    "❌ Error fetching courses"
                );
            }

            res.json(results);
        });
    }
);


// ======================================================
// GET DEPARTMENT PROGRAMS
// ======================================================

app.get(
    '/program-course/programs',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        const sql = `
            SELECT
                program_id,
                program_name,
                dept_id

            FROM Program

            WHERE dept_id = ?

            ORDER BY program_name
        `;

        db.query(sql, [dept_id], (err, results) => {

            if (err) {
                console.log(err);

                return res.status(500).send(
                    "❌ Error fetching programs"
                );
            }

            res.json(results);
        });
    }
);

/* =====================================================
// GET SEMESTERS FOR PROGRAM COURSE DROPDOWN
// Fall/Spring: selected program + academic session
// Summer: selected program, any year
===================================================== */

app.get(
    "/program-course/semesters",
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const dept_id = req.user.dept_id;
        const programId = Number(req.query.program_id);
        const session = req.query.session;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found."
            });
        }

        if (!Number.isInteger(programId) || programId <= 0) {
            return res.status(400).json({
                message: "Please select a valid program."
            });
        }

        if (!/^\d{4}-\d{2}$/.test(session || "")) {
            return res.status(400).json({
                message: "Please select a valid academic session."
            });
        }

        const sql = `
            SELECT
                semester_id,
                semester_name,
                academic_session,
                start_date,
                end_date
            FROM Semester
            WHERE dept_id = ?
              AND program_id = ?
              AND (
                    (
                        semester_name IN ('Fall', 'Spring')
                        AND academic_session LIKE CONCAT(?, '-%')
                    )
                    OR semester_name = 'Summer'
              )
            ORDER BY
                CASE semester_name
                    WHEN 'Fall' THEN 1
                    WHEN 'Spring' THEN 2
                    WHEN 'Summer' THEN 3
                    ELSE 4
                END,
                academic_session,
                semester_id
        `;

        db.query(
            sql,
            [dept_id, programId, session],
            (err, results) => {

                if (err) {
                    console.error(
                        "Program Course Semester Dropdown Error:",
                        err
                    );

                    return res.status(500).json({
                        message: "Failed to load semesters."
                    });
                }

                return res.json(results);
            }
        );
    }
);

// ======================================================
// UPDATE PROGRAM COURSE
// ======================================================

app.put(
    '/program-course',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const {
            program_id,
            course_id,
            semester_id,
            new_course_id,
            new_semester_id
        } = req.body;

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).send(
                "❌ Department not found"
            );
        }

        if (
            !program_id ||
            !course_id ||
            !semester_id ||
            !new_course_id ||
            !new_semester_id
        ) {
            return res.status(400).send(
                "❌ Required data is missing"
            );
        }

        /*
         * Check existing Program Course belongs
         * to logged-in department.
         */
        const checkSql = `
            SELECT pc.program_id
            FROM Program_Course pc

            JOIN Program p
                ON pc.program_id = p.program_id

            JOIN Semester s
                ON pc.semester_id = s.semester_id

            WHERE pc.program_id = ?
            AND pc.course_id = ?
            AND pc.semester_id = ?

            AND p.dept_id = ?
            AND s.dept_id = ?
        `;

        db.query(
            checkSql,
            [
                program_id,
                course_id,
                semester_id,
                dept_id,
                dept_id
            ],
            (checkErr, checkResults) => {

                if (checkErr) {
                    console.log(checkErr);

                    return res.status(500).send(
                        "❌ Error checking program course"
                    );
                }

                if (checkResults.length === 0) {
                    return res.status(403).send(
                        "❌ This Program Course does not belong to your department"
                    );
                }

                /*
                 * Check new semester belongs to
                 * logged-in department.
                 */
                const semesterCheckSql = `
                    SELECT semester_id
                    FROM Semester
                    WHERE semester_id = ?
                    AND dept_id = ?
                `;

                db.query(
                    semesterCheckSql,
                    [new_semester_id, dept_id],
                    (semesterErr, semesterResults) => {

                        if (semesterErr) {
                            console.log(semesterErr);

                            return res.status(500).send(
                                "❌ Error checking semester"
                            );
                        }

                        if (semesterResults.length === 0) {
                            return res.status(403).send(
                                "❌ New semester does not belong to your department"
                            );
                        }

                        const sql = `
                            UPDATE Program_Course

                            SET
                                course_id = ?,
                                semester_id = ?

                            WHERE
                                program_id = ?
                                AND course_id = ?
                                AND semester_id = ?
                        `;

                        db.query(
                            sql,
                            [
                                new_course_id,
                                new_semester_id,
                                program_id,
                                course_id,
                                semester_id
                            ],
                            (err, result) => {

                                if (err) {
                                    console.log(err);

                                    return res.status(500).send(
                                        "❌ Error updating program course"
                                    );
                                }

                                if (result.affectedRows === 0) {
                                    return res.status(404).send(
                                        "❌ Program Course record not found"
                                    );
                                }

                                res.send(
                                    "✅ Program Course updated successfully"
                                );
                            }
                        );
                    }
                );
            }
        );
    }
);


// ======================================================
// DELETE PROGRAM COURSE
// ======================================================

app.delete(
    '/program-course',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const {
            program_id,
            course_id,
            semester_id
        } = req.body;

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).send(
                "❌ Department not found"
            );
        }

        if (!program_id || !course_id || !semester_id) {
            return res.status(400).send(
                "❌ Required data is missing"
            );
        }

        /*
         * Make sure this record belongs
         * to logged-in department.
         */
        const checkSql = `
            SELECT pc.program_id

            FROM Program_Course pc

            JOIN Program p
                ON pc.program_id = p.program_id

            JOIN Semester s
                ON pc.semester_id = s.semester_id

            WHERE pc.program_id = ?
            AND pc.course_id = ?
            AND pc.semester_id = ?

            AND p.dept_id = ?
            AND s.dept_id = ?
        `;

        db.query(
            checkSql,
            [
                program_id,
                course_id,
                semester_id,
                dept_id,
                dept_id
            ],
            (checkErr, checkResults) => {

                if (checkErr) {
                    console.log(checkErr);

                    return res.status(500).send(
                        "❌ Error checking program course"
                    );
                }

                if (checkResults.length === 0) {
                    return res.status(403).send(
                        "❌ This Program Course does not belong to your department"
                    );
                }

                const sql = `
                    DELETE FROM Program_Course

                    WHERE
                        program_id = ?
                        AND course_id = ?
                        AND semester_id = ?
                `;

                db.query(
                    sql,
                    [
                        program_id,
                        course_id,
                        semester_id
                    ],
                    (err, result) => {

                        if (err) {
                            console.log(err);

                            return res.status(500).send(
                                "❌ Error deleting program course"
                            );
                        }

                        if (result.affectedRows === 0) {
                            return res.status(404).send(
                                "❌ Program Course record not found"
                            );
                        }

                        res.send(
                            "✅ Program Course deleted successfully"
                        );
                    }
                );
            }
        );
    }
);
// ================= COURSE OFFERING CRUD =================


// ================= CREATE (POST) =================
app.post(
    '/course-offering',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const { course_id, teacher_id, semester_id, section } = req.body;
        const dept_id = req.user.dept_id;

        if (!course_id || !teacher_id || !semester_id || !section) {
            return res.status(400).json({
                message: "Course, teacher, semester and section are required"
            });
        }

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        // Check that course, teacher and semester belong to
        // the logged-in admin's department
        const checkSql = `
            SELECT co_check.course_id
            FROM
            (
                SELECT DISTINCT pc.course_id
                FROM Program_Course pc
                JOIN Program p
                    ON pc.program_id = p.program_id
                WHERE p.dept_id = ?
            ) co_check
            JOIN Teacher t
                ON t.teacher_id = ?
            JOIN Semester s
                ON s.semester_id = ?
            WHERE co_check.course_id = ?
            AND t.dept_id = ?
            AND s.dept_id = ?
        `;

        db.query(
            checkSql,
            [
                dept_id,
                teacher_id,
                semester_id,
                course_id,
                dept_id,
                dept_id
            ],
            (err, results) => {

                if (err) {
                    console.log(err);
                    return res.status(500).json({
                        message: "Error validating course offering"
                    });
                }

                if (results.length === 0) {
                    return res.status(403).json({
                        message:
                            "You can only create course offerings for your own department"
                    });
                }

                const sql = `
                    INSERT INTO Course_Offering
                    (course_id, teacher_id, semester_id, section)
                    VALUES (?, ?, ?, ?)
                `;

                db.query(
                    sql,
                    [
                        course_id,
                        teacher_id,
                        semester_id,
                        section.trim()
                    ],
                    (err, result) => {

                        if (err) {
                            console.log(err);

                            return res.status(500).json({
                                message: "Error inserting course offering"
                            });
                        }

                        res.status(201).json({
                            message: "Course Offering created successfully",
                            offering_id: result.insertId
                        });
                    }
                );
            }
        );
    }
);
// =====================================================
// BULK ENROLLMENT
// =====================================================

app.post(
    "/enrollment/bulk",
    authMiddleware,
    checkRole(["admin"]),
    async (req, res) => {

        try {
            const { offering_id } = req.body;
            const dept_id = req.user.dept_id;

            if (!offering_id) {
                return res.status(400).json({
                    message: "Please select a course offering."
                });
            }

            if (!dept_id) {
                return res.status(403).json({
                    message: "Department information is missing."
                });
            }

            // 1. Verify offering belongs to admin department
            const [offerings] = await db.promise().query(
                `
                SELECT
                    co.offering_id,
                    co.course_id,
                    co.semester_id
                FROM Course_Offering co
                JOIN Teacher t
                    ON t.teacher_id = co.teacher_id
                JOIN Semester s
                    ON s.semester_id = co.semester_id
                WHERE co.offering_id = ?
                  AND t.dept_id = ?
                  AND s.dept_id = ?
                `,
                [offering_id, dept_id, dept_id]
            );

            if (offerings.length === 0) {
                return res.status(404).json({
                    message: "Course offering not found in your department."
                });
            }

            const offering = offerings[0];

            // 2. Find eligible students using existing mappings
            const [students] = await db.promise().query(
                `
                SELECT DISTINCT st.student_id
                FROM Student st
                JOIN Program p
                    ON p.program_id = st.program_id
                JOIN Program_Course pc
                    ON pc.program_id = p.program_id
                WHERE p.dept_id = ?
                  AND pc.course_id = ?
                  AND pc.semester_id = ?
                `,
                [
                    dept_id,
                    offering.course_id,
                    offering.semester_id
                ]
            );

            if (students.length === 0) {
                return res.status(400).json({
                    message:
                        "No eligible students found. Check the Program Course course-semester mapping."
                });
            }

            let enrolled = 0;
            let skipped = 0;

            // 3. Enroll students who are not already enrolled
            for (const student of students) {

                const [existing] = await db.promise().query(
                    `
                    SELECT enrollment_id
                    FROM Enrollment
                    WHERE student_id = ?
                      AND offering_id = ?
                    LIMIT 1
                    `,
                    [student.student_id, offering_id]
                );

                if (existing.length > 0) {
                    skipped++;
                    continue;
                }

                await db.promise().query(
                    `
                    INSERT INTO Enrollment
                        (student_id, offering_id, enroll_date)
                    VALUES (?, ?, CURDATE())
                    `,
                    [student.student_id, offering_id]
                );

                enrolled++;
            }

            return res.status(200).json({
                message: "Bulk enrollment completed.",
                eligible_students: students.length,
                enrolled,
                skipped
            });

        } catch (error) {
            console.error("BULK ENROLLMENT ERROR:", error);

            return res.status(500).json({
                message: "Bulk enrollment failed.",
                error: error.message
            });
        }
    }
);

// ================= READ ALL (GET) =================
app.get(
    '/course-offering',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        const sql = `
            SELECT
                co.offering_id,
                co.course_id,
                c.title AS course_name,
                co.teacher_id,
                t.name AS teacher_name,
                co.semester_id,
                s.semester_name,
                s.academic_session,
                co.section
            FROM Course_Offering co

            JOIN Course c
                ON co.course_id = c.course_id

            JOIN Teacher t
                ON co.teacher_id = t.teacher_id

            JOIN Semester s
                ON co.semester_id = s.semester_id

            WHERE t.dept_id = ?
            AND s.dept_id = ?

            ORDER BY s.academic_session, c.title
        `;

        db.query(sql, [dept_id, dept_id], (err, results) => {

            if (err) {
                console.log(err);

                return res.status(500).json({
                    message: "Error fetching course offerings"
                });
            }

            res.json(results);
        });
    }
);


// ================= READ SINGLE (GET) =================
app.get(
    '/course-offering/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const { id } = req.params;
        const dept_id = req.user.dept_id;

        const sql = `
            SELECT
                co.offering_id,
                co.course_id,
                co.teacher_id,
                co.semester_id,
                co.section
            FROM Course_Offering co

            JOIN Teacher t
                ON co.teacher_id = t.teacher_id

            JOIN Semester s
                ON co.semester_id = s.semester_id

            WHERE co.offering_id = ?
            AND t.dept_id = ?
            AND s.dept_id = ?
        `;

        db.query(
            sql,
            [id, dept_id, dept_id],
            (err, results) => {

                if (err) {
                    console.log(err);

                    return res.status(500).json({
                        message: "Error fetching course offering"
                    });
                }

                if (results.length === 0) {
                    return res.status(404).json({
                        message: "Course Offering not found"
                    });
                }

                res.json(results[0]);
            }
        );
    }
);


// ================= UPDATE (PUT) =================
app.put(
    '/course-offering/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const { id } = req.params;
        const {
            course_id,
            teacher_id,
            semester_id,
            section
        } = req.body;

        const dept_id = req.user.dept_id;

        if (!course_id || !teacher_id || !semester_id || !section) {
            return res.status(400).json({
                message: "Course, teacher, semester and section are required"
            });
        }

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        // First check existing offering belongs to admin's department
        const checkExistingSql = `
            SELECT co.offering_id
            FROM Course_Offering co
            JOIN Teacher t
                ON co.teacher_id = t.teacher_id
            JOIN Semester s
                ON co.semester_id = s.semester_id
            WHERE co.offering_id = ?
            AND t.dept_id = ?
            AND s.dept_id = ?
        `;

        db.query(
            checkExistingSql,
            [id, dept_id, dept_id],
            (err, existing) => {

                if (err) {
                    console.log(err);

                    return res.status(500).json({
                        message: "Error checking course offering"
                    });
                }

                if (existing.length === 0) {
                    return res.status(404).json({
                        message: "Course Offering not found"
                    });
                }

                // Check new values belong to same department
                const checkNewSql = `
                    SELECT DISTINCT pc.course_id
                    FROM Program_Course pc

                    JOIN Program p
                        ON pc.program_id = p.program_id

                    JOIN Teacher t
                        ON t.teacher_id = ?

                    JOIN Semester s
                        ON s.semester_id = ?

                    WHERE p.dept_id = ?
                    AND pc.course_id = ?
                    AND t.dept_id = ?
                    AND s.dept_id = ?
                `;

                db.query(
                    checkNewSql,
                    [
                        teacher_id,
                        semester_id,
                        dept_id,
                        course_id,
                        dept_id,
                        dept_id
                    ],
                    (err, valid) => {

                        if (err) {
                            console.log(err);

                            return res.status(500).json({
                                message:
                                    "Error validating updated course offering"
                            });
                        }

                        if (valid.length === 0) {
                            return res.status(403).json({
                                message:
                                    "You can only use data from your own department"
                            });
                        }

                        const sql = `
                            UPDATE Course_Offering
                            SET
                                course_id = ?,
                                teacher_id = ?,
                                semester_id = ?,
                                section = ?
                            WHERE offering_id = ?
                        `;

                        db.query(
                            sql,
                            [
                                course_id,
                                teacher_id,
                                semester_id,
                                section.trim(),
                                id
                            ],
                            (err, result) => {

                                if (err) {
                                    console.log(err);

                                    return res.status(500).json({
                                        message:
                                            "Error updating course offering"
                                    });
                                }

                                res.json({
                                    message:
                                        "Course Offering updated successfully"
                                });
                            }
                        );
                    }
                );
            }
        );
    }
);


// ================= DELETE =================
app.delete(
    '/course-offering/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const { id } = req.params;
        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        // Delete only if offering belongs to logged-in
        // admin's department
        const sql = `
            DELETE co
            FROM Course_Offering co

            JOIN Teacher t
                ON co.teacher_id = t.teacher_id

            JOIN Semester s
                ON co.semester_id = s.semester_id

            WHERE co.offering_id = ?
            AND t.dept_id = ?
            AND s.dept_id = ?
        `;

        db.query(
            sql,
            [id, dept_id, dept_id],
            (err, result) => {

                if (err) {
                    console.log(err);

                    return res.status(500).json({
                        message: "Error deleting course offering"
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: "Course Offering not found"
                    });
                }

                res.json({
                    message:
                        "Course Offering deleted successfully"
                });
            }
        );
    }
);

/* =====================================================
   ENROLLMENT ROUTES
   ===================================================== */

// ================= CREATE ENROLLMENT =================
app.post(
    '/enrollment',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {
        const { student_id, offering_id } = req.body;
        const deptId = req.user.dept_id;

        const studentId = Number(student_id);
        const offeringId = Number(offering_id);

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        if (
            !student_id || !offering_id ||
            !Number.isInteger(studentId) || studentId <= 0 ||
            !Number.isInteger(offeringId) || offeringId <= 0
        ) {
            return res.status(400).json({
                message: "Valid Student and Course Offering are required"
            });
        }

        // Verify student belongs to this department
        const studentSql = `
            SELECT s.student_id, s.program_id
            FROM Student s
            JOIN Program p ON s.program_id = p.program_id
            WHERE s.student_id = ?
              AND p.dept_id = ?
        `;

        db.query(studentSql, [studentId, deptId], (err, students) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error checking student"
                });
            }

            if (!students.length) {
                return res.status(403).json({
                    message: "Student does not belong to your department"
                });
            }

            const programId = students[0].program_id;

            // Verify offering, teacher, semester and course
            // belong to this department and retrieve course_id
            const offeringSql = `
                SELECT co.offering_id, co.course_id
                FROM Course_Offering co
                JOIN Teacher t ON co.teacher_id = t.teacher_id
                JOIN Semester sem ON co.semester_id = sem.semester_id
                JOIN Program_Course pc ON pc.course_id = co.course_id
                JOIN Program p ON p.program_id = pc.program_id
                WHERE co.offering_id = ?
                  AND t.dept_id = ?
                  AND sem.dept_id = ?
                  AND p.dept_id = ?
                  AND p.program_id = ?
                LIMIT 1
            `;

            db.query(
                offeringSql,
                [offeringId, deptId, deptId, deptId, programId],
                (err, offerings) => {
                    if (err) {
                        console.error(err);
                        return res.status(500).json({
                            message: "Error validating course offering"
                        });
                    }

                    if (!offerings.length) {
                        return res.status(403).json({
                            message: "This course offering is not valid for the student's program or department"
                        });
                    }

                    // Prevent duplicate enrollment
                    const duplicateSql = `
                        SELECT enrollment_id
                        FROM Enrollment
                        WHERE student_id = ?
                          AND offering_id = ?
                        LIMIT 1
                    `;

                    db.query(
                        duplicateSql,
                        [studentId, offeringId],
                        (err, duplicates) => {
                            if (err) {
                                console.error(err);
                                return res.status(500).json({
                                    message: "Error checking existing enrollment"
                                });
                            }

                            if (duplicates.length) {
                                return res.status(409).json({
                                    message: "Already enrolled in this course offering"
                                });
                            }

                            const insertSql = `
                                INSERT INTO Enrollment
                                    (student_id, offering_id, enroll_date)
                                VALUES (?, ?, CURDATE())
                            `;

                            db.query(
                                insertSql,
                                [studentId, offeringId],
                                (err, result) => {
                                    if (err) {
                                        console.error(err);

                                        if (err.code === "ER_DUP_ENTRY") {
                                            return res.status(409).json({
                                                message: "Already enrolled in this course offering"
                                            });
                                        }

                                        return res.status(500).json({
                                            message: "Error inserting enrollment"
                                        });
                                    }

                                    return res.status(201).json({
                                        message: "Enrollment created successfully",
                                        enrollment_id: result.insertId
                                    });
                                }
                            );
                        }
                    );
                }
            );
        });
    }
);

/* ================= GET DEPARTMENT ENROLLMENTS ================= */

app.get(
    "/enrollment",
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {
        const deptId = req.user.dept_id;

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        const sql = `
            SELECT
                e.enrollment_id,
                e.student_id,
                e.offering_id,

                s.program_id,
                s.session_id,
                ac.session_name AS student_session_name,

                s.name AS student_name,
                s.registration_no,
                s.roll_no,

                co.course_id,
                co.semester_id,

                c.title AS course_title,
                co.section,

                sem.semester_name,
                sem.academic_session,
                e.enroll_date

            FROM Enrollment e

            JOIN Student s
                ON e.student_id = s.student_id

            JOIN Program p
                ON s.program_id = p.program_id

            LEFT JOIN academic_session ac
                ON s.session_id = ac.session_id

            JOIN Course_Offering co
                ON e.offering_id = co.offering_id

            JOIN Course c
                ON co.course_id = c.course_id

            JOIN Teacher t
                ON co.teacher_id = t.teacher_id

            JOIN Semester sem
                ON co.semester_id = sem.semester_id

            WHERE p.dept_id = ?
              AND t.dept_id = ?
              AND sem.dept_id = ?

            ORDER BY e.enrollment_id DESC
        `;

        db.query(
            sql,
            [deptId, deptId, deptId],
            (err, results) => {
                if (err) {
                    console.error(
                        "GET ENROLLMENTS ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message: "Error fetching enrollments"
                    });
                }

                return res.json(results);
            }
        );
    }
);

// ================= GET SINGLE ENROLLMENT =================
app.get(
    '/enrollment/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {
        const { id } = req.params;
        const deptId = req.user.dept_id;

        const sql = `
            SELECT
                e.enrollment_id,
                e.student_id,
                e.offering_id
            FROM Enrollment e
            JOIN Student s ON e.student_id = s.student_id
            JOIN Program p ON s.program_id = p.program_id
            JOIN Course_Offering co ON e.offering_id = co.offering_id
            JOIN Teacher t ON co.teacher_id = t.teacher_id
            JOIN Semester sem ON co.semester_id = sem.semester_id
            WHERE e.enrollment_id = ?
              AND p.dept_id = ?
              AND t.dept_id = ?
              AND sem.dept_id = ?
        `;

        db.query(sql, [id, deptId, deptId, deptId], (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error fetching enrollment"
                });
            }

            if (!results.length) {
                return res.status(404).json({
                    message: "Enrollment not found in your department"
                });
            }

            res.json(results[0]);
        });
    }
);


// ================= UPDATE ENROLLMENT =================
app.put(
    '/enrollment/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {
        const { id } = req.params;
        const { student_id, offering_id } = req.body;
        const deptId = req.user.dept_id;

        const studentId = Number(student_id);
        const offeringId = Number(offering_id);

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        if (
            !student_id || !offering_id ||
            !Number.isInteger(studentId) || studentId <= 0 ||
            !Number.isInteger(offeringId) || offeringId <= 0
        ) {
            return res.status(400).json({
                message: "Valid Student and Course Offering are required"
            });
        }

        // Check existing enrollment belongs to this department
        const existingSql = `
            SELECT e.enrollment_id
            FROM Enrollment e
            JOIN Student s ON e.student_id = s.student_id
            JOIN Program p ON s.program_id = p.program_id
            JOIN Course_Offering co ON e.offering_id = co.offering_id
            JOIN Teacher t ON co.teacher_id = t.teacher_id
            JOIN Semester sem ON co.semester_id = sem.semester_id
            WHERE e.enrollment_id = ?
              AND p.dept_id = ?
              AND t.dept_id = ?
              AND sem.dept_id = ?
        `;

        db.query(
            existingSql,
            [id, deptId, deptId, deptId],
            (err, existing) => {
                if (err) {
                    console.error(err);
                    return res.status(500).json({
                        message: "Error checking enrollment"
                    });
                }

                if (!existing.length) {
                    return res.status(404).json({
                        message: "Enrollment not found in your department"
                    });
                }

                // Validate student and program
                const studentSql = `
                    SELECT s.student_id, s.program_id
                    FROM Student s
                    JOIN Program p ON s.program_id = p.program_id
                    WHERE s.student_id = ?
                      AND p.dept_id = ?
                `;

                db.query(studentSql, [studentId, deptId], (err, students) => {
                    if (err) {
                        console.error(err);
                        return res.status(500).json({
                            message: "Error checking student"
                        });
                    }

                    if (!students.length) {
                        return res.status(403).json({
                            message: "Student does not belong to your department"
                        });
                    }

                    const programId = students[0].program_id;

                    // Validate new offering for this program
                    const offeringSql = `
                        SELECT co.offering_id
                        FROM Course_Offering co
                        JOIN Teacher t ON co.teacher_id = t.teacher_id
                        JOIN Semester sem ON co.semester_id = sem.semester_id
                        JOIN Program_Course pc ON pc.course_id = co.course_id
                        JOIN Program p ON p.program_id = pc.program_id
                        WHERE co.offering_id = ?
                          AND t.dept_id = ?
                          AND sem.dept_id = ?
                          AND p.dept_id = ?
                          AND p.program_id = ?
                        LIMIT 1
                    `;

                    db.query(
                        offeringSql,
                        [offeringId, deptId, deptId, deptId, programId],
                        (err, offerings) => {
                            if (err) {
                                console.error(err);
                                return res.status(500).json({
                                    message: "Error validating course offering"
                                });
                            }

                            if (!offerings.length) {
                                return res.status(403).json({
                                    message: "This course offering is not valid for the student's program or department"
                                });
                            }

                            // Prevent duplicate except current record
                            const duplicateSql = `
                                SELECT enrollment_id
                                FROM Enrollment
                                WHERE student_id = ?
                                  AND offering_id = ?
                                  AND enrollment_id <> ?
                                LIMIT 1
                            `;

                            db.query(
                                duplicateSql,
                                [studentId, offeringId, id],
                                (err, duplicates) => {
                                    if (err) {
                                        console.error(err);
                                        return res.status(500).json({
                                            message: "Error checking duplicate enrollment"
                                        });
                                    }

                                    if (duplicates.length) {
                                        return res.status(409).json({
                                            message: "Already enrolled in this course offering"
                                        });
                                    }

                                    const updateSql = `
                                        UPDATE Enrollment
                                        SET student_id = ?, offering_id = ?
                                        WHERE enrollment_id = ?
                                    `;

                                    db.query(
                                        updateSql,
                                        [studentId, offeringId, id],
                                        (err) => {
                                            if (err) {
                                                console.error(err);
                                                return res.status(500).json({
                                                    message: "Error updating enrollment"
                                                });
                                            }

                                            res.json({
                                                message: "Enrollment updated successfully"
                                            });
                                        }
                                    );
                                }
                            );
                        }
                    );
                });
            }
        );
    }
);


// ================= DELETE ENROLLMENT =================
app.delete(
    '/enrollment/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {
        const { id } = req.params;
        const deptId = req.user.dept_id;

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        const checkSql = `
            SELECT e.enrollment_id
            FROM Enrollment e
            JOIN Student s ON e.student_id = s.student_id
            JOIN Program p ON s.program_id = p.program_id
            JOIN Course_Offering co ON e.offering_id = co.offering_id
            JOIN Teacher t ON co.teacher_id = t.teacher_id
            JOIN Semester sem ON co.semester_id = sem.semester_id
            WHERE e.enrollment_id = ?
              AND p.dept_id = ?
              AND t.dept_id = ?
              AND sem.dept_id = ?
        `;

        db.query(checkSql, [id, deptId, deptId, deptId], (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error checking enrollment"
                });
            }

            if (!results.length) {
                return res.status(404).json({
                    message: "Enrollment not found in your department"
                });
            }

            db.query(
                `DELETE FROM Enrollment WHERE enrollment_id = ?`,
                [id],
                (err) => {
                    if (err) {
                        console.error(err);
                        return res.status(500).json({
                            message: "Error deleting enrollment"
                        });
                    }

                    res.json({
                        message: "Enrollment deleted successfully"
                    });
                }
            );
        });
    }
);


// ================= STUDENT MY ENROLLMENT =================
app.get(
    '/my-enrollment',
    authMiddleware,
    checkRole(["student"]),
    (req, res) => {
        const userId = req.user.id;

        const sql = `
            SELECT
                e.enrollment_id,
                s.name AS student_name,
                s.registration_no,
                s.roll_no,
                c.title AS course_title,
                co.section,
                sem.semester_name,
                sem.academic_session,
                e.enroll_date
            FROM Enrollment e
            JOIN Student s ON e.student_id = s.student_id
            JOIN Course_Offering co ON e.offering_id = co.offering_id
            JOIN Course c ON co.course_id = c.course_id
            JOIN Semester sem ON co.semester_id = sem.semester_id
            WHERE s.user_id = ?
            ORDER BY e.enrollment_id DESC
        `;

        db.query(sql, [userId], (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error fetching your enrollment"
                });
            }

            res.json(results);
        });
    }
);
// =====================================================
// CLO MANAGEMENT
// =====================================================
app.post(
    '/clo',
    authMiddleware,
    checkRole(["teacher", "admin"]),
    (req, res) => {

        const {
            offering_id,
            clo_code,
            clo_description
        } = req.body;

        if (!offering_id || !clo_code || !clo_description) {
            return res.status(400).send(
                "❌ Offering, CLO Code and CLO Description are required"
            );
        }

        // First find the course from selected offering
        const offeringSql = `
            SELECT course_id
            FROM Course_Offering
            WHERE offering_id = ?
        `;

        db.query(
            offeringSql,
            [offering_id],
            (err, offeringResult) => {

                if (err) {
                    console.log("OFFERING ERROR:", err);

                    return res.status(500).send(
                        "❌ Error finding course offering"
                    );
                }

                if (offeringResult.length === 0) {
                    return res.status(404).send(
                        "❌ Course offering not found"
                    );
                }

                const course_id =
                    offeringResult[0].course_id;

                const insertSql = `
                    INSERT INTO CLO
                    (
                        course_id,
                        clo_code,
                        clo_description
                    )
                    VALUES (?, ?, ?)
                `;

                db.query(
                    insertSql,
                    [
                        course_id,
                        clo_code,
                        clo_description
                    ],
                    (err, result) => {

                        if (err) {
                            console.log("CLO INSERT ERROR:", err);

                            return res.status(500).send(
                                "❌ Error inserting CLO"
                            );
                        }

                        res.status(201).send(
                            "✅ CLO created successfully"
                        );
                    }
                );
            }
        );
    }
);


// ================= GET CLOs BY COURSE OFFERING =================
app.get(
    '/clo/offering/:offering_id',
    authMiddleware,
    checkRole(["teacher", "admin", "student"]),
    (req, res) => {

        const { offering_id } =
            req.params;

        const sql = `
            SELECT
                c.clo_id,
                c.course_id,
                c.clo_code,
                c.clo_description,
                co.title AS course_title
            FROM CLO c

            INNER JOIN Course_Offering cof
                ON c.course_id = cof.course_id

            INNER JOIN Course co
                ON c.course_id = co.course_id

            WHERE cof.offering_id = ?

            ORDER BY c.clo_id
        `;

        db.query(
            sql,
            [offering_id],
            (err, results) => {

                if (err) {
                    console.log("CLO FETCH ERROR:", err);

                    return res.status(500).json({
                        message:
                            "❌ Error fetching CLOs"
                    });
                }

                res.json(results);
            }
        );
    }
);


// ================= GET SINGLE CLO =================
app.get(
    '/clo/:id',
    authMiddleware,
    checkRole(["teacher", "admin", "student"]),
    (req, res) => {

        const sql = `
            SELECT
                c.clo_id,
                c.course_id,
                c.clo_code,
                c.clo_description,
                co.title AS course_title
            FROM CLO c

            INNER JOIN Course co
                ON c.course_id = co.course_id

            WHERE c.clo_id = ?
        `;

        db.query(
            sql,
            [req.params.id],
            (err, results) => {

                if (err) {
                    console.log("CLO GET ERROR:", err);

                    return res.status(500).json({
                        message:
                            "❌ Error fetching CLO"
                    });
                }

                if (results.length === 0) {
                    return res.status(404).json({
                        message:
                            "❌ CLO not found"
                    });
                }

                res.json(results[0]);
            }
        );
    }
);
// ================= UPDATE CLO =================
app.put(
    '/clo/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const {
            clo_code,
            clo_description
        } = req.body;

        if (!clo_code || !clo_description) {
            return res.status(400).send(
                "❌ CLO Code and CLO Description are required"
            );
        }

        const sql = `
            UPDATE CLO
            SET
                clo_code = ?,
                clo_description = ?
            WHERE clo_id = ?
        `;

        db.query(
            sql,
            [
                clo_code,
                clo_description,
                req.params.id
            ],
            (err, result) => {

                if (err) {
                    console.log(
                        "CLO UPDATE ERROR:",
                        err
                    );

                    return res.status(500).send(
                        "❌ Error updating CLO"
                    );
                }

                if (result.affectedRows === 0) {
                    return res.status(404).send(
                        "❌ CLO not found"
                    );
                }

                res.send(
                    "✅ CLO updated successfully"
                );
            }
        );
    }
);
// ================= DELETE CLO =================
app.delete(
    '/clo/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const sql = `
            DELETE FROM CLO
            WHERE clo_id = ?
        `;

        db.query(
            sql,
            [req.params.id],
            (err, result) => {

                if (err) {
                    console.log(
                        "CLO DELETE ERROR:",
                        err
                    );

                    return res.status(500).send(
                        "❌ Error deleting CLO"
                    );
                }

                if (result.affectedRows === 0) {
                    return res.status(404).send(
                        "❌ CLO not found"
                    );
                }

                res.send(
                    "✅ CLO deleted successfully"
                );
            }
        );
    }
);
// =====================================================
// ASSESSMENT MANAGEMENT
// =====================================================


// ================= CREATE ASSESSMENT =================

app.post(
    '/assessment',
    authMiddleware,
    checkRole(["teacher"]),
    (req, res) => {

        const {
            offering_id,
            title,
            type,
            total_marks
        } = req.body;

        if (
            !offering_id ||
            !title ||
            !type ||
            !total_marks
        ) {
            return res.status(400).send(
                "❌ Offering, Title, Type and Total Marks are required"
            );
        }

        const offeringSql = `
            SELECT offering_id
            FROM Course_Offering
            WHERE offering_id = ?
        `;

        db.query(
            offeringSql,
            [offering_id],
            (err, offeringResult) => {

                if (err) {
                    console.log(
                        "OFFERING CHECK ERROR:",
                        err
                    );

                    return res.status(500).send(
                        "❌ Error checking course offering"
                    );
                }

                if (offeringResult.length === 0) {
                    return res.status(404).send(
                        "❌ Course offering not found"
                    );
                }

                const insertSql = `
                    INSERT INTO Assessment
                    (
                        offering_id,
                        title,
                        type,
                        total_marks
                    )
                    VALUES (?, ?, ?, ?)
                `;

                db.query(
                    insertSql,
                    [
                        offering_id,
                        title,
                        type,
                        total_marks
                    ],
                    (err, result) => {

                        if (err) {
                            console.log(
                                "ASSESSMENT INSERT ERROR:",
                                err
                            );

                            return res.status(500).send(
                                "❌ Error inserting assessment"
                            );
                        }

                        res.status(201).send(
                            "✅ Assessment created successfully"
                        );
                    }
                );
            }
        );
    }
);


// ================= GET ASSESSMENTS BY OFFERING =================

app.get(
    '/assessment/offering/:offering_id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const { offering_id } = req.params;

        const sql = `
            SELECT
                a.assessment_id,
                a.offering_id,
                a.title,
                a.type,
                a.total_marks,
                co.section,
                c.course_id,
                c.course_code,
                c.title AS course_title,
                sem.semester_name,
                sem.academic_session
            FROM Assessment a

            INNER JOIN Course_Offering co
                ON a.offering_id = co.offering_id

            INNER JOIN Course c
                ON co.course_id = c.course_id

            INNER JOIN Semester sem
                ON co.semester_id = sem.semester_id

            WHERE a.offering_id = ?

            ORDER BY a.assessment_id
        `;

        db.query(
            sql,
            [offering_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "ASSESSMENT FETCH ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "❌ Error fetching assessments"
                    });
                }

                res.json(results);
            }
        );
    }
);


// ================= GET SINGLE ASSESSMENT =================

app.get(
    '/assessment/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const sql = `
            SELECT
                a.assessment_id,
                a.offering_id,
                a.title,
                a.type,
                a.total_marks,
                co.section,
                c.course_id,
                c.course_code,
                c.title AS course_title,
                sem.semester_name,
                sem.academic_session
            FROM Assessment a

            INNER JOIN Course_Offering co
                ON a.offering_id = co.offering_id

            INNER JOIN Course c
                ON co.course_id = c.course_id

            INNER JOIN Semester sem
                ON co.semester_id = sem.semester_id

            WHERE a.assessment_id = ?
        `;

        db.query(
            sql,
            [req.params.id],
            (err, results) => {

                if (err) {
                    console.log(
                        "ASSESSMENT GET ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "❌ Error fetching assessment"
                    });
                }

                if (results.length === 0) {
                    return res.status(404).json({
                        message:
                            "❌ Assessment not found"
                    });
                }

                res.json(results[0]);
            }
        );
    }
);


// ================= UPDATE ASSESSMENT =================

app.put(
    '/assessment/:id',
    authMiddleware,
    checkRole(["teacher"]),
    (req, res) => {

        const {
            title,
            type,
            total_marks
        } = req.body;

        if (
            !title ||
            !type ||
            !total_marks
        ) {
            return res.status(400).send(
                "❌ Title, Type and Total Marks are required"
            );
        }

        const sql = `
            UPDATE Assessment
            SET
                title = ?,
                type = ?,
                total_marks = ?
            WHERE assessment_id = ?
        `;

        db.query(
            sql,
            [
                title,
                type,
                total_marks,
                req.params.id
            ],
            (err, result) => {

                if (err) {
                    console.log(
                        "ASSESSMENT UPDATE ERROR:",
                        err
                    );

                    return res.status(500).send(
                        "❌ Error updating assessment"
                    );
                }

                if (result.affectedRows === 0) {
                    return res.status(404).send(
                        "❌ Assessment not found"
                    );
                }

                res.send(
                    "✅ Assessment updated successfully"
                );
            }
        );
    }
);


// ================= DELETE ASSESSMENT =================

app.delete(
    '/assessment/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const sql = `
            DELETE FROM Assessment
            WHERE assessment_id = ?
        `;

        db.query(
            sql,
            [req.params.id],
            (err, result) => {

                if (err) {
                    console.log(
                        "ASSESSMENT DELETE ERROR:",
                        err
                    );

                    return res.status(500).send(
                        "❌ Error deleting assessment"
                    );
                }

                if (result.affectedRows === 0) {
                    return res.status(404).send(
                        "❌ Assessment not found"
                    );
                }

                res.send(
                    "✅ Assessment deleted successfully"
                );
            }
        );
    }
);

// ================= CREATE QUESTION =================
app.post(
    '/question',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const {
            assessment_id,
            question_text,
            total_marks,
            clo_id
        } = req.body;

        if (
            !assessment_id ||
            !question_text ||
            total_marks === undefined ||
            !clo_id
        ) {
            return res.status(400).json({
                message: "All question fields are required."
            });
        }

        // First verify that Assessment and CLO
        // belong to the same Course Offering
        const checkSql = `
            SELECT
                a.assessment_id,
                a.offering_id,
                c.clo_id,
                c.course_id
            FROM Assessment a

            INNER JOIN CLO c
                ON c.course_id = (
                    SELECT course_id
                    FROM Course_Offering
                    WHERE offering_id = a.offering_id
                )

            WHERE a.assessment_id = ?
              AND c.clo_id = ?
        `;

        db.query(
            checkSql,
            [assessment_id, clo_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "QUESTION CHECK ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message: "Error checking Question data."
                    });
                }

                if (!results.length) {
                    return res.status(400).json({
                        message:
                            "Assessment and CLO do not belong to the same course offering."
                    });
                }

                const insertSql = `
                    INSERT INTO Question
                    (
                        assessment_id,
                        question_text,
                        total_marks,
                        clo_id
                    )
                    VALUES (?, ?, ?, ?)
                `;

                db.query(
                    insertSql,
                    [
                        assessment_id,
                        question_text,
                        total_marks,
                        clo_id
                    ],
                    (err) => {

                        if (err) {
                            console.log(
                                "QUESTION CREATE ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message:
                                    "Error creating Question."
                            });
                        }

                        res.json({
                            message:
                                "Question created successfully."
                        });
                    }
                );
            }
        );
    }
);


// =====================================================
// GET QUESTIONS OF SELECTED COURSE OFFERING
// =====================================================

app.get(
    '/question/offering/:offering_id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const { offering_id } = req.params;

        const sql = `
            SELECT
                q.question_id,
                q.assessment_id,
                q.question_text,
                q.total_marks,

                a.title AS assessment_title,
                a.type AS assessment_type,

                c.clo_id,
                c.clo_code,

                co.offering_id,
                co.section,

                course.course_id,
                course.course_code,
                course.title AS course_title,

                sem.semester_name,
                sem.academic_session

            FROM Question q

            INNER JOIN Assessment a
                ON q.assessment_id = a.assessment_id

            INNER JOIN CLO c
                ON q.clo_id = c.clo_id

            INNER JOIN Course_Offering co
                ON a.offering_id = co.offering_id

            INNER JOIN Course course
                ON co.course_id = course.course_id

            INNER JOIN Semester sem
                ON co.semester_id = sem.semester_id

            WHERE a.offering_id = ?

            ORDER BY q.question_id
        `;

        db.query(
            sql,
            [offering_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "QUESTION GET ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error fetching Questions."
                    });
                }

                res.json(results);
            }
        );
    }
);


// =====================================================
// GET SINGLE QUESTION
// =====================================================

app.get(
    '/question/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const sql = `
            SELECT
                q.question_id,
                q.assessment_id,
                q.question_text,
                q.total_marks,
                q.clo_id,

                a.title AS assessment_title,
                a.type AS assessment_type,
                a.offering_id,

                c.clo_code

            FROM Question q

            INNER JOIN Assessment a
                ON q.assessment_id = a.assessment_id

            INNER JOIN CLO c
                ON q.clo_id = c.clo_id

            WHERE q.question_id = ?
        `;

        db.query(
            sql,
            [req.params.id],
            (err, results) => {

                if (err) {
                    console.log(
                        "QUESTION GET BY ID ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error fetching Question."
                    });
                }

                if (!results.length) {
                    return res.status(404).json({
                        message:
                            "Question not found."
                    });
                }

                res.json(results[0]);
            }
        );
    }
);


// =====================================================
// UPDATE QUESTION
// =====================================================

app.put(
    '/question/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const {
            assessment_id,
            question_text,
            total_marks,
            clo_id
        } = req.body;

        if (
            !assessment_id ||
            !question_text ||
            total_marks === undefined ||
            !clo_id
        ) {
            return res.status(400).json({
                message:
                    "All question fields are required."
            });
        }

        // Check Assessment + CLO relationship
        const checkSql = `
            SELECT
                a.assessment_id,
                a.offering_id,
                c.clo_id,
                c.course_id
            FROM Assessment a

            INNER JOIN CLO c
                ON c.course_id = (
                    SELECT course_id
                    FROM Course_Offering
                    WHERE offering_id = a.offering_id
                )

            WHERE a.assessment_id = ?
              AND c.clo_id = ?
        `;

        db.query(
            checkSql,
            [assessment_id, clo_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "QUESTION UPDATE CHECK ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error checking Question data."
                    });
                }

                if (!results.length) {
                    return res.status(400).json({
                        message:
                            "Assessment and CLO do not belong to the same course offering."
                    });
                }

                const updateSql = `
                    UPDATE Question
                    SET
                        assessment_id = ?,
                        question_text = ?,
                        total_marks = ?,
                        clo_id = ?

                    WHERE question_id = ?
                `;

                db.query(
                    updateSql,
                    [
                        assessment_id,
                        question_text,
                        total_marks,
                        clo_id,
                        req.params.id
                    ],
                    (err, result) => {

                        if (err) {
                            console.log(
                                "QUESTION UPDATE ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message:
                                    "Error updating Question."
                            });
                        }

                        if (result.affectedRows === 0) {
                            return res.status(404).json({
                                message:
                                    "Question not found."
                            });
                        }

                        res.json({
                            message:
                                "Question updated successfully."
                        });
                    }
                );
            }
        );
    }
);


// =====================================================
// DELETE QUESTION
// =====================================================

app.delete(
    '/question/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const sql = `
            DELETE FROM Question
            WHERE question_id = ?
        `;

        db.query(
            sql,
            [req.params.id],
            (err, result) => {

                if (err) {
                    console.log(
                        "QUESTION DELETE ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error deleting Question."
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message:
                            "Question not found."
                    });
                }

                res.json({
                    message:
                        "Question deleted successfully."
                });
            }
        );
    }
);
// =====================================================
// STUDENT SCORE MANAGEMENT
// UAJK OBE
// =====================================================


// =====================================================
// CREATE STUDENT SCORE
// =====================================================
app.post(
    '/student-score',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const {
            enroll_id,
            question_id,
            obtained_marks
        } = req.body;

        // ---------- REQUIRED FIELDS ----------
        if (
            !enroll_id ||
            !question_id ||
            obtained_marks === undefined ||
            obtained_marks === null ||
            obtained_marks === ""
        ) {
            return res.status(400).json({
                message: "All Student Score fields are required."
            });
        }

        // ---------- CONVERT MARKS ----------
        const obtainedMarks = Number(obtained_marks);

        if (
            Number.isNaN(obtainedMarks) ||
            obtainedMarks < 0
        ) {
            return res.status(400).json({
                message: "Obtained marks must be a valid non-negative number."
            });
        }

        // ---------- CHECK STUDENT + QUESTION ----------
        // Both MUST belong to the same Course Offering.
        const checkSql = `
            SELECT
                e.enrollment_id,
                e.offering_id,

                q.question_id,
                q.total_marks,

                a.assessment_id,
                a.title AS assessment_title,
                a.type AS assessment_type,
                a.offering_id AS question_offering_id

            FROM Enrollment e

            INNER JOIN Question q
                ON q.question_id = ?

            INNER JOIN Assessment a
                ON q.assessment_id = a.assessment_id

            WHERE e.enrollment_id = ?
              AND e.offering_id = a.offering_id
        `;

        db.query(
            checkSql,
            [question_id, enroll_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "STUDENT SCORE CHECK ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error checking Student Score data."
                    });
                }

                if (!results.length) {
                    return res.status(400).json({
                        message:
                            "Student and Question do not belong to the same Course Offering."
                    });
                }

                const totalMarks =
                    Number(results[0].total_marks);

                // ---------- MARKS LIMIT ----------
                if (obtainedMarks > totalMarks) {
                    return res.status(400).json({
                        message:
                            `Obtained marks cannot be greater than question total marks (${totalMarks}).`
                    });
                }

                // ---------- CHECK DUPLICATE ----------
                const duplicateSql = `
                    SELECT score_id
                    FROM Student_Score
                    WHERE enroll_id = ?
                      AND question_id = ?
                `;

                db.query(
                    duplicateSql,
                    [enroll_id, question_id],
                    (err, duplicateResults) => {

                        if (err) {
                            console.log(
                                "STUDENT SCORE DUPLICATE CHECK ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message:
                                    "Error checking existing Student Score."
                            });
                        }

                        if (duplicateResults.length) {
                            return res.status(400).json({
                                message:
                                    "Student Score already exists for this question."
                            });
                        }

                        // ---------- INSERT ----------
                        const insertSql = `
                            INSERT INTO Student_Score
                            (
                                enroll_id,
                                question_id,
                                obtained_marks
                            )
                            VALUES (?, ?, ?)
                        `;

                        db.query(
                            insertSql,
                            [
                                enroll_id,
                                question_id,
                                obtainedMarks
                            ],
                            (err, result) => {

                                if (err) {
                                    console.log(
                                        "STUDENT SCORE CREATE ERROR:",
                                        err
                                    );

                                    return res.status(500).json({
                                        message:
                                            "Error creating Student Score."
                                    });
                                }

                                res.status(201).json({
                                    message:
                                        "Student Score created successfully.",
                                    score_id:
                                        result.insertId
                                });
                            }
                        );
                    }
                );
            }
        );
    }
);


// =====================================================
// GET ALL STUDENT SCORES
// =====================================================
app.get(
    '/student-score',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const sql = `
            SELECT
                ss.score_id,

                e.enrollment_id,
                e.offering_id,

                s.student_id,
                s.name AS student_name,
                s.registration_no,

                q.question_id,
                q.question_text,
                q.total_marks,

                a.assessment_id,
                a.title AS assessment_title,
                a.type AS assessment_type,

                c.clo_id,
                c.clo_code,
                c.clo_description,

                course.course_id,
                course.course_code,
                course.title AS course_title,

                co.section,

                sem.semester_name,
                sem.academic_session,

                ss.obtained_marks

            FROM Student_Score ss

            INNER JOIN Enrollment e
                ON ss.enroll_id = e.enrollment_id

            INNER JOIN Student s
                ON e.student_id = s.student_id

            INNER JOIN Question q
                ON ss.question_id = q.question_id

            INNER JOIN Assessment a
                ON q.assessment_id = a.assessment_id

            INNER JOIN CLO c
                ON q.clo_id = c.clo_id

            INNER JOIN Course_Offering co
                ON e.offering_id = co.offering_id

            INNER JOIN Course course
                ON co.course_id = course.course_id

            INNER JOIN Semester sem
                ON co.semester_id = sem.semester_id

            ORDER BY
                e.offering_id,
                e.enrollment_id,
                a.assessment_id,
                q.question_id
        `;

        db.query(sql, (err, results) => {

            if (err) {
                console.log(
                    "STUDENT SCORE GET ALL ERROR:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Error fetching Student Scores."
                });
            }

            res.json(results);
        });
    }
);


// =====================================================
// GET COMPLETE STUDENT SCORE DATA
// OF SELECTED COURSE OFFERING
//
// IMPORTANT:
// This API returns:
// 1. Students
// 2. Questions
// 3. Existing scores
//
// So frontend can build complete matrix even
// when no marks have been entered yet.
// =====================================================
app.get(
    '/student-score/offering/:offering_id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const {
            offering_id
        } = req.params;

        // -------------------------------------------------
        // GET STUDENTS OF OFFERING
        // -------------------------------------------------
        const studentsSql = `
            SELECT
                e.enrollment_id,
                e.offering_id,

                s.student_id,
                s.name AS student_name,
                s.registration_no

            FROM Enrollment e

            INNER JOIN Student s
                ON e.student_id = s.student_id

            WHERE e.offering_id = ?

            ORDER BY
                s.registration_no,
                s.name
        `;

        // -------------------------------------------------
        // GET QUESTIONS OF OFFERING
        // -------------------------------------------------
        const questionsSql = `
            SELECT
                q.question_id,
                q.question_text,
                q.total_marks,

                a.assessment_id,
                a.title AS assessment_title,
                a.type AS assessment_type,

                c.clo_id,
                c.clo_code,
                c.clo_description,

                co.offering_id,
                co.section,

                course.course_id,
                course.course_code,
                course.title AS course_title,

                sem.semester_name,
                sem.academic_session

            FROM Question q

            INNER JOIN Assessment a
                ON q.assessment_id = a.assessment_id

            INNER JOIN CLO c
                ON q.clo_id = c.clo_id

            INNER JOIN Course_Offering co
                ON a.offering_id = co.offering_id

            INNER JOIN Course course
                ON co.course_id = course.course_id

            INNER JOIN Semester sem
                ON co.semester_id = sem.semester_id

            WHERE co.offering_id = ?

            ORDER BY
                a.assessment_id,
                q.question_id
        `;

        // -------------------------------------------------
        // GET EXISTING SCORES
        // -------------------------------------------------
        const scoresSql = `
            SELECT
                ss.score_id,
                ss.enroll_id,
                ss.question_id,
                ss.obtained_marks

            FROM Student_Score ss

            INNER JOIN Enrollment e
                ON ss.enroll_id = e.enrollment_id

            WHERE e.offering_id = ?

            ORDER BY
                ss.enroll_id,
                ss.question_id
        `;

        db.query(
            studentsSql,
            [offering_id],
            (err, students) => {

                if (err) {
                    console.log(
                        "STUDENT SCORE STUDENTS ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error fetching students of Course Offering."
                    });
                }

                db.query(
                    questionsSql,
                    [offering_id],
                    (err, questions) => {

                        if (err) {
                            console.log(
                                "STUDENT SCORE QUESTIONS ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message:
                                    "Error fetching questions of Course Offering."
                            });
                        }

                        db.query(
                            scoresSql,
                            [offering_id],
                            (err, scores) => {

                                if (err) {
                                    console.log(
                                        "STUDENT SCORE SCORES ERROR:",
                                        err
                                    );

                                    return res.status(500).json({
                                        message:
                                            "Error fetching existing Student Scores."
                                    });
                                }

                                res.json({
                                    offering_id:
                                        Number(offering_id),

                                    students,
                                    questions,
                                    scores
                                });
                            }
                        );
                    }
                );
            }
        );
    }
);


// =====================================================
// GET SINGLE STUDENT SCORE
// =====================================================
app.get(
    '/student-score/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const sql = `
            SELECT
                ss.score_id,

                ss.enroll_id,
                ss.question_id,
                ss.obtained_marks,

                e.enrollment_id,
                e.offering_id,

                s.student_id,
                s.name AS student_name,
                s.registration_no,

                q.question_text,
                q.total_marks,

                a.assessment_id,
                a.title AS assessment_title,
                a.type AS assessment_type,

                c.clo_id,
                c.clo_code,
                c.clo_description,

                course.course_id,
                course.course_code,
                course.title AS course_title,

                co.section,

                sem.semester_name,
                sem.academic_session

            FROM Student_Score ss

            INNER JOIN Enrollment e
                ON ss.enroll_id = e.enrollment_id

            INNER JOIN Student s
                ON e.student_id = s.student_id

            INNER JOIN Question q
                ON ss.question_id = q.question_id

            INNER JOIN Assessment a
                ON q.assessment_id = a.assessment_id

            INNER JOIN CLO c
                ON q.clo_id = c.clo_id

            INNER JOIN Course_Offering co
                ON e.offering_id = co.offering_id

            INNER JOIN Course course
                ON co.course_id = course.course_id

            INNER JOIN Semester sem
                ON co.semester_id = sem.semester_id

            WHERE ss.score_id = ?
        `;

        db.query(
            sql,
            [req.params.id],
            (err, results) => {

                if (err) {
                    console.log(
                        "STUDENT SCORE GET BY ID ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error fetching Student Score."
                    });
                }

                if (!results.length) {
                    return res.status(404).json({
                        message:
                            "Student Score not found."
                    });
                }

                res.json(results[0]);
            }
        );
    }
);

// =====================================================
// UPDATE STUDENT SCORE
// =====================================================
app.put(
    '/student-score/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const {
            enroll_id,
            question_id,
            obtained_marks
        } = req.body;

        // ---------- REQUIRED ----------
        if (
            !enroll_id ||
            !question_id ||
            obtained_marks === undefined ||
            obtained_marks === null ||
            obtained_marks === ""
        ) {
            return res.status(400).json({
                message:
                    "All Student Score fields are required."
            });
        }

        const obtainedMarks = Number(obtained_marks);

        if (
            Number.isNaN(obtainedMarks) ||
            obtainedMarks < 0
        ) {
            return res.status(400).json({
                message:
                    "Obtained marks must be a valid non-negative number."
            });
        }

        // ---------- CHECK OFFERING ----------
        const checkSql = `
            SELECT
                e.enrollment_id,
                e.offering_id,

                q.question_id,
                q.total_marks,

                a.assessment_id,
                a.offering_id AS question_offering_id

            FROM Enrollment e

            INNER JOIN Question q
                ON q.question_id = ?

            INNER JOIN Assessment a
                ON q.assessment_id = a.assessment_id

            WHERE e.enrollment_id = ?
              AND e.offering_id = a.offering_id
        `;

        db.query(
            checkSql,
            [question_id, enroll_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "STUDENT SCORE UPDATE CHECK ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error checking Student Score data."
                    });
                }

                if (!results.length) {
                    return res.status(400).json({
                        message:
                            "Student and Question do not belong to the same Course Offering."
                    });
                }

                const totalMarks =
                    Number(results[0].total_marks);

                if (obtainedMarks > totalMarks) {
                    return res.status(400).json({
                        message:
                            `Obtained marks cannot be greater than question total marks (${totalMarks}).`
                    });
                }

                // ---------- CHECK DUPLICATE ----------
                const duplicateSql = `
                    SELECT score_id
                    FROM Student_Score

                    WHERE enroll_id = ?
                      AND question_id = ?
                      AND score_id <> ?
                `;

                db.query(
                    duplicateSql,
                    [
                        enroll_id,
                        question_id,
                        req.params.id
                    ],
                    (err, duplicateResults) => {

                        if (err) {
                            console.log(
                                "STUDENT SCORE UPDATE DUPLICATE ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message:
                                    "Error checking existing Student Score."
                            });
                        }

                        if (duplicateResults.length) {
                            return res.status(400).json({
                                message:
                                    "Another Student Score already exists for this question."
                            });
                        }

                        // ---------- UPDATE ----------
                        const updateSql = `
                            UPDATE Student_Score

                            SET
                                enroll_id = ?,
                                question_id = ?,
                                obtained_marks = ?

                            WHERE score_id = ?
                        `;

                        db.query(
                            updateSql,
                            [
                                enroll_id,
                                question_id,
                                obtainedMarks,
                                req.params.id
                            ],
                            (err, result) => {

                                if (err) {
                                    console.log(
                                        "STUDENT SCORE UPDATE ERROR:",
                                        err
                                    );

                                    return res.status(500).json({
                                        message:
                                            "Error updating Student Score."
                                    });
                                }

                                if (
                                    result.affectedRows === 0
                                ) {
                                    return res.status(404).json({
                                        message:
                                            "Student Score not found."
                                    });
                                }

                                res.json({
                                    message:
                                        "Student Score updated successfully."
                                });
                            }
                        );
                    }
                );
            }
        );
    }
);


// =====================================================
// DELETE STUDENT SCORE
// =====================================================
app.delete(
    '/student-score/:id',
    authMiddleware,
    checkRole(["admin", "teacher"]),
    (req, res) => {

        const sql = `
            DELETE FROM Student_Score
            WHERE score_id = ?
        `;

        db.query(
            sql,
            [req.params.id],
            (err, result) => {

                if (err) {
                    console.log(
                        "STUDENT SCORE DELETE ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error deleting Student Score."
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message:
                            "Student Score not found."
                    });
                }

                res.json({
                    message:
                        "Student Score deleted successfully."
                });
            }
        );
    }
);
// ================= CREATE (POST) =================
app.post('/clo-attainment',authMiddleware,checkRole(["teacher", "admin"]), (req, res) => {
    const { clo_id, student_id, offering_id, total_marks, obtained_marks } = req.body;

    const attainment_percentage = (obtained_marks / total_marks) * 100;

    const sql = `
        INSERT INTO \`CLO_Attainment\`
        (clo_id, student_id, offering_id, total_marks, obtained_marks, attainment_percentage)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [clo_id, student_id, offering_id, total_marks, obtained_marks, attainment_percentage],
        (err) => {
            if (err) {
                console.log("ERROR:", err);
                return res.send("❌ Insert Failed");
            }

            res.send("✅ CLO Attainment Saved");
        }
    );
});
// ================= GET ALL (UNIVERSITY FINAL REPORT VIEW) =================
app.get('/clo-attainment',authMiddleware,checkRole(["teacher", "admin"]), (req, res) => {

    const sql = `
        SELECT 
            ca.attainment_id,
            s.name AS student_name,
            s.roll_no,

            c.clo_code,
            c.clo_description,

            co.title AS course_title,

            ca.total_marks,
            ca.obtained_marks,
            ca.attainment_percentage

        FROM \`CLO_Attainment\` ca

        INNER JOIN \`Student\` s 
        ON ca.student_id = s.student_id

        INNER JOIN \`CLO\` c 
        ON ca.clo_id = c.clo_id

        INNER JOIN \`Course_Offering\` co 
        ON ca.offering_id = co.offering_id
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log("ERROR:", err);
            return res.send("❌ Fetch Failed");
        }

        res.json(results);
    });
});


// ================= GET BY ID =================
app.get('/clo-attainment/:id',authMiddleware,checkRole(["teacher", "admin"]), (req, res) => {

    const sql = `
        SELECT * 
        FROM \`CLO_Attainment\`
        WHERE attainment_id = ?
    `;

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            console.log("ERROR:", err);
            return res.send("❌ Fetch Failed");
        }

        res.json(result[0]);
    });
});


// ================= UPDATE =================
app.put('/clo-attainment/:id', authMiddleware,checkRole(["teacher", "admin"]),(req, res) => {
    const { clo_id, student_id, offering_id, total_marks, obtained_marks } = req.body;

    const attainment_percentage = (obtained_marks / total_marks) * 100;

    const sql = `
        UPDATE \`CLO_Attainment\`
        SET clo_id = ?, student_id = ?, offering_id = ?, total_marks = ?, obtained_marks = ?, attainment_percentage = ?
        WHERE attainment_id = ?
    `;

    db.query(
        sql,
        [clo_id, student_id, offering_id, total_marks, obtained_marks, attainment_percentage, req.params.id],
        (err) => {
            if (err) {
                console.log("ERROR:", err);
                return res.send("❌ Update Failed");
            }

            res.send("✅ CLO Attainment Updated");
        }
    );
});


// ================= DELETE =================
app.delete('/clo-attainment/:id',authMiddleware,checkRole(["teacher", "admin"]), (req, res) => {

    const sql = `
        DELETE FROM \`CLO_Attainment\`
        WHERE attainment_id = ?
    `;

    db.query(sql, [req.params.id], (err) => {
        if (err) {
            console.log("ERROR:", err);
            return res.send("❌ Delete Failed");
        }

        res.send("✅ Deleted Successfully");
    });
});
 // ================= STUDENT OWN CLO ATTAINMENT =================
app.get('/my-clo-attainment',authMiddleware, checkRole(["student"]), (req, res) => {

    const user_id = req.user.user_id;

    const sql = `
        SELECT 
            ca.attainment_id,

            s.name AS student_name,
            s.roll_no,

            c.clo_code,
            c.clo_description,

            co.title AS course_title,

            ca.total_marks,
            ca.obtained_marks,
            ca.attainment_percentage

        FROM \`CLO_Attainment\` ca

        INNER JOIN \`Student\` s 
        ON ca.student_id = s.student_id

        INNER JOIN \`CLO\` c 
        ON ca.clo_id = c.clo_id

        INNER JOIN \`Course_Offering\` co 
        ON ca.offering_id = co.offering_id

        WHERE s.user_id = ?
    `;

    db.query(sql, [user_id], (err, results) => {

        if (err) {
            console.log("ERROR:", err);
            return res.send("❌ Fetch Failed");
        }

        res.json(results);
    });
});
// =====================================================
// PLO MANAGEMENT API
// Department Admin Scoped
// ================================================
app.get(
    '/plo-programs',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const deptId = req.user.dept_id;

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        const sql = `
            SELECT
                program_id,
                program_name
            FROM Program
            WHERE dept_id = ?
            ORDER BY program_name
        `;

        db.query(
            sql,
            [deptId],
            (err, results) => {

                if (err) {

                    console.log(
                        "GET PLO PROGRAMS ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message: "Error fetching programs",
                        error: err.sqlMessage
                    });
                }

                res.json(results);
            }
        );
    }
);


// =====================================================
// CREATE PLO
// ADMIN → ONLY OWN DEPARTMENT PROGRAM
// =====================================================

app.post(
    '/plo',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const {
            program_id,
            plo_code,
            plo_description
        } = req.body;

        const deptId = req.user.dept_id;


        // ================= VALIDATION =================

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        if (
            !program_id ||
            !plo_code ||
            !plo_description
        ) {
            return res.status(400).json({
                message:
                    "Program, PLO code and PLO description are required"
            });
        }


        // =================================================
        // CHECK PROGRAM BELONGS TO ADMIN DEPARTMENT
        // =================================================

        const checkProgramSql = `
            SELECT
                program_id
            FROM Program
            WHERE program_id = ?
            AND dept_id = ?
        `;

        db.query(
            checkProgramSql,
            [
                program_id,
                deptId
            ],
            (err, programResult) => {

                if (err) {

                    console.log(
                        "CREATE PLO PROGRAM CHECK ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error checking program",
                        error:
                            err.sqlMessage
                    });
                }


                if (programResult.length === 0) {

                    return res.status(403).json({
                        message:
                            "Selected program does not belong to your department"
                    });
                }


                // =================================================
                // INSERT PLO
                // =================================================

                const insertSql = `
                    INSERT INTO PLO
                    (
                        program_id,
                        plo_code,
                        plo_description
                    )
                    VALUES (?, ?, ?)
                `;

                db.query(
                    insertSql,
                    [
                        program_id,
                        plo_code,
                        plo_description
                    ],
                    (err, result) => {

                        if (err) {

                            console.log(
                                "CREATE PLO ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message:
                                    "Error creating PLO",
                                error:
                                    err.sqlMessage
                            });
                        }

                        res.status(201).json({
                            message:
                                "PLO created successfully",
                            plo_id:
                                result.insertId
                        });

                    }
                );

            }
        );

    }
);
app.get(
    '/plo',
    authMiddleware,
    checkRole(["admin", "teacher", "student"]),
    (req, res) => {

        let sql = `
            SELECT
                p.plo_id,
                p.program_id,
                p.plo_code,
                p.plo_description,
                pr.program_name
            FROM PLO p
            INNER JOIN Program pr
                ON p.program_id = pr.program_id
        `;

        let params = [];


        // =================================================
        // ADMIN → ONLY OWN DEPARTMENT
        // =================================================

        if (req.user.role === "admin") {

            if (!req.user.dept_id) {
                return res.status(400).json({
                    message: "Department not found"
                });
            }

            sql += `
                WHERE pr.dept_id = ?
            `;

            params.push(req.user.dept_id);
        }


        sql += `
            ORDER BY
                pr.program_name ASC,
                p.plo_id ASC
        `;


        db.query(
            sql,
            params,
            (err, results) => {

                if (err) {

                    console.log(
                        "GET PLO ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error fetching PLOs",
                        error:
                            err.sqlMessage
                    });
                }

                res.json(results);
            }
        );

    }
);


// =====================================================
// GET SINGLE PLO
// =====================================================

app.get(
    '/plo/:id',
    authMiddleware,
    checkRole(["admin", "teacher", "student"]),
    (req, res) => {

        const ploId = req.params.id;

        let sql = `
            SELECT
                p.plo_id,
                p.program_id,
                p.plo_code,
                p.plo_description,
                pr.program_name
            FROM PLO p
            INNER JOIN Program pr
                ON p.program_id = pr.program_id
            WHERE p.plo_id = ?
        `;

        let params = [ploId];


        // =================================================
        // ADMIN → ONLY OWN DEPARTMENT
        // =================================================

        if (req.user.role === "admin") {

            if (!req.user.dept_id) {
                return res.status(400).json({
                    message: "Department not found"
                });
            }

            sql += `
                AND pr.dept_id = ?
            `;

            params.push(req.user.dept_id);
        }


        db.query(
            sql,
            params,
            (err, results) => {

                if (err) {

                    console.log(
                        "GET SINGLE PLO ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error fetching PLO",
                        error:
                            err.sqlMessage
                    });
                }


                if (results.length === 0) {

                    return res.status(404).json({
                        message:
                            "PLO not found"
                    });
                }


                res.json(results[0]);

            }
        );

    }
);


// =====================================================
// UPDATE PLO
app.put(
    '/plo/:id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const ploId = req.params.id;

        const {
            program_id,
            plo_code,
            plo_description
        } = req.body;

        const deptId = req.user.dept_id;


        // ================= VALIDATION =================

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        if (
            !program_id ||
            !plo_code ||
            !plo_description
        ) {
            return res.status(400).json({
                message:
                    "Program, PLO code and PLO description are required"
            });
        }


        // =================================================
        // CHECK EXISTING PLO
        // =================================================

        const checkPLOSql = `
            SELECT
                p.plo_id
            FROM PLO p
            INNER JOIN Program pr
                ON p.program_id = pr.program_id
            WHERE p.plo_id = ?
            AND pr.dept_id = ?
        `;

        db.query(
            checkPLOSql,
            [
                ploId,
                deptId
            ],
            (err, ploResult) => {

                if (err) {

                    console.log(
                        "UPDATE PLO CHECK ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error checking PLO",
                        error:
                            err.sqlMessage
                    });
                }


                if (ploResult.length === 0) {

                    return res.status(404).json({
                        message:
                            "PLO not found in your department"
                    });
                }


                // =================================================
                // CHECK NEW PROGRAM
                // =================================================

                const checkProgramSql = `
                    SELECT
                        program_id
                    FROM Program
                    WHERE program_id = ?
                    AND dept_id = ?
                `;

                db.query(
                    checkProgramSql,
                    [
                        program_id,
                        deptId
                    ],
                    (err, programResult) => {

                        if (err) {

                            console.log(
                                "UPDATE PLO PROGRAM CHECK ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message:
                                    "Error checking selected program",
                                error:
                                    err.sqlMessage
                            });
                        }


                        if (programResult.length === 0) {

                            return res.status(403).json({
                                message:
                                    "Selected program does not belong to your department"
                            });
                        }


                        // =================================================
                        // UPDATE
                        // =================================================

                        const updateSql = `
                            UPDATE PLO
                            SET
                                program_id = ?,
                                plo_code = ?,
                                plo_description = ?
                            WHERE plo_id = ?
                        `;

                        db.query(
                            updateSql,
                            [
                                program_id,
                                plo_code,
                                plo_description,
                                ploId
                            ],
                            (err, result) => {

                                if (err) {

                                    console.log(
                                        "UPDATE PLO ERROR:",
                                        err
                                    );

                                    return res.status(500).json({
                                        message:
                                            "Error updating PLO",
                                        error:
                                            err.sqlMessage
                                    });
                                }


                                if (result.affectedRows === 0) {

                                    return res.status(404).json({
                                        message:
                                            "PLO not found"
                                    });
                                }


                                res.json({
                                    message:
                                        "PLO updated successfully"
                                });

                            }
                        );

                    }
                );

            }
        );

    }
);


// =====================================================
// DELETE PLO
// ADMIN → ONLY OWN DEPARTMENT PLO
// =====================================================

app.delete(
    '/plo/:id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const ploId = req.params.id;

        const deptId = req.user.dept_id;


        // ================= VALIDATION =================

        if (!deptId) {
            return res.status(400).json({
                message: "Department not found"
            });
        }


        // =================================================
        // CHECK PLO BELONGS TO ADMIN DEPARTMENT
        // =================================================

        const checkSql = `
            SELECT
                p.plo_id
            FROM PLO p
            INNER JOIN Program pr
                ON p.program_id = pr.program_id
            WHERE p.plo_id = ?
            AND pr.dept_id = ?
        `;

        db.query(
            checkSql,
            [
                ploId,
                deptId
            ],
            (err, result) => {

                if (err) {

                    console.log(
                        "DELETE PLO CHECK ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message:
                            "Error checking PLO",
                        error:
                            err.sqlMessage
                    });
                }


                if (result.length === 0) {

                    return res.status(404).json({
                        message:
                            "PLO not found in your department"
                    });
                }


                // =================================================
                // DELETE
                // =================================================

                const deleteSql = `
                    DELETE FROM PLO
                    WHERE plo_id = ?
                `;

                db.query(
                    deleteSql,
                    [ploId],
                    (err, deleteResult) => {

                        if (err) {

                            console.log(
                                "DELETE PLO ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message:
                                    "Error deleting PLO",
                                error:
                                    err.sqlMessage
                            });
                        }


                        if (deleteResult.affectedRows === 0) {

                            return res.status(404).json({
                                message:
                                    "PLO not found"
                            });
                        }


                        res.json({
                            message:
                                "PLO deleted successfully"
                        });

                    }
                );

            }
        );

    }
);
// =====================================================
// CLO - PLO MAPPING
// =====================================================
app.get(
    '/clo-plo-mapping/clo/:offering_id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const offeringId = req.params.offering_id;
        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found for logged-in admin"
            });
        }

        const sql = `
            SELECT DISTINCT
                c.clo_id,
                c.course_id,
                c.clo_code,
                c.clo_description,
                co.title AS course_title
            FROM CLO c

            INNER JOIN Course_Offering cof
                ON c.course_id = cof.course_id

            INNER JOIN Course co
                ON c.course_id = co.course_id

            WHERE cof.offering_id = ?
              AND co.dept_id = ?

            ORDER BY c.clo_id
        `;

        db.query(
            sql,
            [offeringId, dept_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "GET MAPPING CLO ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message: "Error fetching CLOs"
                    });
                }

                res.json(results);
            }
        );
    }
);
// =====================================================
// GET PLOs FOR MAPPING
// ONLY LOGGED-IN ADMIN'S DEPARTMENT
// =====================================================

app.get(
    '/clo-plo-mapping/plo/:program_id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const programId = req.params.program_id;
        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found for logged-in admin"
            });
        }

        const sql = `
            SELECT
                p.plo_id,
                p.program_id,
                p.plo_code,
                p.plo_description,
                pr.program_name

            FROM PLO p

            INNER JOIN Program pr
                ON p.program_id = pr.program_id

            WHERE p.program_id = ?
              AND pr.dept_id = ?

            ORDER BY p.plo_id
        `;

        db.query(
            sql,
            [programId, dept_id],
            (err, results) => {

                if (err) {
                    console.log(
                        "GET MAPPING PLO ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message: "Error fetching PLOs"
                    });
                }

                res.json(results);
            }
        );
    }
);


// ======================================================
//              CLO - PLO MAPPING CRUD
//          DEPARTMENT-WISE FOR ADMIN

app.post(
    '/clo-plo-mapping',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const {
            clo_id,
            plo_id,
            mapping_weight
        } = req.body;

        const dept_id = req.user.dept_id;

        // --------------------------------------------------
        // BASIC VALIDATION
        // --------------------------------------------------

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found for logged-in admin"
            });
        }

        if (!clo_id || !plo_id) {
            return res.status(400).json({
                message: "CLO and PLO are required"
            });
        }

        const weight = Number(mapping_weight);

        if (!weight || weight <= 0) {
            return res.status(400).json({
                message: "Mapping weight must be greater than 0"
            });
        }


        // --------------------------------------------------
        // CHECK CLO BELONGS TO ADMIN DEPARTMENT
        // CLO -> Course -> Department
        // --------------------------------------------------

        const checkCLOSql = `
            SELECT
                c.clo_id
            FROM CLO c

            INNER JOIN Course co
                ON c.course_id = co.course_id

            WHERE c.clo_id = ?
              AND co.dept_id = ?
        `;

        db.query(
            checkCLOSql,
            [clo_id, dept_id],
            (err, cloResult) => {

                if (err) {
                    console.error(
                        "CHECK CLO ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message: "Database error while checking CLO"
                    });
                }

                if (cloResult.length === 0) {
                    return res.status(403).json({
                        message: "CLO does not belong to your department"
                    });
                }


                // --------------------------------------------------
                // CHECK PLO BELONGS TO ADMIN DEPARTMENT
                // PLO -> Program -> Department
                // --------------------------------------------------

                const checkPLOSql = `
                    SELECT
                        p.plo_id
                    FROM PLO p

                    INNER JOIN Program pr
                        ON p.program_id = pr.program_id

                    WHERE p.plo_id = ?
                      AND pr.dept_id = ?
                `;

                db.query(
                    checkPLOSql,
                    [plo_id, dept_id],
                    (err, ploResult) => {

                        if (err) {
                            console.error(
                                "CHECK PLO ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message: "Database error while checking PLO"
                            });
                        }

                        if (ploResult.length === 0) {
                            return res.status(403).json({
                                message: "PLO does not belong to your department"
                            });
                        }


                        // --------------------------------------------------
                        // CHECK DUPLICATE MAPPING
                        // --------------------------------------------------

                        const duplicateSql = `
                            SELECT mapping_id
                            FROM CLO_PLO_Mapping
                            WHERE clo_id = ?
                              AND plo_id = ?
                        `;

                        db.query(
                            duplicateSql,
                            [clo_id, plo_id],
                            (err, duplicateResult) => {

                                if (err) {
                                    console.error(
                                        "CHECK DUPLICATE ERROR:",
                                        err
                                    );

                                    return res.status(500).json({
                                        message: "Database error while checking duplicate mapping"
                                    });
                                }

                                if (duplicateResult.length > 0) {
                                    return res.status(400).json({
                                        message: "This CLO is already mapped with this PLO"
                                    });
                                }


                                // --------------------------------------------------
                                // INSERT MAPPING
                                // --------------------------------------------------

                                const insertSql = `
                                    INSERT INTO CLO_PLO_Mapping
                                    (
                                        clo_id,
                                        plo_id,
                                        mapping_weight
                                    )
                                    VALUES (?, ?, ?)
                                `;

                                db.query(
                                    insertSql,
                                    [
                                        clo_id,
                                        plo_id,
                                        weight
                                    ],
                                    (err, result) => {

                                        if (err) {
                                            console.error(
                                                "INSERT MAPPING ERROR:",
                                                err
                                            );

                                            return res.status(500).json({
                                                message: "Failed to create CLO-PLO mapping"
                                            });
                                        }

                                        res.status(201).json({
                                            message: "CLO-PLO mapping created successfully",
                                            mapping_id: result.insertId
                                        });
                                    }
                                );
                            }
                        );
                    }
                );
            }
        );
    }
);
// ======================================================
// GET ALL MAPPINGS
// ======================================================

app.get(
    '/clo-plo-mapping',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found for logged-in admin"
            });
        }

        const sql = `
            SELECT
                m.mapping_id,
                m.clo_id,
                m.plo_id,
                m.mapping_weight,

                c.clo_code,
                c.clo_description,

                p.plo_code,
                p.plo_description,

                co.course_id,
                co.course_code,
                co.title AS course_title,

                pr.program_id,
                pr.program_name

            FROM CLO_PLO_Mapping m

            INNER JOIN CLO c
                ON m.clo_id = c.clo_id

            INNER JOIN Course co
                ON c.course_id = co.course_id

            INNER JOIN PLO p
                ON m.plo_id = p.plo_id

            INNER JOIN Program pr
                ON p.program_id = pr.program_id

            WHERE co.dept_id = ?
              AND pr.dept_id = ?

            ORDER BY m.mapping_id DESC
        `;

        db.query(sql, [dept_id, dept_id], (err, results) => {

            if (err) {
                console.error("GET ALL MAPPINGS ERROR:", err);

                return res.status(500).json({
                    message: "Failed to fetch CLO-PLO mappings"
                });
            }

            res.json(results);
        });
    }
);


// ======================================================
// GET SINGLE MAPPING
// ======================================================

app.get(
    '/clo-plo-mapping/:id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const mappingId = req.params.id;
        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found for logged-in admin"
            });
        }

        const sql = `
            SELECT
                m.mapping_id,
                m.clo_id,
                m.plo_id,
                m.mapping_weight,

                c.course_id,
                c.clo_code,
                c.clo_description,

                co.course_code,
                co.title AS course_title,

                p.plo_code,
                p.plo_description,

                pr.program_id,
                pr.program_name

            FROM CLO_PLO_Mapping m

            INNER JOIN CLO c
                ON m.clo_id = c.clo_id

            INNER JOIN Course co
                ON c.course_id = co.course_id

            INNER JOIN PLO p
                ON m.plo_id = p.plo_id

            INNER JOIN Program pr
                ON p.program_id = pr.program_id

            WHERE m.mapping_id = ?
              AND co.dept_id = ?
              AND pr.dept_id = ?
        `;

        db.query(
            sql,
            [mappingId, dept_id, dept_id],
            (err, results) => {

                if (err) {
                    console.error("GET SINGLE MAPPING ERROR:", err);

                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (results.length === 0) {
                    return res.status(404).json({
                        message: "Mapping not found or does not belong to your department"
                    });
                }

                res.json(results[0]);
            }
        );
    }
);


// ======================================================
// UPDATE MAPPING
// ======================================================

app.put(
    '/clo-plo-mapping/:id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const mappingId = req.params.id;

        const {
            clo_id,
            plo_id,
            mapping_weight
        } = req.body;

        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found for logged-in admin"
            });
        }

        if (!clo_id || !plo_id) {
            return res.status(400).json({
                message: "CLO and PLO are required"
            });
        }

        const weight = Number(mapping_weight);

        if (!weight || weight <= 0) {
            return res.status(400).json({
                message: "Mapping weight must be greater than 0"
            });
        }


        // CHECK CLO
        const checkCLOSql = `
            SELECT c.clo_id
            FROM CLO c

            INNER JOIN Course co
                ON c.course_id = co.course_id

            WHERE c.clo_id = ?
              AND co.dept_id = ?
        `;

        db.query(
            checkCLOSql,
            [clo_id, dept_id],
            (err, cloResult) => {

                if (err) {
                    console.error("CHECK CLO ERROR:", err);

                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (cloResult.length === 0) {
                    return res.status(403).json({
                        message: "CLO does not belong to your department"
                    });
                }


                // CHECK PLO
                const checkPLOSql = `
                    SELECT p.plo_id
                    FROM PLO p

                    INNER JOIN Program pr
                        ON p.program_id = pr.program_id

                    WHERE p.plo_id = ?
                      AND pr.dept_id = ?
                `;

                db.query(
                    checkPLOSql,
                    [plo_id, dept_id],
                    (err, ploResult) => {

                        if (err) {
                            console.error("CHECK PLO ERROR:", err);

                            return res.status(500).json({
                                message: "Database error"
                            });
                        }

                        if (ploResult.length === 0) {
                            return res.status(403).json({
                                message: "PLO does not belong to your department"
                            });
                        }


                        // CHECK EXISTING MAPPING
                        const checkMappingSql = `
                            SELECT m.mapping_id
                            FROM CLO_PLO_Mapping m

                            INNER JOIN CLO c
                                ON m.clo_id = c.clo_id

                            INNER JOIN Course co
                                ON c.course_id = co.course_id

                            INNER JOIN PLO p
                                ON m.plo_id = p.plo_id

                            INNER JOIN Program pr
                                ON p.program_id = pr.program_id

                            WHERE m.mapping_id = ?
                              AND co.dept_id = ?
                              AND pr.dept_id = ?
                        `;

                        db.query(
                            checkMappingSql,
                            [mappingId, dept_id, dept_id],
                            (err, mappingResult) => {

                                if (err) {
                                    console.error(
                                        "CHECK MAPPING ERROR:",
                                        err
                                    );

                                    return res.status(500).json({
                                        message: "Database error"
                                    });
                                }

                                if (mappingResult.length === 0) {
                                    return res.status(404).json({
                                        message: "Mapping not found or does not belong to your department"
                                    });
                                }


                                // CHECK DUPLICATE
                                const duplicateSql = `
                                    SELECT mapping_id
                                    FROM CLO_PLO_Mapping
                                    WHERE clo_id = ?
                                      AND plo_id = ?
                                      AND mapping_id != ?
                                `;

                                db.query(
                                    duplicateSql,
                                    [clo_id, plo_id, mappingId],
                                    (err, duplicateResult) => {

                                        if (err) {
                                            console.error(
                                                "CHECK DUPLICATE ERROR:",
                                                err
                                            );

                                            return res.status(500).json({
                                                message: "Database error"
                                            });
                                        }

                                        if (duplicateResult.length > 0) {
                                            return res.status(400).json({
                                                message: "This CLO is already mapped with this PLO"
                                            });
                                        }


                                        // UPDATE
                                        const updateSql = `
                                            UPDATE CLO_PLO_Mapping
                                            SET
                                                clo_id = ?,
                                                plo_id = ?,
                                                mapping_weight = ?
                                            WHERE mapping_id = ?
                                        `;

                                        db.query(
                                            updateSql,
                                            [
                                                clo_id,
                                                plo_id,
                                                weight,
                                                mappingId
                                            ],
                                            (err) => {

                                                if (err) {
                                                    console.error(
                                                        "UPDATE MAPPING ERROR:",
                                                        err
                                                    );

                                                    return res.status(500).json({
                                                        message: "Failed to update mapping"
                                                    });
                                                }

                                                res.json({
                                                    message: "CLO-PLO mapping updated successfully"
                                                });
                                            }
                                        );
                                    }
                                );
                            }
                        );
                    }
                );
            }
        );
    }
);


// ======================================================
// DELETE MAPPING
// ======================================================

app.delete(
    '/clo-plo-mapping/:id',
    authMiddleware,
    checkRole(["admin"]),
    (req, res) => {

        const mappingId = req.params.id;
        const dept_id = req.user.dept_id;

        if (!dept_id) {
            return res.status(400).json({
                message: "Department not found for logged-in admin"
            });
        }

        const checkSql = `
            SELECT m.mapping_id
            FROM CLO_PLO_Mapping m

            INNER JOIN CLO c
                ON m.clo_id = c.clo_id

            INNER JOIN Course co
                ON c.course_id = co.course_id

            INNER JOIN PLO p
                ON m.plo_id = p.plo_id

            INNER JOIN Program pr
                ON p.program_id = pr.program_id

            WHERE m.mapping_id = ?
              AND co.dept_id = ?
              AND pr.dept_id = ?
        `;

        db.query(
            checkSql,
            [mappingId, dept_id, dept_id],
            (err, results) => {

                if (err) {
                    console.error(
                        "CHECK DELETE MAPPING ERROR:",
                        err
                    );

                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (results.length === 0) {
                    return res.status(404).json({
                        message: "Mapping not found or does not belong to your department"
                    });
                }


                const deleteSql = `
                    DELETE FROM CLO_PLO_Mapping
                    WHERE mapping_id = ?
                `;

                db.query(
                    deleteSql,
                    [mappingId],
                    (err) => {

                        if (err) {
                            console.error(
                                "DELETE MAPPING ERROR:",
                                err
                            );

                            return res.status(500).json({
                                message: "Failed to delete mapping"
                            });
                        }

                        res.json({
                            message: "CLO-PLO mapping deleted successfully"
                        });
                    }
                );
            }
        );
    }
);
// superadmindasboard  card count 
app.get('/api/dashboard/counts', authMiddleware, checkRole(["admin","super_admin"]), (req, res) => {

    const counts = {};

    // Student Count
    db.query("SELECT COUNT(*) AS total FROM student", (err, sResult) => {

        if (err) {
            console.log("Student count error:", err);
            return res.status(500).json({ error: "Student count failed" });
        }

        counts.students = sResult[0].total;


        // Teacher Count
        db.query("SELECT COUNT(*) AS total FROM teacher", (err, tResult) => {

            if (err) {
                console.log("Teacher count error:", err);
                return res.status(500).json({ error: "Teacher count failed" });
            }

            counts.teachers = tResult[0].total;


            // Admin Count
            db.query("SELECT COUNT(*) AS total FROM admin", (err, aResult) => {

                if (err) {
                    console.log("Admin count error:", err);
                    return res.status(500).json({ error: "Admin count failed" });
                }

                counts.admins = aResult[0].total;


                // Department Count
                db.query("SELECT COUNT(*) AS total FROM department", (err, dResult) => {

                    if (err) {
                        console.log("Department count error:", err);
                        return res.status(500).json({ error: "Department count failed" });
                    }

                    counts.departments = dResult[0].total;


                    console.log("DASHBOARD COUNTS:", counts);

                    res.json(counts);

                });

            });

        });

    });

});
// admin dasboards cards counts.....//
   app.get('/api/admin/dashboard/counts', authMiddleware, checkRole(["admin"]), (req, res) => {

    const deptId = req.user.dept_id;

    if(!deptId){
        return res.status(400).json({
            message:"Department ID not found"
        });
    }

    let counts = {};


    // Teacher Count
    db.query(
        "SELECT COUNT(*) AS total FROM Teacher WHERE dept_id=?",
        [deptId],
        (err, teacherResult)=>{

            if(err){
                return res.status(500).json(err);
            }

            counts.teachers = teacherResult[0].total;


            // Students Count
            db.query(
            `
            SELECT COUNT(*) AS total
            FROM Student s
            JOIN Program p
            ON s.program_id = p.program_id
            WHERE p.dept_id=?
            `,
            [deptId],
            (err, studentResult)=>{

                if(err){
                    return res.status(500).json(err);
                }

                counts.students = studentResult[0].total;


                // Courses Count
                db.query(
                `
                SELECT COUNT(DISTINCT c.course_id) AS total
                FROM Course c
                JOIN Course_Offering co
                ON c.course_id = co.course_id
                JOIN Teacher t
                ON co.teacher_id = t.teacher_id
                WHERE t.dept_id=?
                `,
                [deptId],
                (err, courseResult)=>{

                    if(err){
                        return res.status(500).json(err);
                    }

                    counts.courses = courseResult[0].total;


                    // Enrollment Count
                    db.query(
                    `
                    SELECT COUNT(*) AS total
                    FROM Enrollment e
                    JOIN Course_Offering co
                    ON e.offering_id = co.offering_id
                    JOIN Teacher t
                    ON co.teacher_id = t.teacher_id
                    WHERE t.dept_id=?
                    `,
                    [deptId],
                    (err, enrollResult)=>{

                        if(err){
                            return res.status(500).json(err);
                        }

                        counts.enrollment = enrollResult[0].total;


                        res.json(counts);

                    });

                });

            });

        });

});


app.listen(3000, () => {
    console.log('Server running on port 3000');
});