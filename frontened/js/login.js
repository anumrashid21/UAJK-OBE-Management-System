const form = document.getElementById("loginForm");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const res = await fetch("http://localhost:3000/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {

            localStorage.setItem("token", data.token);
          localStorage.setItem(
    "teacherData",
    JSON.stringify(data)
);
            // ✅ SUPER ADMIN ADDED HERE
            if (data.role === "super_admin") {
                window.location.href = "superadmin.html";
            }

            else if (data.role === "admin") {
                window.location.href = "admin-dashboard.html";
            }

            else if (data.role === "teacher") {
                window.location.href = "teacher-dashboard.html";
            }

            else if (data.role === "student") {
                window.location.href = "student-dashboard.html";
            }

        } else {
            document.getElementById("msg").innerText = data.message || "Login failed";
        }

    } catch (err) {
        document.getElementById("msg").innerText = "Server Error";
    }
});

/* PASSWORD SHOW/HIDE */
function togglePassword(){
    const pass = document.getElementById("password");

    if(pass.type === "password"){
        pass.type = "text";
    } else {
        pass.type = "password";
    }
}