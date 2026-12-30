// ======================================
// 星影電影院｜管理員後台
// ======================================

// 管理員帳號
// 管理員 UID 名單
const adminUIDs = [
    "wKtb0dXcNSTfLtdTzp8eTPn0t9d2",
    "YjW8MfMofNdcgl6hW0skBG0c17M2"
];

// 取得 HTML 元素
const adminContainer = document.querySelector(".admin-container");
const navItems = document.querySelectorAll(".nav-item[href^='#']");
const sections = document.querySelectorAll(".content-section");
const pageTitle = document.querySelector(".topbar h1");
const logoutButton = document.getElementById("logout-btn");
// 電影管理區域
const movieManagement = document.getElementById("movie-management");
// 新增電影表單元素
const addMovieButton = document.getElementById("add-movie-btn");
const movieFormContainer = document.getElementById("movie-form-container");
const movieForm = document.getElementById("movie-form");
const cancelMovieButton = document.getElementById("cancel-movie-btn");
const movieFormTitle = document.getElementById("movie-form-title");
// 場次管理元素
const showtimeManagement = document.getElementById("showtime-management");
const addShowtimeButton = document.getElementById("add-showtime-btn");
const showtimeFormContainer = document.getElementById("showtime-form-container");
const showtimeForm = document.getElementById("showtime-form");
const cancelShowtimeButton = document.getElementById("cancel-showtime-btn");
const showtimeFormTitle = document.getElementById("showtime-form-title");

// 頁面名稱
const pageNames = {
    dashboard: "儀表板",
    movies: "電影管理",
    showtimes: "場次管理",
    bookings: "訂單管理",
    users: "會員管理"
};

// ======================================
// 頁面切換功能
// ======================================

function showSection(sectionId) {

    sections.forEach(section => {
        section.style.display = "none";
    });

    const targetSection = document.getElementById(sectionId);

    if (targetSection) {
        targetSection.style.display = "block";
    }

    navItems.forEach(item => {
        item.classList.remove("active");
    });

    const activeItem = document.querySelector(
        `.nav-item[href="#${sectionId}"]`
    );

    if (activeItem) {
        activeItem.classList.add("active");
    }

    if (pageTitle && pageNames[sectionId]) {
        pageTitle.textContent = pageNames[sectionId];
    }
}

// ======================================
// 儀表板統計功能
// ======================================

function loadDashboardStats() {

    // 取得電影總數
    db.collection("Movies").get()
        .then(snapshot => {

            const movieCount = snapshot.size;

            const movieCountElement =
                 document.getElementById("movie-count");

            if (movieCountElement) {
                movieCountElement.textContent = movieCount;
}

            console.log("電影總數：", movieCount);

        })
        .catch(error => {

            console.error("讀取電影統計失敗：", error);

        });

}

// ======================================
// 場次統計功能
// ======================================

function loadShowtimeStats() {

    db.collection("Showtimes").get()
        .then(snapshot => {

            // 取得場次總數
            const showtimeCount = snapshot.size;

            // 更新儀表板數字
            const showtimeCountElement =
                document.getElementById("showtime-count");

            if (showtimeCountElement) {
                showtimeCountElement.textContent = showtimeCount;
}

            console.log("場次總數：", showtimeCount);

        })
        .catch(error => {

            console.error("讀取場次統計失敗：", error);

        });

}


// ======================================
// 訂單管理功能
// ======================================

function loadBookings() {

    const bookingManagement =
        document.getElementById("booking-management");

    if (!bookingManagement) {
          return;
    }

    bookingManagement.innerHTML =
        "<p>正在載入訂單資料...</p>";

    db.collection("Bookings")
    .get()
    .then(snapshot => {

        console.log(
            "Firestore 訂單查詢完成，筆數：",
            snapshot.size
        );

        // 更新儀表板訂單總數
        const bookingCountElement =
           document.getElementById("booking-count");

        if (bookingCountElement) {
            bookingCountElement.textContent = snapshot.size;
        }

            

            bookingManagement.innerHTML = "";

            if (snapshot.empty) {
                bookingManagement.innerHTML =
                    "<p>目前沒有訂單資料。</p>";
                return;
            }

            // 將訂單整理成陣列，依建立時間排序
            const bookings = [];

            snapshot.forEach(doc => {

                bookings.push({
                    id: doc.id,
                    ...doc.data()
                });

            });

            bookings.sort((a, b) => {

                const timeA = a.createdAt?.toMillis
                    ? a.createdAt.toMillis()
                    : 0;

                const timeB = b.createdAt?.toMillis
                    ? b.createdAt.toMillis()
                    : 0;

                return timeB - timeA;

            });

            // 顯示每筆訂單
bookings.forEach(booking => {

    const card = document.createElement("div");
    card.className = "admin-movie-card";

    // 電影名稱
    const title = document.createElement("h3");
    title.textContent =
        booking.movieName || "未提供電影名稱";

    // 訂單資訊
    const info = document.createElement("p");
    info.textContent =
        "日期：" + (booking.date || "未提供") +
        "｜時間：" + (booking.startTime || "未提供") +
        "｜" + (booking.hall || "未提供影廳");

    // 購票資訊
    const ticket = document.createElement("p");
    ticket.textContent =
        "票數：" +
        (booking.quantity ?? (booking.seat ? 1 : "未提供")) +
        " 張｜總金額：NT$" +
        (booking.totalPrice ?? "未提供");

    // 訂單狀態
    const status = document.createElement("p");
    status.textContent =
        "狀態：" + (booking.status || "未提供");

    // 訂單編號
    const orderId = document.createElement("p");
    orderId.textContent = "訂單編號：" + booking.id;

    // 會員 UID
    const userId = document.createElement("p");
    userId.textContent =
        "會員 UID：" + (booking.userId || "未提供");

    // 刪除按鈕
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "刪除訂單";
    deleteButton.className = "delete-movie-btn";

    deleteButton.addEventListener("click", function() {

        const confirmDelete = confirm(
            "確定要刪除這筆「" +
            (booking.movieName || "未提供電影名稱") +
            "」訂單嗎？"
        );

        if (!confirmDelete) {
            return;
        }

        db.collection("Bookings")
            .doc(booking.id)
            .delete()
            .then(() => {

                alert("訂單刪除成功！");

                // 重新載入訂單
                loadBookings();

            })
            .catch(error => {

                console.error("刪除訂單失敗：", error);

                alert("刪除訂單失敗，請檢查 Firestore 權限。");

            });

    });

    card.append(
        title,
        info,
        ticket,
        status,
        orderId,
        userId,
        deleteButton
    );

        bookingManagement.appendChild(card);

});

// 訂單資料載入完成
console.log("訂單資料載入成功！", bookings);

})
.catch(error => {

    console.error("讀取訂單失敗：", error);

    bookingManagement.textContent =
        "訂單資料載入失敗，請檢查 Firestore 權限。";

});

}

// ======================================
// 使用者統計功能
function loadUserStats() {

    db.collection("Users").get()
        .then(snapshot => {

            // 使用者總數
            const totalUsers = snapshot.size;

            // 管理員數量
            let adminCount = 0;

            // 一般使用者數量
            let normalCount = 0;

            snapshot.forEach(doc => {

                const user = doc.data();

                if (user.role === "admin") {
                    adminCount++;
                } else {
                    normalCount++;
                }

            });

            // 更新會員總數
            const totalUserElement =
                document.getElementById("total-user-count");

            if (totalUserElement) {
                totalUserElement.textContent = totalUsers;
            }

            // 更新一般會員數量
            const normalUserElement =
                document.getElementById("normal-user-count");

            if (normalUserElement) {
                normalUserElement.textContent = normalCount;
            }

            // 更新管理員數量
            const adminUserElement =
                document.getElementById("admin-user-count");

            if (adminUserElement) {
                adminUserElement.textContent = adminCount;
            }

            console.log("使用者總數：", totalUsers);
            console.log("一般使用者：", normalCount);
            console.log("管理員人數：", adminCount);

        })
        .catch(error => {

            console.error("讀取使用者統計失敗：", error);

        });

}

// ======================================
// 電影資料載入
// ======================================

function loadAdminMovies() {

    if (!movieManagement) {
        return;
    }

    movieManagement.innerHTML = "<p>正在載入電影資料...</p>";
    db.collection("Movies").get()
        .then(snapshot => {

            movieManagement.innerHTML = "";

            if (snapshot.empty) {
                movieManagement.innerHTML = "<p>目前沒有電影資料。</p>";
                return;
            }

            snapshot.forEach(doc => {

                const movie = doc.data();

                const card = document.createElement("div");
                card.className = "admin-movie-card";

                const title = document.createElement("h3");
                title.textContent = movie.title || "未命名電影";

                const category = document.createElement("p");
                category.textContent = "類型：" + (movie.category || "未分類");

                const year = document.createElement("p");
                year.textContent = "年份：" + (movie.year || "未提供");

                const status = document.createElement("p");
                status.textContent = "狀態：" +
                    (movie.status === "active" ? "上映中" : "未上映");

                const description = document.createElement("p");
                description.textContent = movie.description || "暫無電影介紹";

                // 編輯按鈕
                const editButton = document.createElement("button");
                editButton.textContent = "編輯";
                editButton.className = "edit-movie-btn";

                editButton.addEventListener("click", function() {
                    editMovie(doc.id);
                });

                // 刪除按鈕（稍後會加入功能）
                const deleteButton = document.createElement("button");
                deleteButton.textContent = "刪除";
                deleteButton.className = "delete-movie-btn";

                // 刪除電影功能
                deleteButton.addEventListener("click", function() {

                    const confirmDelete = confirm(
                        "確定要刪除電影「" + (movie.title || "未命名電影") + "」嗎？"
                    );

                    if (!confirmDelete) {
                        return;
                    }

                    db.collection("Movies").doc(doc.id).delete()
                        .then(() => {

                            alert("電影刪除成功！");

                            // 重新載入電影列表與統計
                            loadAdminMovies();
                            loadDashboardStats();
                        })
                        .catch(error => {

                            console.error("刪除電影失敗：", error);

                            alert("刪除電影失敗，請檢查資料庫權限。");

                        });

                });

                card.append(
                    title,
                    category,
                    year,
                    status,
                    description,
                    editButton,
                    deleteButton
                );

                movieManagement.appendChild(card);

            });

        })
        .catch(error => {

            console.error("載入電影失敗：", error);

            movieManagement.textContent =
                "電影資料載入失敗，請檢查資料庫權限。";

        });
}

// ======================================
// 編輯電影資料
// ======================================

function editMovie(movieId) {

    if (!movieForm || !movieFormTitle || !movieFormContainer) {
        return;
    }

    db.collection("Movies").doc(movieId).get()
        .then(doc => {

            if (!doc.exists) {
                alert("找不到這部電影！");
                return;
            }

            const movie = doc.data();

            // 填入原本的電影資料
            document.getElementById("edit-movie-id").value = movieId;
            document.getElementById("movie-title").value = movie.title || "";
            document.getElementById("movie-category").value = movie.category || "";
            document.getElementById("movie-year").value = movie.year || "";
            document.getElementById("movie-description").value = movie.description || "";
            document.getElementById("movie-status").value = movie.status || "active";

            // 修改表單標題
            movieFormTitle.textContent = "編輯電影";

            // 顯示表單
            movieFormContainer.style.display = "block";

        })
        .catch(error => {

            console.error("讀取電影失敗：", error);
            alert("無法讀取電影資料！");

        });

}

// ======================================
// 新增電影表單開啟與關閉
// ======================================

// 點擊新增電影
if (addMovieButton) {

    addMovieButton.addEventListener("click", function() {

    // 清空表單
    movieForm.reset();

    // 清空編輯 ID
    document.getElementById("edit-movie-id").value = "";

    // 設定標題
    movieFormTitle.textContent = "新增電影";

    // 顯示表單
    movieFormContainer.style.display = "block";

});

}

// 點擊取消
if (cancelMovieButton) {

    cancelMovieButton.addEventListener("click", function() {
    movieForm.reset();

    movieFormContainer.style.display = "none";

});

}

// ======================================
// 載入電影選單
// ======================================

function loadShowtimeMovies() {

    const movieSelect = document.getElementById("showtime-movie");

    if (!movieSelect) {
        return;
    }

    movieSelect.innerHTML = '<option value="">正在載入電影...</option>';

    db.collection("Movies")
        .where("status", "==", "active")
        .get()
        .then(snapshot => {

            movieSelect.innerHTML = '<option value="">請選擇電影</option>';

            if (snapshot.empty) {
                movieSelect.innerHTML = '<option value="">目前沒有上映中的電影</option>';
                return;
            }

            snapshot.forEach(doc => {

                const movie = doc.data();

                const option = document.createElement("option");

                option.value = doc.id;
                option.textContent = movie.title || "未命名電影";

                movieSelect.appendChild(option);

            });

        })
        .catch(error => {

            console.error("載入電影選單失敗：", error);

            movieSelect.innerHTML = '<option value="">電影載入失敗</option>';

        });

}

// ======================================
// 場次表單開啟與關閉
// ======================================

// ======================================
// 載入場次資料
// ======================================



   
function loadShowtimes() {

    if (!showtimeManagement) {
        return;
    }

    showtimeManagement.innerHTML = "<p>正在載入場次資料...</p>";

    db.collection("Showtimes")
        .orderBy("date", "asc")
        .orderBy("startTime", "asc")
        .get()
        .then(snapshot => {

            showtimeManagement.innerHTML = "";

            if (snapshot.empty) {
                showtimeManagement.innerHTML = "<p>目前沒有場次資料。</p>";
                return;
            }

            snapshot.forEach(doc => {

                const showtime = doc.data();

                const card = document.createElement("div");
                card.className = "admin-movie-card";

                const title = document.createElement("h3");
                title.textContent = showtime.movieName || "未命名電影";

                const date = document.createElement("p");
                date.textContent = "日期：" + showtime.date;

                const time = document.createElement("p");
                time.textContent =
                    "時間：" + showtime.startTime + "－" + showtime.endTime;

                const hall = document.createElement("p");
                hall.textContent = "放映廳：" + showtime.hall;

                const price = document.createElement("p");
                price.textContent = "票價：NT$" + showtime.price;

                // 編輯場次按鈕
                const editButton = document.createElement("button");
                editButton.textContent = "編輯";
                editButton.className = "edit-movie-btn";

                editButton.addEventListener("click", function() {
                    editShowtime(doc.id);
                });

                // 刪除場次按鈕
                const deleteButton = document.createElement("button");
                deleteButton.textContent = "刪除";
                deleteButton.className = "delete-movie-btn";

                deleteButton.addEventListener("click", function() {

                    const confirmDelete = confirm(
                        "確定要刪除「" +
                        (showtime.movieName || "未命名電影") +
                        "」這個場次嗎？"
                    );

                    if (!confirmDelete) {
                        return;
                    }

                    db.collection("Showtimes").doc(doc.id).delete()
                        .then(() => {

                            alert("場次刪除成功！");
                            loadShowtimes();

                        })
                        .catch(error => {

                            console.error("刪除場次失敗：", error);
                            alert("刪除場次失敗，請檢查資料庫權限。");

                        });

                });

                card.append(
                    title,
                    date,
                    time,
                    hall,
                    price,
                    editButton,
                    deleteButton
                );

                showtimeManagement.appendChild(card);

            });

        })
        .catch(error => {

            console.error("載入場次失敗：", error);

            showtimeManagement.textContent =
                "場次資料載入失敗，請檢查資料庫權限。";

        });

}


// ======================================
// 編輯場次資料
// ======================================

function editShowtime(showtimeId) {

    if (!showtimeForm || !showtimeFormTitle || !showtimeFormContainer) {
        return;
    }

    db.collection("Showtimes").doc(showtimeId).get()
        .then(doc => {

            if (!doc.exists) {
                alert("找不到這個場次！");
                return;
            }

            const showtime = doc.data();

            // 填入原本的場次資料
            document.getElementById("edit-showtime-id").value = showtimeId;
            document.getElementById("showtime-movie").value = showtime.movieId || "";
            document.getElementById("showtime-date").value = showtime.date || "";
            document.getElementById("showtime-start").value = showtime.startTime || "";
            document.getElementById("showtime-end").value = showtime.endTime || "";
            document.getElementById("showtime-hall").value = showtime.hall || "";
            document.getElementById("showtime-price").value = showtime.price || "";

            // 修改表單標題
            showtimeFormTitle.textContent = "編輯場次";

            // 顯示表單
            showtimeFormContainer.style.display = "block";

        })
        .catch(error => {

            console.error("讀取場次失敗：", error);
            alert("無法讀取場次資料！");

        });

}


// ======================================
// 儲存場次資料
// ======================================

if (showtimeForm) {

    showtimeForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // 取得表單資料
    const movieId = document.getElementById("showtime-movie").value;
    const movieSelect = document.getElementById("showtime-movie");
    const movieName = movieSelect.options[movieSelect.selectedIndex].text;

    const date = document.getElementById("showtime-date").value;
    const startTime = document.getElementById("showtime-start").value;
    const endTime = document.getElementById("showtime-end").value;
    const hall = document.getElementById("showtime-hall").value;
    const price = Number(document.getElementById("showtime-price").value);

    // 檢查資料
    if (!movieId || !date || !startTime || !endTime || !hall || price <= 0) {
        alert("請完整填寫所有場次資料！");
        return;
    }

    // 檢查播放時間
    if (endTime <= startTime) {
        alert("結束時間必須晚於開始時間！");
        return;
    }

    // 建立場次資料
    const showtimeData = {
        movieId: movieId,
        movieName: movieName,
        date: date,
        startTime: startTime,
        endTime: endTime,
        hall: hall,
        price: price
    };


// 取得目前正在編輯的場次 ID
const showtimeId = document.getElementById("edit-showtime-id").value;

let savePromise;

// 判斷新增或編輯
if (showtimeId) {

    // 更新原有場次
    savePromise = db.collection("Showtimes")
        .doc(showtimeId)
        .update(showtimeData);

} else {

    // 新增場次時才建立建立時間
    showtimeData.createdAt =
        firebase.firestore.FieldValue.serverTimestamp();

    savePromise = db.collection("Showtimes")
        .add(showtimeData);

}

// 執行儲存
savePromise
    .then(() => {

        alert(showtimeId ? "場次修改成功！" : "場次新增成功！");

        showtimeForm.reset();

        document.getElementById("edit-showtime-id").value = "";

        showtimeFormContainer.style.display = "none";

        showtimeFormTitle.textContent = "新增場次";

        loadShowtimes();

    })
    .catch(error => {

        console.error("儲存場次失敗：", error);

        alert("儲存場次失敗，請檢查 Firestore 權限。");

    });


});

}

// 點擊新增場次
if (addShowtimeButton) {

    addShowtimeButton.addEventListener("click", function() {

    showtimeForm.reset();

    document.getElementById("edit-showtime-id").value = "";

    showtimeFormTitle.textContent = "新增場次";

    showtimeFormContainer.style.display = "block";

});

}

// 點擊取消
if (cancelShowtimeButton) {

    cancelShowtimeButton.addEventListener("click", function() {

    showtimeForm.reset();

    document.getElementById("edit-showtime-id").value = "";

    showtimeFormContainer.style.display = "none";

});

}

// ======================================
// 儲存電影資料
// ======================================

// ======================================
// 儲存電影資料
// ======================================

if (movieForm) {

    movieForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // 取得表單資料
    const title = document.getElementById("movie-title").value.trim();
    const category = document.getElementById("movie-category").value.trim();
    const year = document.getElementById("movie-year").value;
    const description = document.getElementById("movie-description").value.trim();
    const status = document.getElementById("movie-status").value;

    // 檢查資料
    if (!title || !category || !year) {
        alert("請填寫電影名稱、類型及上映年份！");
        return;
    }

    // 建立電影資料
    const movieData = {
        title: title,
        category: category,
        year: year,
        description: description,
        status: status,
        icon: "🎬"
    };

    // 判斷目前是新增還是編輯
    const movieId = document.getElementById("edit-movie-id").value;

    let savePromise;

    if (movieId) {

        // 編輯既有電影
        savePromise = db.collection("Movies")
            .doc(movieId)
            .update(movieData);

    } else {

        // 新增電影
        savePromise = db.collection("Movies")
            .add(movieData);

    }

    // 執行儲存
    savePromise
        .then(() => {

            alert(movieId ? "電影修改成功！" : "電影新增成功！");

            // 清空並關閉表單
            movieForm.reset();
            document.getElementById("edit-movie-id").value = "";
            movieFormContainer.style.display = "none";
            movieFormTitle.textContent = "新增電影";

            // 重新載入電影列表
            loadAdminMovies();
            loadDashboardStats();

        })
        .catch(error => {

            console.error("儲存電影失敗：", error);

            alert("儲存電影失敗，請檢查資料庫權限。");

        });

});

}
// ======================================
// 管理員登入驗證
// ======================================

auth.onAuthStateChanged(user => {

    const approved = sessionStorage.getItem("adminLoginApproved");

    // 檢查登入狀態與管理員帳號
    const isAdmin = user &&
    adminUIDs.includes(user.uid);

    if (!user || !approved || !isAdmin) {

        sessionStorage.removeItem("adminLoginApproved");

        // 未通過驗證，不顯示後台
        if (adminContainer) {
            adminContainer.style.visibility = "hidden";
        }

        // 清除不符合資格的登入狀態
        if (user && !isAdmin) {
            auth.signOut().finally(() => {
                window.location.replace("admin-login.html");
            });
        } else {
            window.location.replace("admin-login.html");
        }

        return;
    }

    // ==================================
    // 驗證成功
    // ==================================

    console.log("管理員驗證成功：", user.email);

    // 顯示後台
    if (adminContainer) {
        adminContainer.style.visibility = "visible";
    }
    // 初始顯示儀表板
    showSection("dashboard");

    // 載入電影資料
    loadAdminMovies();

    // 載入儀表板統計
    loadDashboardStats();
    // 載入場次統計
    loadShowtimeStats();
    // 載入訂單資料
    loadBookings();
    // 載入餐飲訂單資料
    loadFoodOrders();
    // 載入使用者統計
    loadUserStats();
    // 載入場次電影選單
    loadShowtimeMovies();
    // 載入場次列表
    loadShowtimes();

    // 綁定選單事件
    navItems.forEach(item => {

        item.addEventListener("click", function(event) {

            event.preventDefault();

            const sectionId = this.getAttribute("href").substring(1);

            if (pageNames[sectionId]) {
                showSection(sectionId);
            }

        });

    });

// ==================================
// 登出功能
// ==================================

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        const confirmLogout = confirm("確定要登出管理員帳號嗎？");

        if (!confirmLogout) {
            return;
        }

        sessionStorage.removeItem("adminLoginApproved");

        auth.signOut()
            .then(() => {
                window.location.replace("admin-login.html");
            })
            .catch(error => {
                console.error("登出失敗：", error);
                alert("登出失敗，請稍後再試。");
            });

    });

}

});

// ======================================
// 星影電影院｜訂單管理
// ======================================

// 取得訂單管理區域
const bookingManagement =
    document.getElementById("booking-management");
// 取得餐飲訂單管理區域
const foodOrderManagement =
    document.getElementById("food-order-management");


// ======================================
// 載入所有訂單
// ======================================


// ======================================
// 載入所有訂單
// ======================================

async function loadBookings() {

    if (!bookingManagement) {
        return;
    }

    bookingManagement.innerHTML =
        "<p>正在載入訂單資料...</p>";

    try {

        const snapshot = await db
            .collection("Bookings")
            .orderBy("createdAt", "desc")
            .get();

        if (snapshot.empty) {

            bookingManagement.innerHTML =
                "<p>目前沒有任何訂單。</p>";

            return;

        }

        let bookingsHTML = "";

        snapshot.forEach(doc => {

            const booking = doc.data();

            const seats = Array.isArray(booking.seats)
                ? booking.seats.join("、")
                : "舊訂單未記錄";

            const statusText = {
                pending: "待付款",
                paid: "已付款",
                cancelled: "已取消"
            };

            const status = statusText[booking.status]
                || booking.status
                || "未知";

            bookingsHTML += `
                <div class="booking-card">

                    <div class="booking-card-header">

                        <h3>
                            ${booking.movieName || "未提供電影名稱"}
                        </h3>

                        <span class="booking-card-status">
                            ${status}
                        </span>

                    </div>

                    <div class="booking-card-meta">

                        <p>訂單編號：${doc.id}</p>

                        <p>會員 UID：${booking.userId || "舊訂單未記錄"}</p>

                    </div>

                    <div class="booking-card-grid">

                        <div class="booking-card-item">
                            <span>放映日期</span>
                            <strong>${booking.date || "未提供"}</strong>
                        </div>

                        <div class="booking-card-item">
                            <span>放映時間</span>
                            <strong>${booking.startTime || "未提供"}</strong>
                        </div>

                        <div class="booking-card-item">
                            <span>影廳</span>
                            <strong>${booking.hall || "未提供"}</strong>
                        </div>

                        <div class="booking-card-item">
                            <span>座位</span>
                            <strong>${seats}</strong>
                        </div>

                        <div class="booking-card-item">
                            <span>購買張數</span>
                            <strong>${booking.quantity ?? 0} 張</strong>
                        </div>

                        <div class="booking-card-item">
                            <span>單張票價</span>
                            <strong>NT$${booking.price ?? 0}</strong>
                        </div>

                    </div>

                    <div class="booking-card-total">

                        <span>訂單總金額</span>

                        <strong>
                            NT$${booking.totalPrice ?? "未記錄"}
                        </strong>

                        <div class="booking-card-actions">

                            <button
                                class="delete-booking-btn"
                                data-booking-id="${doc.id}"
                                type="button"
                            >
                                清除電影票訂單
                            </button>

                        </div>

                    </div>

                </div>
            `;

        });

        bookingManagement.innerHTML = bookingsHTML;

        // ======================================
// 管理員清除電影票訂單
// ======================================

bookingManagement.querySelectorAll(".delete-booking-btn")
    .forEach(button => {

        button.addEventListener("click", async function() {

            const bookingId = this.dataset.bookingId;
            const currentUser = auth.currentUser;

            // 確認管理員身分
            if (!currentUser || !adminUIDs.includes(currentUser.uid)) {
                alert("只有管理員可以清除訂單！");
                return;
            }

            // 二次確認
            const confirmDelete = confirm(
                "確定要清除這筆電影票訂單及其座位紀錄嗎？此操作無法復原！"
            );

            if (!confirmDelete) {
                return;
            }

            this.disabled = true;

            try {

                const bookingRef = db
                    .collection("Bookings")
                    .doc(bookingId);

                const bookingDoc = await bookingRef.get();

                if (!bookingDoc.exists) {
                    alert("訂單不存在或已被清除。");
                    await loadBookings();
                    return;
                }

                const booking = bookingDoc.data();

                // 建立批次刪除
                const batch = db.batch();

                // 刪除該訂單對應的座位
                if (
                    booking.showtimeId &&
                    Array.isArray(booking.seats)
                ) {

                    booking.seats.forEach(seatNumber => {

                        const seatRef = db
                            .collection("Showtimes")
                            .doc(booking.showtimeId)
                            .collection("Seats")
                            .doc(seatNumber);

                        batch.delete(seatRef);

                    });

                }

                // 刪除電影票訂單
                batch.delete(bookingRef);

                // 執行刪除
                await batch.commit();

                alert("電影票訂單及座位紀錄已清除！");

                // 重新載入訂單
                await loadBookings();

            } catch (error) {

                console.error("清除電影票訂單失敗：", error);

                alert("清除失敗：" + error.message);

            } finally {

                this.disabled = false;

            }

        });

    });

        console.log("成功讀取訂單數量：", snapshot.size);

    } catch (error) {

        console.error("載入訂單失敗：", error);

        bookingManagement.innerHTML =
            "<p>訂單資料載入失敗，請稍後再試。</p>";

    }

}

// ======================================
// 管理員餐飲訂單管理
// ======================================

async function loadFoodOrders() {

    if (!foodOrderManagement) {
        return;
    }

    foodOrderManagement.innerHTML =
        "<p>正在載入餐飲訂單資料...</p>";

    try {

        const snapshot = await db
            .collection("FoodOrders")
            .orderBy("createdAt", "desc")
            .get();

        if (snapshot.empty) {

            foodOrderManagement.innerHTML =
                "<p>目前沒有餐飲訂單。</p>";

            return;
        }

        let foodOrdersHTML = "";

        snapshot.forEach(doc => {

            const order = doc.data();

            const products = Array.isArray(order.products)
                ? order.products.map(item =>
                    `${item.name || "未命名商品"} × ${item.quantity || 0}`
                ).join("、")
                : "沒有商品資料";

            const statusText = {
                pending: "待付款",
                paid: "已付款",
                completed: "已完成",
                cancelled: "已取消"
            };

            const status = statusText[order.status]
                || order.status
                || "未知";

            foodOrdersHTML += `
                <div class="booking-card">

                    <div class="booking-card-header">

                        <h3>餐飲訂單</h3>

                        <span class="booking-card-status">
                            ${status}
                        </span>

                    </div>

                    <div class="booking-card-meta">

                        <p>餐飲訂單編號：${doc.id}</p>

                        <p>會員 UID：${order.userId || "未提供"}</p>

                        <p>電影票訂單編號：${order.bookingId || "未提供"}</p>

                    </div>

                    <div class="booking-card-grid">

                        <div class="booking-card-item">
                            <span>購買商品</span>
                            <strong>${products}</strong>
                        </div>

                        <div class="booking-card-item">
                            <span>商品總金額</span>
                            <strong>NT$${order.totalPrice ?? "未記錄"}</strong>
                        </div>

                    </div>

                    <div class="booking-card-actions">

                        <button
                            class="delete-food-order-btn"
                            data-food-order-id="${doc.id}"
                            type="button"
                        >
                            清除餐飲訂單
                        </button>

                    </div>

                </div>
            `;

        });

        foodOrderManagement.innerHTML = foodOrdersHTML;

        // ======================================
// 管理員清除餐飲訂單
// ======================================

foodOrderManagement
    .querySelectorAll(".delete-food-order-btn")
    .forEach(button => {

        button.addEventListener("click", async function() {

            const foodOrderId = this.dataset.foodOrderId;
            const currentUser = auth.currentUser;

            // 確認管理員身分
            if (!currentUser || !adminUIDs.includes(currentUser.uid)) {
                alert("只有管理員可以清除餐飲訂單！");
                return;
            }

            // 二次確認
            const confirmDelete = confirm(
                "確定要永久清除這筆餐飲訂單嗎？此操作無法復原！"
            );

            if (!confirmDelete) {
                return;
            }

            this.disabled = true;

            try {

                // 刪除餐飲訂單
                await db
                    .collection("FoodOrders")
                    .doc(foodOrderId)
                    .delete();

                alert("餐飲訂單已清除！");

                // 重新載入餐飲訂單
                await loadFoodOrders();

            } catch (error) {

                console.error("清除餐飲訂單失敗：", error);

                alert("清除失敗：" + error.message);

            } finally {

                this.disabled = false;

            }

        });

    });

        console.log(
            "成功讀取餐飲訂單數量：",
            snapshot.size
        );

    } catch (error) {

        console.error("載入餐飲訂單失敗：", error);

        foodOrderManagement.innerHTML =
            "<p>餐飲訂單載入失敗，請稍後再試。</p>";

    }

}
