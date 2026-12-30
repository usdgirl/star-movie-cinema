
 // ======================================
 // 星影電影院｜選座位系統
 // ======================================

// ======================================
// 取得 HTML 元素
// ======================================

const seatMovieName =
    document.getElementById("seat-movie-name");

const seatShowtime =
    document.getElementById("seat-showtime");

const seatHall =
    document.getElementById("seat-hall");

const seatTicketCount =
    document.getElementById("seat-ticket-count");

const seatMap =
    document.getElementById("seat-map");

const selectedSeatCount =
    document.getElementById("selected-seat-count");

const selectedSeatList =
    document.getElementById("selected-seat-list");

const seatTotalPrice =
    document.getElementById("seat-total-price");

const confirmSeatButton =
    document.getElementById("confirm-seat-btn");

const backBookingButton =
    document.getElementById("back-booking-btn");


// ======================================
// 讀取暫存購票資料
// ======================================

let bookingDraft = null;

// 已選擇的座位
let selectedSeats = [];
// 已被購買的座位
let occupiedSeats = [];

// 目前影廳座位數
const ROWS = 10;
const COLUMNS = 12;


// ======================================
// 檢查購票資料
// ======================================

function loadBookingDraft() {

    const savedData =
        sessionStorage.getItem("bookingDraft");

    if (!savedData) {

        alert("找不到購票資料，請重新購票！");

        window.location.replace("電影.html");

        return false;

    }

    try {

        bookingDraft = JSON.parse(savedData);

        if (
            !bookingDraft.userId ||
            !bookingDraft.showtimeId ||
            !bookingDraft.hall ||
            !Number.isInteger(Number(bookingDraft.quantity)) ||
            Number(bookingDraft.quantity) < 1 ||
            Number(bookingDraft.quantity) > 5
        ) {

            throw new Error("購票資料不完整");

        }

        if (
            !["1廳", "2廳", "3廳"].includes(
                bookingDraft.hall
            )
        ) {

            throw new Error("影廳資料錯誤");

        }

        return true;

    } catch (error) {

        console.error("讀取購票資料失敗：", error);

        alert("購票資料格式錯誤，請重新購票！");

        sessionStorage.removeItem("bookingDraft");

        window.location.replace("電影.html");

        return false;

    }

}


// ======================================
// 顯示電影資訊
// ======================================

function displayBookingInfo() {

    seatMovieName.textContent =
        bookingDraft.movieName;

    seatShowtime.textContent =
        "日期：" + bookingDraft.date +
        "　時間：" + bookingDraft.startTime;

    seatHall.textContent =
        "影廳：" + bookingDraft.hall;

    seatTicketCount.textContent =
        "購買票數：" + bookingDraft.quantity + " 張";

    seatTotalPrice.textContent =
        "總金額：NT$" + bookingDraft.totalPrice;

}


// ======================================
// 建立 120 個座位
// ======================================

// 建立 120 個座位
function createSeats() {

    seatMap.innerHTML = "";

    for (let row = 0; row < ROWS; row++) {

        const rowName = String.fromCharCode(65 + row);

        for (let column = 1; column <= COLUMNS; column++) {

            const seatNumber = rowName + column;

            const seatButton = document.createElement("button");

            seatButton.type = "button";
            seatButton.className = "seat available";
            seatButton.textContent = seatNumber;
            seatButton.dataset.seat = seatNumber;

            seatButton.addEventListener("click", function() {
                toggleSeat(seatNumber);
            });

            seatMap.appendChild(seatButton);
        }
    }

    console.log("120 個座位建立完成！");
}

// ======================================
// 讀取 Firestore 已售出的座位
// ======================================

async function loadOccupiedSeats() {

    try {

        const seatsSnapshot = await db
            .collection("Showtimes")
            .doc(bookingDraft.showtimeId)
            .collection("Seats")
            .get();

        occupiedSeats = [];

        seatsSnapshot.forEach(doc => {

            const seatData = doc.data();

            // 只讀取已購買的座位
            if (seatData.status === "occupied") {
                occupiedSeats.push(doc.id);
            }

        });

        console.log("已售出的座位：", occupiedSeats);

        updateSeatDisplay();

    } catch (error) {

        console.error("讀取座位失敗：", error);

        alert("讀取座位資料失敗，請稍後再試！");

        confirmSeatButton.disabled = true;

    }

}


// ======================================
// 選擇及取消座位
// ======================================

function toggleSeat(seatNumber) {

    const quantity =
        Number(bookingDraft.quantity);

    // 檢查是否已經選過
    if (selectedSeats.includes(seatNumber)) {

        selectedSeats =
            selectedSeats.filter(
                seat => seat !== seatNumber
            );

    } else {

        // 不可超過購票張數
        if (selectedSeats.length >= quantity) {

            alert(
                "你購買了 " + quantity +
                " 張票，最多只能選擇 " +
                quantity + " 個座位！"
            );

            return;

        }

        selectedSeats.push(seatNumber);

    }

    // 更新座位畫面
    updateSeatDisplay();

}


// ======================================
// 更新座位顯示
function updateSeatDisplay() {

    const quantity = Number(bookingDraft.quantity);

    const seats = seatMap.querySelectorAll(".seat");

    seats.forEach(seat => {

        const seatNumber = seat.dataset.seat;

        // 判斷座位是否已經售出
        if (occupiedSeats.includes(seatNumber)) {

            seat.className = "seat occupied";
            seat.disabled = true;

        } else if (selectedSeats.includes(seatNumber)) {

            seat.className = "seat selected";
            seat.disabled = false;

        } else {

            seat.className = "seat available";
            seat.disabled = false;

        }

    });

    // 更新已選座位數量
    selectedSeatCount.textContent =
        "已選擇：" + selectedSeats.length +
        " / " + quantity + " 個座位";

    // 更新已選座位清單
    if (selectedSeats.length === 0) {

        selectedSeatList.textContent = "尚未選擇座位";

    } else {

        selectedSeatList.textContent =
            "已選座位：" + selectedSeats.join("、");

    }

    // 選滿座位才能確認
    confirmSeatButton.disabled =
        selectedSeats.length !== quantity;

}

// ======================================

// ======================================
// 確認座位及建立訂單
// ======================================

async function confirmSeats() {

    const quantity = Number(bookingDraft.quantity);

    // 檢查座位數量
    if (selectedSeats.length !== quantity) {

        alert(
            "請選擇完整的 " +
            quantity + " 個座位！"
        );

        return;
    }

    // 確認使用者登入狀態
    const currentUser = auth.currentUser;

    if (!currentUser) {

        alert("登入狀態已失效，請重新登入！");
        return;

    }

    // 確認登入帳號與購票資料一致
    if (currentUser.uid !== bookingDraft.userId) {

        alert("使用者資料不一致，請重新購票！");
        return;

    }

    // 防止重複點擊
    confirmSeatButton.disabled = true;

    try {

        // ======================================
        // 建立訂單文件參考
        // ======================================

        const bookingRef = db
            .collection("Bookings")
            .doc();

        // ======================================
        // 建立座位文件參考
        // ======================================

        const seatRefs = selectedSeats.map(seatNumber => {

            return db
                .collection("Showtimes")
                .doc(bookingDraft.showtimeId)
                .collection("Seats")
                .doc(seatNumber);

        });

        // ======================================
        // 準備訂單資料
        // ======================================

        const bookingData = {

            userId: currentUser.uid,

            movieId: bookingDraft.movieId,

            movieName: bookingDraft.movieName,

            showtimeId: bookingDraft.showtimeId,

            date: bookingDraft.date,

            startTime: bookingDraft.startTime,

            hall: bookingDraft.hall,

            quantity: quantity,

            price: Number(bookingDraft.price),

            totalPrice: Number(bookingDraft.totalPrice),

            status: "pending",

            seats: [...selectedSeats],

            createdAt:
                firebase.firestore.FieldValue.serverTimestamp()

        };

        console.log("========== 訂單資料檢查 ==========");
        console.log("目前登入 UID：", currentUser.uid);
        console.log("實際訂單資料：", bookingData);
        console.log("是否有 userId：", "userId" in bookingData);
        console.log("是否有 totalPrice：", "totalPrice" in bookingData);
        console.log("==================================");

        // ======================================
        // Firestore Transaction
        // 同時建立訂單及座位
        // ======================================

        await db.runTransaction(async transaction => {

            // ==================================
            // 先讀取所有座位
            // ==================================

            const seatSnapshots = [];

            for (const seatRef of seatRefs) {

                const seatSnapshot =
                    await transaction.get(seatRef);

                seatSnapshots.push(seatSnapshot);

            }

            // ==================================
            // 檢查座位是否已被購買
            // ==================================

            for (let i = 0; i < seatSnapshots.length; i++) {

                if (seatSnapshots[i].exists) {

                    throw new Error(
                        "座位 " + selectedSeats[i] +
                        " 已經被其他人購買！"
                    );

                }

            }

            // ==================================
            // 建立訂單
            // ==================================

            transaction.set(
                bookingRef,
                bookingData
            );

            // ==================================
            // 建立座位資料
            // ==================================

            for (let i = 0; i < seatRefs.length; i++) {

                const seatData = {

                    seatNumber: selectedSeats[i],

                    userId: currentUser.uid,

                    bookingId: bookingRef.id,

                    showtimeId: bookingDraft.showtimeId,

                    status: "occupied",

                    createdAt:
                        firebase.firestore.FieldValue.serverTimestamp()

                };

                transaction.set(
                    seatRefs[i],
                    seatData
                );

            }

        });

        // ======================================
        // 交易成功
        // ======================================

        console.log("訂單建立成功！");
        console.log("訂單編號：", bookingRef.id);
        console.log("購買座位：", selectedSeats);

        // 更新目前頁面座位狀態
        occupiedSeats.push(...selectedSeats);

        selectedSeats = [];

        updateSeatDisplay();

        // ======================================
        // 保存餐飲加購所需資料
        // ======================================

        sessionStorage.setItem(
            "foodBookingId",
            bookingRef.id
        );

        // 清除購票暫存
        sessionStorage.removeItem("bookingDraft");

        sessionStorage.removeItem("seatDraft");

        // 顯示購票成功訊息
        alert(
            "電影票訂購成功！\n\n" +
            "接下來可以選購餐飲商品。"
        );

        // 前往餐飲加購頁面
        window.location.href = "food.html";

    } catch (error) {

        console.error("建立訂單失敗：", error);

        if (
            error.message &&
            error.message.includes("已經被其他人購買")
        ) {

            alert(error.message);

            // 重新讀取最新座位狀態
            selectedSeats = [];

            await loadOccupiedSeats();

        } else {

            alert(
                "購票失敗，請稍後再試！\n\n" +
                "錯誤訊息：" + error.message
            );

        }

    } finally {

        // 恢復按鈕狀態
        confirmSeatButton.disabled =
            selectedSeats.length !== quantity;

    }

}



// ======================================
// 返回購票頁面
// ======================================

function backToBooking() {

    window.location.href = "booking.html";

}


// ======================================
// 綁定按鈕
// ======================================

if (confirmSeatButton) {

    confirmSeatButton.addEventListener(
        "click",
        confirmSeats
    );

}

if (backBookingButton) {

    backBookingButton.addEventListener(
        "click",
        backToBooking
    );

}


// ======================================
// 初始化選座位頁面
// ======================================

if (loadBookingDraft()) {

    displayBookingInfo();

    // 建立 120 個座位
    createSeats();

    // 先更新座位畫面
    updateSeatDisplay();

    // 再讀取 Firestore 已售座位
    loadOccupiedSeats();

}
