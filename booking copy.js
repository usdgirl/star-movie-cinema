// ======================================
// 星影電影院｜管理員後台
// ======================================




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

            document.getElementById("movie-count").textContent =
                movieCount;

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
            document.getElementById("showtime-count").textContent =
                showtimeCount;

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
        console.error("找不到 booking-management 元素！");
        return;
    }

    bookingManagement.innerHTML =
        "<p>正在載入訂單資料...</p>";

    db.collection("Bookings")
        .get()
        .then(snapshot => {

            console.log("訂單查詢完成，筆數：", snapshot.size);

            const bookingCount =
                document.getElementById("booking-count");

            if (bookingCount) {
                bookingCount.textContent = snapshot.size;
            }

            bookingManagement.innerHTML = "";

            if (snapshot.empty) {
                bookingManagement.textContent = "目前沒有訂單資料。";
                return;
            }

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

            bookings.forEach(booking => {

                const card = document.createElement("div");
                card.className = "admin-movie-card";

                const fields = [
                    ["h3", booking.movieName || "未提供電影名稱"],
                    ["p", "訂單編號：" + booking.id],
                    ["p", "會員 UID：" + (booking.userId || "未提供")],
                    ["p", "日期：" + (booking.date || "未提供")],
                    ["p", "時間：" + (booking.startTime || "未提供")],
                    ["p", "放映廳：" + (booking.hall || "未提供")],
                    ["p", "購買張數：" + (booking.quantity ?? (booking.seat ? 1 : "未提供"))],
                    ["p", "單張票價：NT$" + (booking.price ?? "未提供")],
                    ["p", "總金額：NT$" + (booking.totalPrice ?? "未提供")],
                    ["p", "訂單狀態：" + (booking.status || "未提供")]
                ];

                fields.forEach(([tag, value]) => {
                    const element = document.createElement(tag);
                    element.textContent = value;
                    card.appendChild(element);
                });

                bookingManagement.appendChild(card);

            });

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
// ======================================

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

            // 更新 HTML 統計數字
            document.getElementById("total-user-count").textContent =
                totalUsers;

            document.getElementById("normal-user-count").textContent =
                normalCount;

            document.getElementById("admin-user-count").textContent =
                adminCount;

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

        movieForm.reset();

        document.getElementById("edit-movie-id").value = "";

        movieFormTitle.textContent = "新增電影";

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
        const movieSelect = document.getElementById("showtime-movie");

        const movieId = movieSelect.value;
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

        // 檢查時間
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

        // 取得編輯中的場次 ID
        const editId = document.getElementById("edit-showtime-id").value;

        let savePromise;

        if (editId) {

            // 更新場次
            savePromise = db.collection("Showtimes")
                .doc(editId)
                .update(showtimeData);

        } else {

            // 新增場次
            showtimeData.createdAt =
                firebase.firestore.FieldValue.serverTimestamp();

            savePromise = db.collection("Showtimes")
                .add(showtimeData);

        }

        // 執行儲存
        savePromise
            .then(() => {

                alert(editId ? "場次修改成功！" : "場次新增成功！");

                showtimeForm.reset();

                document.getElementById("edit-showtime-id").value = "";

                showtimeFormContainer.style.display = "none";

                showtimeFormTitle.textContent = "新增場次";

                loadShowtimes();
                loadShowtimeStats();

            })
            .catch(error => {

                console.error("儲存場次失敗：", error);

                alert("儲存場次失敗，請檢查資料庫權限。");

            });

    });

}

// ======================================
// 新增場次按鈕
// ======================================

if (addShowtimeButton) {

    addShowtimeButton.addEventListener("click", function() {

        showtimeForm.reset();

        document.getElementById("edit-showtime-id").value = "";

        showtimeFormTitle.textContent = "新增場次";

        showtimeFormContainer.style.display = "block";

    });

}

// ======================================
// 取消場次按鈕
// ======================================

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

