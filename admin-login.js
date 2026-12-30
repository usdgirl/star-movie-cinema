// ======================================
// 星影電影院｜管理員登入系統
// ======================================

// 管理員 UID 名單
const adminUIDs = [
    "wKtb0dXcNSTfLtdTzp8eTPn0t9d2",
    "YjW8MfMofNdcgl6hW0skBG0c17M2"
];

// 取得 HTML 元素
const googleLoginButton = document.getElementById("google-login-btn");
const emailLoginButton = document.getElementById("email-login-btn");

const emailInput = document.getElementById("admin-email");
const passwordInput = document.getElementById("admin-password");

const loginMessage = document.getElementById("login-message");

// ======================================
// 管理員身分驗證
// ======================================

function verifyAdmin(user) {

    if (adminUIDs.includes(user.uid)) {

        loginMessage.textContent =
            "管理員驗證成功，正在進入後台...";

        sessionStorage.setItem("adminLoginApproved", "true");

        window.location.href = "admin.html";

    } else {

        loginMessage.textContent =
            "此帳號不是管理員，將返回電影首頁。";

        auth.signOut().then(() => {

            setTimeout(() => {
                window.location.href = "電影.html";
            }, 1800);

        });

    }

}

// ======================================
// Google 登入
// ======================================

googleLoginButton.addEventListener("click", function() {

    googleLoginButton.disabled = true;

    loginMessage.textContent = "正在開啟 Google 登入...";

    const provider = new firebase.auth.GoogleAuthProvider();

    auth.signInWithPopup(provider)
        .then(result => {

            verifyAdmin(result.user);

        })
        .catch(error => {

            console.error("Google 登入失敗：", error);

            loginMessage.textContent =
                "Google 登入失敗：" + error.message;

            googleLoginButton.disabled = false;

        });

});

// ======================================
// 電子郵件與密碼登入
// ======================================

emailLoginButton.addEventListener("click", function() {

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {

        loginMessage.textContent =
            "請輸入電子郵件與密碼。";

        return;

    }

    emailLoginButton.disabled = true;

    loginMessage.textContent = "正在驗證帳號...";

    auth.signInWithEmailAndPassword(email, password)
        .then(result => {

            verifyAdmin(result.user);

        })
        .catch(error => {

            console.error("電子郵件登入失敗：", error);

            loginMessage.textContent =
                "登入失敗，請確認電子郵件與密碼。";

            emailLoginButton.disabled = false;

        });

});