
// Firebase 設定
const firebaseConfig = {
    apiKey: "AIzaSyCZHfGsfgvbodk06Rm5ouVqy4qlXE0Bayw",
    authDomain: "movie-dac04.firebaseapp.com",
    projectId: "movie-dac04",
    storageBucket: "movie-dac04.firebasestorage.app",
    messagingSenderId: "325371212183",
    appId: "1:325371212183:web:230ba8de479b27046994d2"
};

// 初始化 Firebase
firebase.initializeApp(firebaseConfig);

// 建立資料庫連線
const db = firebase.firestore();

// 建立登入系統
const auth = firebase.auth();

// Google 登入提供者
const googleProvider = new firebase.auth.GoogleAuthProvider();

// Google 登入
function googleLogin() {
    auth.signInWithPopup(googleProvider)
        .then((result) => {
            console.log("登入成功！");
            console.log("使用者：", result.user.email);

            alert("歡迎登入，" + result.user.displayName);
        })
        .catch((error) => {
            console.error("登入失敗：", error);
            alert("登入失敗：" + error.message);
        });
}

// Google 登出
function googleLogout() {
    auth.signOut()
        .then(() => {
            alert("已成功登出！");
        })
        .catch((error) => {
            console.error("登出失敗：", error);
        });
}

// 監聽登入狀態
auth.onAuthStateChanged((user) => {
    if (user) {
        console.log("目前登入帳號：", user.email);
    } else {
        console.log("目前沒有使用者登入");
    }
});

// 測試連線
console.log("Firebase 連接成功！");
console.log("資料庫：", db);
console.log("Google 登入系統已準備完成！");
