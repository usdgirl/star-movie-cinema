
// ======================================
// 星影電影院｜模擬付款系統
// ======================================

// 取得 HTML 元素
const paymentBookingId =
    document.getElementById("payment-booking-id");

const ticketTotal =
    document.getElementById("ticket-total");

const foodTotal =
    document.getElementById("food-total");

const grandTotal =
    document.getElementById("grand-total");

const successPaymentButton =
    document.getElementById("success-payment-btn");

const failedPaymentButton =
    document.getElementById("failed-payment-btn");

const paymentMessage =
    document.getElementById("payment-message");

// 取得電影票訂單編號
const bookingId = sessionStorage.getItem("foodBookingId");

// 儲存訂單資料
let currentBooking = null;
let foodOrderDocs = [];

// 儲存金額
let ticketAmount = 0;
let foodAmount = 0;
let totalAmount = 0;


// ======================================
// 載入付款資料
// ======================================

async function loadPaymentData() {

    // 檢查訂單編號
    if (!bookingId) {
        alert("找不到電影票訂單編號！");
        window.location.replace("電影.html");
        return;
    }

    paymentBookingId.textContent = bookingId;

    // 檢查會員登入狀態
    const currentUser = auth.currentUser;

    if (!currentUser) {
        alert("請先登入會員！");
        window.location.replace("login.html");
        return;
    }

    try {

        // 讀取電影票訂單
        const bookingRef =
            db.collection("Bookings").doc(bookingId);

        const bookingDoc = await bookingRef.get();

        if (!bookingDoc.exists) {
            throw new Error("找不到電影票訂單！");
        }

        currentBooking = bookingDoc.data();

        // 確認訂單是否屬於目前會員
        if (currentBooking.userId !== currentUser.uid) {
            throw new Error("你沒有權限查看這筆訂單！");
        }

        // 計算電影票金額
        ticketAmount = Number(currentBooking.totalPrice);

        // 相容舊訂單
        if (!Number.isFinite(ticketAmount) || ticketAmount <= 0) {
            ticketAmount =
                Number(currentBooking.price || 0) *
                Number(currentBooking.quantity || 0);
        }

        // 查詢餐飲訂單
        const foodSnapshot = await db
            .collection("FoodOrders")
            .where("bookingId", "==", bookingId)
            .where("userId", "==", currentUser.uid)
            .get();

        foodOrderDocs = foodSnapshot.docs;

        // 計算餐飲總金額
        foodAmount = foodOrderDocs.reduce((sum, doc) => {
            return sum + Number(doc.data().totalPrice || 0);
        }, 0);

        // 計算應付總金額
        totalAmount = ticketAmount + foodAmount;

        // 顯示金額
        ticketTotal.textContent =
            "NT$" + ticketAmount.toLocaleString("zh-TW");

        foodTotal.textContent =
            "NT$" + foodAmount.toLocaleString("zh-TW");

        grandTotal.textContent =
            "NT$" + totalAmount.toLocaleString("zh-TW");

        // 顯示載入完成訊息
        paymentMessage.textContent = "訂單資料載入完成。";

    } catch (error) {

        console.error("載入付款資料失敗：", error);

        paymentMessage.textContent =
            error.message || "載入付款資料失敗。";

        successPaymentButton.disabled = true;
        failedPaymentButton.disabled = true;
    }
}


// ======================================
// 模擬付款成功
// ======================================

if (successPaymentButton) {

    successPaymentButton.addEventListener("click", async function() {

        // 防止重複點擊
        successPaymentButton.disabled = true;
        failedPaymentButton.disabled = true;

        try {

            // 確認訂單資料是否存在
            if (!currentBooking) {
                throw new Error("找不到電影票訂單資料！");
            }

            // 確認訂單是否仍為待付款
            if (currentBooking.status !== "pending") {
                throw new Error("此訂單不是待付款狀態，無法再次付款！");
            }

            // 建立批次更新
            const batch = db.batch();

            // 更新電影票訂單
            batch.update(
                db.collection("Bookings").doc(bookingId),
                {
                    status: "paid"
                }
            );

            // 更新所有餐飲訂單
            foodOrderDocs.forEach(function(doc) {

                if (doc.data().status !== "pending") {
                    throw new Error("餐飲訂單狀態異常，無法付款！");
                }

                batch.update(doc.ref, {
                    status: "paid"
                });

            });

            // 一次提交所有更新
            await batch.commit();

            // 顯示成功訊息
            paymentMessage.textContent =
                "模擬付款成功！所有訂單已更新為已付款。";

            paymentMessage.style.color = "#52e0a0";

            alert("模擬付款成功！");

            // 前往會員訂單頁面
            window.location.href = "電影.html";

        } catch (error) {

            console.error("模擬付款失敗：", error);

            paymentMessage.textContent =
                error.message || "付款處理失敗，請稍後再試。";

            paymentMessage.style.color = "#ff7185";

            successPaymentButton.disabled = false;
            failedPaymentButton.disabled = false;

        }

    });

}


// ======================================
// 模擬付款失敗
// ======================================

if (failedPaymentButton) {

    failedPaymentButton.addEventListener("click", function() {

        paymentMessage.textContent =
            "模擬付款失敗，訂單尚未付款。";

        paymentMessage.style.color = "#ff7185";

    });

}


// ======================================
// 監聽會員登入狀態
// ======================================

auth.onAuthStateChanged(function(user) {

    if (!user) {
        alert("請先登入會員！");
        window.location.replace("login.html");
        return;
    }

    loadPaymentData();

});
