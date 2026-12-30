
// ======================================
// 星影電影院｜會員與管理員登入系統
// ======================================

// 管理員 UID 名單
const adminUIDs = [
    "wKtb0dXcNSTfLtdTzp8eTPn0t9d2",
    "YjW8MfMofNdcgl6hW0skBG0c17M2"
];

// 取得 HTML 元素
const googleLoginButton =
    document.getElementById("google-login-btn");

const emailLoginButton =
    document.getElementById("email-login-btn");

const registerButton =
    document.getElementById("register-btn");

const emailInput =
    document.getElementById("admin-email");

const passwordInput =
    document.getElementById("admin-password");

const loginMessage =
    document.getElementById("login-message");

// ======================================
// 登入後判斷身分
// ======================================

function verifyUser(user) {

    if (adminUIDs.includes(user.uid)) {

        loginMessage.textContent =
            "管理員登入成功，正在進入後台...";

        sessionStorage.setItem(
            "adminLoginApproved",
            "true"
        );

        window.location.href = "admin.html";

    } else {

        sessionStorage.removeItem("adminLoginApproved");

        loginMessage.textContent =
            "登入成功，正在返回電影首頁...";

        setTimeout(() => {
            window.location.href = "電影.html";
        }, 1200);

    }

}

// ======================================
// Google 登入
// ======================================

googleLoginButton.addEventListener("click", function() {

    googleLoginButton.disabled = true;

    loginMessage.textContent =
        "正在開啟 Google 登入...";

    const provider =
        new firebase.auth.GoogleAuthProvider();

    auth.signInWithPopup(provider)
        .then(result => {

            verifyUser(result.user);

        })
        .catch(error => {

            console.error("Google 登入失敗：", error);

            loginMessage.textContent =
                "Google 登入失敗：" + error.message;

            googleLoginButton.disabled = false;

        });

});

// ======================================
// 電子郵件登入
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

    loginMessage.textContent =
        "正在驗證帳號...";

    auth.signInWithEmailAndPassword(email, password)
        .then(result => {

            verifyUser(result.user);

        })
        .catch(error => {

            console.error("電子郵件登入失敗：", error);

            loginMessage.textContent =
                "登入失敗，請確認電子郵件與密碼。";

            emailLoginButton.disabled = false;

        });

});

// ======================================
// 電子郵件註冊
// ======================================

if (registerButton) {

    registerButton.addEventListener("click", function() {

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {

            loginMessage.textContent =
                "請輸入電子郵件與密碼。";

            return;

        }

        if (password.length < 6) {

            loginMessage.textContent =
                "密碼至少需要 6 個字元。";

            return;

        }

        registerButton.disabled = true;

        loginMessage.textContent =
            "正在建立會員帳號...";

        auth.createUserWithEmailAndPassword(email, password)
            .then(result => {

                verifyUser(result.user);

            })
            .catch(error => {

                console.error("會員註冊失敗：", error);

                if (error.code === "auth/email-already-in-use") {

                    loginMessage.textContent =
                        "此電子郵件已經註冊，請直接登入。";

                } else {

                    loginMessage.textContent =
                        "註冊失敗：" + error.message;

                }

                registerButton.disabled = false;

            });

    });

}
