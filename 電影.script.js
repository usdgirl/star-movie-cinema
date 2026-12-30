
// 電影資料（改由 Firebase Firestore 載入）
let movies = [];

// 顯示電影
function showMovies(data) {
    const movieList = document.getElementById("movie-list");

    movieList.innerHTML = "";

    data.forEach(movie => {
        movieList.innerHTML += `
            <div class="movie-card">
                <div class="poster">${movie.icon || "🎬"}</div>

                <div class="movie-info">
                    <h3>${movie.name}</h3>
                    <p>${movie.type}・${movie.year || "未提供年份"}</p>

                    <button onclick="viewMovie('${movie.id}')">
                        查看電影
                    </button>
                </div>
            </div>
        `;
    });
}

// 從 Firebase 讀取電影
function loadMovies() {
    db.collection("Movies")
        .where("status", "==", "active")
        .get()
        .then(snapshot => {
            movies = [];

            snapshot.forEach(doc => {
    const data = doc.data();

    movies.push({
        id: doc.id,
        name: data.title || "未命名電影",
        type: data.category || "其他",
        year: data.year || "未提供年份",
        description: data.description || "暫無電影介紹",
        icon: data.icon || "🎬"
    });
});

// 顯示電影
showMovies(movies);

console.log("電影資料載入成功！", movies);

})
.catch(error => {
    console.error("讀取電影失敗：", error);
});
}


// 搜尋電影
function searchMovies() {
    const keyword = document
        .getElementById("search")
        .value
        .trim()
        .toLowerCase();

    const result = movies.filter(movie =>
        movie.name.toLowerCase().includes(keyword)
    );

    showMovies(result);
}

// 查看電影詳細資訊
function viewMovie(id) {

    const movie = movies.find(item => item.id === id);

    if (!movie) return;

    // 取得詳細資訊區域
    const detail = document.getElementById("movie-detail");

    // 填入電影資料
    document.getElementById("detail-title").textContent =
        movie.name;

    document.getElementById("detail-category").textContent =
        "電影類型：" + movie.type;

    document.getElementById("detail-year").textContent =
        "上映年份：" + movie.year;

    document.getElementById("detail-description").textContent =
        "電影介紹：" + (movie.description || "暫無電影介紹");

    // 顯示詳細資訊
    detail.style.display = "block";

    // 載入這部電影的上映場次
    loadShowtimes(movie.id);

    // 捲動至詳細資訊
    detail.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// 載入電影場次
function loadShowtimes(movieId) {

    const showtimeSection = document.getElementById("showtime-section");
    const showtimeList = document.getElementById("showtime-list");

    // 顯示場次區域
    showtimeSection.style.display = "block";

    // 清空舊場次
    showtimeList.innerHTML = "正在載入場次...";

    // 從 Firestore 讀取指定電影的場次
    db.collection("Showtimes")
        .where("movieId", "==", movieId)
        .get()
        .then(snapshot => {

            showtimeList.innerHTML = "";

            if (snapshot.empty) {
                showtimeList.textContent = "目前沒有安排上映場次。";
                return;
            }

            snapshot.forEach(doc => {

                const showtime = doc.data();

                showtimeList.innerHTML += `
                    <div class="showtime-card">

                        <h3>${showtime.date}</h3>

                        <p>時間：${showtime.startTime} - ${showtime.endTime}</p>

                        <p>影廳：${showtime.hall}</p>

                        <p>票價：NT$${showtime.price}</p>

                        <button onclick="selectShowtime('${doc.id}')">
                            選擇場次
                        </button>

                    </div>
                `;

            });

        })
        .catch(error => {

            console.error("讀取場次失敗：", error);

            showtimeList.textContent = "場次載入失敗，請稍後再試。";

        });

}

// 目前登入的使用者
let currentUser = null;

// 目前選擇的場次
let selectedShowtime = null;

// 選擇電影場次
function selectShowtime(showtimeId) {

    db.collection("Showtimes")
        .doc(showtimeId)
        .get()
        .then(doc => {

            if (!doc.exists) {
                alert("找不到這個場次！");
                return;
            }

            selectedShowtime = {
                id: doc.id,
                ...doc.data()
            };

            console.log("已選擇場次：", selectedShowtime);

            // 將場次資料傳送到購票頁面
            const bookingData = {
                showtimeId: selectedShowtime.id,
                movieId: selectedShowtime.movieId,
                movieName: selectedShowtime.movieName,
                date: selectedShowtime.date,
                startTime: selectedShowtime.startTime,
                endTime: selectedShowtime.endTime,
                hall: selectedShowtime.hall,
                price: selectedShowtime.price
            };

            // 儲存場次資料
            sessionStorage.setItem(
                "selectedShowtime",
                JSON.stringify(bookingData)
            );

            // 跳轉到購票頁面
            window.location.href = "booking.html";

                    })
                    .catch(error => {
                        console.error("選擇場次失敗：", error);
                        alert("選擇場次失敗，請稍後再試。");
                    });

            }



// 返回電影列表
function closeMovieDetail() {

    document.getElementById("movie-detail").style.display =
        "none";

    document.getElementById("showtime-section").style.display =
        "none";

    document.getElementById("movies").scrollIntoView({
        behavior: "smooth"
    });

}

// 管理員帳號
const adminEmails = [
    "s11355046@gm2.nutn.edu.tw",
    "usdgirl1202@gmail.com"
];

// Google 登入
function login() {
    googleLogin();
}

// ======================================
// 使用者資料管理
// ======================================

// 管理員 UID
const adminUIDs = [
    "wKtb0dXcNSTfLtdTzp8eTPn0t9d2",
    "YjW8MfMofNdcgl6hW0skBG0c17M2"
];

// 建立或更新使用者資料
async function saveUserData(user) {

    const userRef = db.collection("Users").doc(user.uid);

    try {
        const userDoc = await userRef.get();

        // 判斷是否為管理員
        const isAdmin = adminUIDs.includes(user.uid);

        // 已有資料：不覆蓋原本的註冊時間與身分
        if (userDoc.exists) {
            console.log("使用者資料已存在，不重複建立。");
            return;
        }

        // 建立新使用者資料
        const userData = {
            uid: user.uid,
            email: user.email || "",
            displayName: user.displayName || "未設定名稱",
            role: isAdmin ? "admin" : "user",
            provider: user.providerData[0]?.providerId === "google.com"
                ? "google"
                : "password",
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        await userRef.set(userData);

        console.log("使用者資料建立成功！", userData);

    } catch (error) {
        console.error("建立使用者資料失敗：", error);
    }
}


// 監聽登入狀態
auth.onAuthStateChanged(async user => {

    const loginButton = document.querySelector(".login-btn");
    const adminPanel = document.getElementById("admin-panel");
    const adminEntry = document.getElementById("admin-entry");
    if (!loginButton) return;

    if (user) {
        currentUser = user;

        // 自動建立使用者資料
        await saveUserData(user);

        // 使用 UID 判斷管理員
        const isAdmin = adminUIDs.includes(user.uid);
        if (adminEntry) {
            adminEntry.style.display = isAdmin ? "inline-block" : "none";
        }

        loginButton.textContent = "登出 (" + (user.displayName || user.email) + ")";

        loginButton.onclick = googleLogout;

        // 只有指定管理員顯示管理介面
        if (adminPanel) {
            adminPanel.style.display = isAdmin ? "block" : "none";
        }

        console.log("登入帳號：", user.email);
        console.log("管理員狀態：", isAdmin);

    } else {
        currentUser = null;
        if (adminEntry) {
            adminEntry.style.display = "none";
        }

        loginButton.textContent = "Google 登入";
        loginButton.onclick = login;

        if (adminPanel) {
            adminPanel.style.display = "none";
        }

    }

});


// 網頁啟動後載入電影
loadMovies();
