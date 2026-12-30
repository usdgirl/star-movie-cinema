
// ======================================
// 星影電影院｜購票頁面
// ======================================

// 取得 HTML 元素
const bookingMovie = document.getElementById("booking-movie");
const bookingShowtime = document.getElementById("booking-showtime");
const bookingPrice = document.getElementById("booking-price");
const ticketQuantity = document.getElementById("ticket-quantity");
const bookingTotal = document.getElementById("booking-total");
const confirmBookingButton =
    document.getElementById("confirm-booking-btn");

// 目前選擇的場次
let selectedShowtime = null;

// ======================================
// 讀取選擇的場次資料
// ======================================

function loadBookingData() {

    const savedData = sessionStorage.getItem("selectedShowtime");

    if (!savedData) {
        alert("找不到選擇的電影場次，請重新選擇！");
        window.location.href = "電影.html";
        return;
    }

    try {

        selectedShowtime = JSON.parse(savedData);

        bookingMovie.textContent =
            selectedShowtime.movieName || "未提供電影名稱";

        bookingShowtime.textContent =
            "日期：" + selectedShowtime.date +
            "　時間：" + selectedShowtime.startTime +
            "－" + selectedShowtime.endTime;

        bookingPrice.textContent =
            "單張票價：NT$" + selectedShowtime.price;

    } catch (error) {

        console.error("讀取場次資料失敗：", error);

        alert("場次資料格式錯誤，請重新選擇！");
        window.location.href = "電影.html";

    }

}

// 執行場次資料讀取
loadBookingData();


// ======================================
// 購買張數與總金額計算
// ======================================

function updateBookingTotal() {

    if (!selectedShowtime) {
        return;
    }

    const quantity = Number(ticketQuantity.value);
    const price = Number(selectedShowtime.price);

    const total = quantity * price;

    bookingTotal.textContent = "總金額：NT$" + total;

}

// 監聽票數選單
if (ticketQuantity) {

    ticketQuantity.addEventListener("change", function() {

        updateBookingTotal();

    });

}

// 初次計算總金額
updateBookingTotal();


// ======================================
// Firebase 登入狀態確認
// ======================================

let currentUser = null;

const authReady = new Promise(resolve => {

    auth.onAuthStateChanged(user => {

        currentUser = user;

        if (user) {
            console.log("目前登入會員：", user.email);
        } else {
            console.log("目前尚未登入。");
        }

        resolve(user);

    });

});


// ======================================
// 查詢會員已購買的票數
// ======================================

async function getPurchasedTicketCount(movieId) {

    if (!currentUser) {
        return 0;
    }

    try {

        const snapshot = await db.collection("Bookings")
            .where("userId", "==", currentUser.uid)
            .where("movieId", "==", movieId)
            .get();

        let totalQuantity = 0;

        snapshot.forEach(doc => {

            const booking = doc.data();

            // 排除已取消的訂單
            if (booking.status !== "cancelled") {

                totalQuantity += Number(
                    booking.quantity || 0
                );

            }

        });

        return totalQuantity;

    } catch (error) {

        console.error("查詢已購買票數失敗：", error);

        throw error;

    }

}


// ======================================
// 確認購買電影票
// ======================================

async function confirmBooking() {

    // 等待 Firebase 確認登入狀態
    await authReady;

    // 檢查會員登入
    if (!currentUser) {
        alert("請先登入會員，再進行購票！");
        return;
    }

    // 檢查場次資料
    if (!selectedShowtime || !selectedShowtime.showtimeId) {
        alert("找不到電影場次資料，請重新選擇！");
        return;
    }

    // 取得購買張數
    const quantity = Number(ticketQuantity.value);

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) {
        alert("購買張數必須介於 1 至 5 張！");
        return;
    }

    try {

        // 從 Firestore 重新確認場次
        const showtimeDoc = await db.collection("Showtimes")
            .doc(selectedShowtime.showtimeId)
            .get();

        if (!showtimeDoc.exists) {
            alert("這個電影場次已不存在！");
            return;
        }

        const showtime = showtimeDoc.data();

        // 確認場次資料與選擇的資料一致
        if (
            showtime.movieId !== selectedShowtime.movieId ||
            showtime.movieName !== selectedShowtime.movieName ||
            showtime.date !== selectedShowtime.date ||
            showtime.startTime !== selectedShowtime.startTime ||
            showtime.hall !== selectedShowtime.hall ||
            Number(showtime.price) !== Number(selectedShowtime.price)
        ) {
            alert("場次資料已變更，請重新選擇！");
            return;
        }

        // 查詢同一部電影已購買的票數
        const purchasedCount = await getPurchasedTicketCount(
            selectedShowtime.movieId
        );

        if (purchasedCount + quantity > 5) {
            alert(
                "每位會員同一部電影最多購買 5 張！\n" +
                "目前已購買：" + purchasedCount + " 張"
            );
            return;
        }

        // 計算總金額
        const price = Number(showtime.price);
        const totalPrice = price * quantity;

        // 確認購買
        const confirmPurchase = confirm(
            "確定要購買電影票嗎？\n\n" +
            "電影：" + showtime.movieName + "\n" +
            "日期：" + showtime.date + "\n" +
            "時間：" + showtime.startTime + "\n" +
            "張數：" + quantity + " 張\n" +
            "總金額：NT$" + totalPrice
        );

        if (!confirmPurchase) {
            return;
        }

        
// ======================================
// 暫存購票資料，準備進入選座位頁面
// ======================================

const bookingDraft = {

    userId: currentUser.uid,

    movieId: showtime.movieId,

    movieName: showtime.movieName,

    showtimeId: selectedShowtime.showtimeId,

    date: showtime.date,

    startTime: showtime.startTime,

    hall: showtime.hall,

    quantity: quantity,

    price: price,

    totalPrice: totalPrice

};

// 暫存購票資料
sessionStorage.setItem(
    "bookingDraft",
    JSON.stringify(bookingDraft)
);

console.log("購票資料已暫存：", bookingDraft);

// 前往選擇座位頁面
window.location.href = "seat-selection.html";


    } catch (error) {

        console.error("購票失敗：", error);

        alert("購票失敗，請稍後再試。");

    }

}

// ======================================
// 綁定確認購買按鈕
// ======================================

if (confirmBookingButton) {

    confirmBookingButton.addEventListener("click", confirmBooking);

}

