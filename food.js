
// ======================================
// 星影電影院｜餐飲加購系統
// ======================================

// ======================================
// 取得 HTML 元素
// ======================================

const foodBookingId =
    document.getElementById("food-booking-id");

const foodProductList =
    document.getElementById("food-product-list");

const foodCartList =
    document.getElementById("food-cart-list");

const foodTotalPrice =
    document.getElementById("food-total-price");

const confirmFoodButton =
    document.getElementById("confirm-food-btn");

const skipFoodButton =
    document.getElementById("skip-food-btn");

const categoryButtons =
    document.querySelectorAll(".category-button");


// ======================================
// 讀取電影票訂單編號
// ======================================

const foodBookingIdValue =
    sessionStorage.getItem("foodBookingId");

if (!foodBookingIdValue) {

    alert("找不到電影票訂單，請先完成購票！");

    window.location.replace("電影.html");

} else {

    foodBookingId.textContent = foodBookingIdValue;

}


// ======================================
// 餐飲商品資料
// ======================================

const foodProducts = [

    {
        id: "food001",
        name: "經典原味爆米花",
        category: "popcorn",
        price: 100,
        image: "img/popcorn.jpg"
    },

    {
        id: "food002",
        name: "焦糖爆米花",
        category: "popcorn",
        price: 120,
        image: "img/caramel-popcorn.jpg"
    },

    {
        id: "food003",
        name: "可樂",
        category: "drink",
        price: 60,
        image: "img/cola.jpg"
    },

    {
        id: "food004",
        name: "雪碧",
        category: "drink",
        price: 60,
        image: "img/sprite.jpg"
    },

    {
        id: "food005",
        name: "爆米花＋可樂",
        category: "combo",
        price: 150,
        image: "img/popcorn-combo.jpg"
    },

    {
        id: "food006",
        name: "雙人分享套餐",
        category: "combo",
        price: 250,
        image: "img/double-combo.jpg"
    }

];


// ======================================
// 購物車資料
// ======================================

let foodCart = [];


// ======================================
// 顯示商品
// ======================================

function displayFoodProducts(category = "all") {

    foodProductList.innerHTML = "";

    const filteredProducts =
        category === "all"
            ? foodProducts
            : foodProducts.filter(
                product => product.category === category
            );

    filteredProducts.forEach(product => {

        const productCard = document.createElement("div");

        productCard.className = "food-product-card";

        productCard.innerHTML = `
            <img
                src="${product.image}"
                class="food-product-image"
                alt="${product.name}"
                onerror="this.style.display='none'"
            >

            <h3>${product.name}</h3>

            <p>NT$${product.price}</p>

            <button type="button">
                加入購物車
            </button>
        `;

        productCard.querySelector("button")
            .addEventListener("click", function() {

                addFoodToCart(product.id);

            });

        foodProductList.appendChild(productCard);

    });

}


// ======================================
// 商品分類
// ======================================

categoryButtons.forEach(button => {

    button.addEventListener("click", function() {

        categoryButtons.forEach(item => {

            item.classList.remove("active");

        });

        button.classList.add("active");

        displayFoodProducts(
            button.dataset.category
        );

    });

});


// ======================================
// 加入購物車
// ======================================

function addFoodToCart(productId) {

    const product = foodProducts.find(
        item => item.id === productId
    );

    if (!product) return;

    const existingItem = foodCart.find(
        item => item.id === productId
    );

    if (existingItem) {

        existingItem.quantity++;

    } else {

        foodCart.push({

            id: product.id,

            name: product.name,

            price: product.price,

            quantity: 1

        });

    }

    updateFoodCart();

}


// ======================================
// 修改商品數量
// ======================================

function changeFoodQuantity(productId, change) {

    const item = foodCart.find(
        product => product.id === productId
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {

        foodCart = foodCart.filter(
            product => product.id !== productId
        );

    }

    updateFoodCart();

}


// ======================================
// 更新購物車
// ======================================

function updateFoodCart() {

    foodCartList.innerHTML = "";

    if (foodCart.length === 0) {

        foodCartList.innerHTML =
            "<p>尚未選購商品</p>";

        foodTotalPrice.textContent = "NT$0";

        return;

    }

    let total = 0;

    foodCart.forEach(item => {

        const subtotal =
            item.price * item.quantity;

        total += subtotal;

        const cartItem = document.createElement("div");

        cartItem.className = "food-cart-item";

        const info = document.createElement("div");

        const name = document.createElement("strong");

        name.textContent = item.name;

        const price = document.createElement("p");

        price.textContent =
            "NT$" + item.price +
            " × " + item.quantity +
            " = NT$" + subtotal;

        info.appendChild(name);
        info.appendChild(price);

        const controls = document.createElement("div");

        const minusButton = document.createElement("button");

        minusButton.type = "button";
        minusButton.textContent = "－";

        minusButton.addEventListener("click", function() {

            changeFoodQuantity(item.id, -1);

        });

        const plusButton = document.createElement("button");

        plusButton.type = "button";
        plusButton.textContent = "＋";

        plusButton.addEventListener("click", function() {

            changeFoodQuantity(item.id, 1);

        });

        controls.appendChild(minusButton);
        controls.appendChild(plusButton);

        cartItem.appendChild(info);
        cartItem.appendChild(controls);

        foodCartList.appendChild(cartItem);

    });

    foodTotalPrice.textContent = "NT$" + total;

}


// ======================================
// 確認餐飲加購
// ======================================


if (confirmFoodButton) {

    confirmFoodButton.addEventListener("click", async function() {
        console.log("已點擊確認餐飲加購按鈕");
        console.log("目前購物車：", foodCart);
        console.log("目前電影訂單編號：", foodBookingIdValue);
        console.log("目前登入會員：", auth.currentUser);

        if (foodCart.length === 0) {
            alert("請先選購餐飲商品！");
            return;
        }

        // 確認使用者是否登入
        const currentUser = auth.currentUser;

        if (!currentUser) {
            alert("請先登入會員帳號！");
            window.location.href = "login.html";
            return;
        }

        // 防止重複點擊
        confirmFoodButton.disabled = true;

        try {

            // 確認電影票訂單是否存在
            const bookingRef = db
                .collection("Bookings")
                .doc(foodBookingIdValue);

            const bookingDoc = await bookingRef.get();

            if (!bookingDoc.exists) {
                throw new Error("找不到對應的電影票訂單！");
            }

            // 確認電影票訂單是否屬於目前會員
            if (bookingDoc.data().userId !== currentUser.uid) {
                throw new Error("無權限替這筆訂單加購餐飲！");
            }

            // 計算餐飲總金額
            const total = foodCart.reduce(
                (sum, item) =>
                    sum + item.price * item.quantity,
                0
            );

            // 建立餐飲訂單資料
            const foodOrder = {

                bookingId: foodBookingIdValue,

                userId: currentUser.uid,

                products: foodCart.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                })),

                totalPrice: total,

                status: "pending",

                createdAt: firebase.firestore.FieldValue.serverTimestamp()

            };

            // 寫入 Firestore
            await db.collection("FoodOrders").add(foodOrder);

            alert(
                "餐飲加購完成！\n\n" +
                "餐飲總金額：NT$" + total
            );

            // 前往信用卡付款頁面
            window.location.href = "payment.html";

        } catch (error) {

            console.error("餐飲訂單建立失敗：", error);

            alert(
                "餐飲訂單建立失敗！\n\n" +
                error.message
            );

        } finally {

            confirmFoodButton.disabled = false;

        }

    });

}


// ======================================
// 略過餐飲加購
// ======================================

if (skipFoodButton) {

    skipFoodButton.addEventListener("click", function() {

        const confirmSkip = confirm(
            "確定不購買餐飲，直接完成購票嗎？"
        );

        if (!confirmSkip) return;

        window.location.href = "payment.html";

    });

}


// ======================================
// 初始化餐飲頁面
// ======================================

displayFoodProducts();

updateFoodCart();
