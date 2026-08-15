const tabs = document.querySelectorAll(".tab");
const switchButtons = document.querySelectorAll(".switch-btn");
const forms = document.querySelectorAll(".auth-form");
const message = document.getElementById("message");

function showForm(formId) {
    forms.forEach(form => {
        form.classList.toggle("active", form.id === formId);
    });

    tabs.forEach(tab => {
        tab.classList.toggle("active", tab.dataset.form === formId);
    });

    clearErrors();
    hideMessage();
}

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        showForm(tab.dataset.form);
    });
});

switchButtons.forEach(button => {
    button.addEventListener("click", () => {
        showForm(button.dataset.form);
    });
});

document.querySelectorAll(".show-password").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);

        if (input.type === "password") {
            input.type = "text";
            button.textContent = "🙈";
        } else {
            input.type = "password";
            button.textContent = "👁";
        }
    });
});

const registerPassword = document.getElementById("registerPassword");
const strengthBar = document.querySelector(".strength-bar");
const strengthText = document.querySelector(".strength-text");

registerPassword.addEventListener("input", () => {
    const password = registerPassword.value;
    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const levels = [
        ["", 0],
        ["Very Weak", 20],
        ["Weak", 40],
        ["Medium", 60],
        ["Strong", 80],
        ["Very Strong", 100]
    ];

    strengthText.textContent = password ? levels[score][0] : "Password strength";
    strengthBar.style.width = `${levels[score][1]}%`;

    if (score <= 1) {
        strengthBar.style.background = "#ef4444";
    } else if (score <= 3) {
        strengthBar.style.background = "#f59e0b";
    } else {
        strengthBar.style.background = "#16a34a";
    }
});

function setError(id, text) {
    document.getElementById(id).textContent = text;
}

function clearErrors() {
    document.querySelectorAll(".error").forEach(error => {
        error.textContent = "";
    });
}

function showMessage(text, type) {
    message.textContent = text;
    message.className = message `${type}`;
}

function hideMessage() {
    message.textContent = "";
    message.className = "message";
}

function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getUsers() {
    return JSON.parse(localStorage.getItem("authUsers") || "[]");
}

function saveUsers(users) {
    localStorage.setItem("authUsers", JSON.stringify(users));
}

document.getElementById("registerForm").addEventListener("submit", event => {
    event.preventDefault();

    clearErrors();
    hideMessage();

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = registerPassword.value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const terms = document.getElementById("terms").checked;

    let valid = true;

    if (firstName.length < 2) {
        setError("firstNameError", "Enter a valid first name.");
        valid = false;
    }

    if (lastName.length < 2) {
        setError("lastNameError", "Enter a valid last name.");
        valid = false;
    }

    if (!validEmail(email)) {
        setError("registerEmailError", "Enter a valid email address.");
        valid = false;
    }

    if (password.length < 8) {
        setError("registerPasswordError", "Password must contain at least 8 characters.");
        valid = false;
    }
    if (password !== confirmPassword) {
        setError("confirmPasswordError", "Passwords do not match.");
        valid = false;
    }

    if (!terms) {
        setError("termsError", "You must accept the terms.");
        valid = false;
    }

    if (!valid) return;

    const users = getUsers();

    if (users.some(user => user.email === email)) {
        setError("registerEmailError", "An account with this email already exists.");
        return;
    }

    const user = {
        id: Date.now(),
        firstName,
        lastName,
        email,
        password,
        createdAt: new Date().toISOString()
    };

    users.push(user);
    saveUsers(users);

    showMessage("Account created successfully! You can now login.", "success");

    event.target.reset();

    strengthBar.style.width = "0";
    strengthText.textContent = "Password strength";

    setTimeout(() => {
        showForm("loginForm");
        document.getElementById("loginEmail").value = email;
    }, 1200);
});

document.getElementById("loginForm").addEventListener("submit", event => {
    event.preventDefault();

    clearErrors();
    hideMessage();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const remember = document.getElementById("remember").checked;

    let valid = true;

    if (!validEmail(email)) {
        setError("loginEmailError", "Enter a valid email address.");
        valid = false;
    }

    if (!password) {
        setError("loginPasswordError", "Enter your password.");
        valid = false;
    }

    if (!valid) return;

    const users = getUsers();

    const user = users.find(
        item => item.email === email && item.password === password
    );

    if (!user) {
        showMessage("Invalid email or password.", "error-message");
        return;
    }

    const session = {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        loggedInAt: new Date().toISOString()
    };

    if (remember) {
        localStorage.setItem("currentUser", JSON.stringify(session));
    } else {
        sessionStorage.setItem("currentUser", JSON.stringify(session));
    }

    showMessage(`Welcome back, ${user.firstName}! Login successful., "success"`);
});

document.getElementById("forgotPassword").addEventListener("click", event => {
    event.preventDefault();

    const email = prompt("Enter your account email:");

    if (!email) return;

    const users = getUsers();
    const exists = users.some(
        user => user.email === email.trim().toLowerCase()
    );

    if (exists) {
        alert("Password reset would be sent to your email in a real backend system.");
    } else {
        alert("No account was found with this email.");
    }
});