"use strict";

const catalogItems = document.querySelector(".catalog__items");
const cartItemsBody = document.querySelector(".cart__items");
let controller;

cookieButtons();
getProducts("https://dummyjson.com/products?limit=20");
searchProducts();
getCategories();
addSort();
addReset();
addThemeFunctional();
addShowFunctional();

document.addEventListener("DOMContentLoaded", function (e) {
  getCartFromLocalStorage();
  getTheme();
  checkCookiePermission();
});

/*-------------------------------------------------------------------------------------------
--------------------------------------COOKIE---------------------------------------------
-------------------------------------------------------------------------------------------*/

function cookieButtons() {
  const buttons = document.querySelectorAll(".cookie__button");
  const cookie = document.querySelector(".cookie");
  if (!cookie) return;
  buttons.forEach((cookieButton) => {
    cookieButton.addEventListener("click", function (e) {
      cookie.classList.add("close");
      if (e.target.closest(".cookie__button-reject")) {
        document.cookie = "permission=no";
      } else {
        document.cookie = "permission=yes";
      }
    });
  });
}

function checkCookiePermission() {
  if (getCookie("permission")) {
    document.querySelector(".cookie").classList.add("close");
  }
}

function getCookie(name) {
  for (const entryStr of document.cookie.split("; ")) {
    const [entryName, entryValue] = entryStr.split("=");
    if (decodeURIComponent(entryName) === name) {
      return entryValue;
    }
  }
}

/*-------------------------------------------------------------------------------------------
---------------------------------------API---------------------------------------------
-------------------------------------------------------------------------------------------*/

async function getProducts(http) {
  const loading = document.querySelector(".catalog__loading");
  const catalogError = document.querySelector(".catalog__error");

  try {
    if (!catalogItems) return;
    catalogItems.innerHTML = ``;
    if (controller) {
      controller.abort();
    }

    controller = new AbortController();

    if (loading) {
      loading.classList.remove("done");
    }
    if (catalogError) {
      catalogError.textContent = "";
    }
    const productsAPI = await fetch(http, { signal: controller.signal });
    if (!productsAPI.ok) {
      throw new Error("Ошибка HTTP: " + productsAPI.status);
    }
    const productsJSON = await productsAPI.json();
    addProducts(productsJSON.products);
    await addCartFunctional();

    const found = document.querySelector(".catalog__found");
    found.textContent = `Найдено: ${productsJSON.products.length} товаров`;
  } catch (error) {
    if (error.name === "AbortError") return;
    console.log("Ошибка загрузки товаров: " + error);
    if (catalogError) {
      catalogError.textContent = "Ошибка загрузки товаров";
    }
  } finally {
    if (loading) {
      loading.classList.add("done");
    }
  }
}

function addProducts(products) {
  if (!catalogItems) return;
  products.forEach((product) => {
    catalogItems.append(productToHTML(product));
  });
}

function productToHTML(product) {
  const categoryBody = document.createElement("article");
  categoryBody.classList.add("catalog__item", "card");
  categoryBody.innerHTML = `
    <div class="card__image">
      <img src="${product.thumbnail}" alt="${product.title}" loading="lazy">
    </div>
    <h3 class="card__title">${product.title}</h3>
    <div class="card__price">$${product.price}</div>
    <button class="card__button button">
      <i class="fa-solid fa-cart-shopping"></i>
      <p>В корзину</p>
    </button>
  `;
  return categoryBody;
}

/*-------------------------------------------------------------------------------------------
--------------------------------------SEARCH---------------------------------------------
-------------------------------------------------------------------------------------------*/

function searchProducts() {
  const search = document.querySelector(".filter__input input");
  if (!search) return;
  search.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      search.blur();
    }
  });
  search.addEventListener("input", function (e) {
    clearCategory();
    const inputText = search.value.trim();
    if (inputText === "") {
      getProducts("https://dummyjson.com/products");
    } else {
      const query = encodeURIComponent(inputText);
      getProducts(`https://dummyjson.com/products/search?q=${query}`);
    }
  });
}

/*-------------------------------------------------------------------------------------------
--------------------------------------CATEGORIES---------------------------------------------
-------------------------------------------------------------------------------------------*/

async function getCategories(params) {
  const categoriesBody = document.querySelector(".filter__categories");
  if (!categoriesBody) return;
  const remotedCategories = await fetch(
    "https://dummyjson.com/products/categories",
  );
  const categories = await remotedCategories.json();
  addCategory(categories);
  checkCategory();
}

function addCategory(categories) {
  const categoriesBody = document.querySelector(".filter__categories");
  if (!categoriesBody) return;
  categories.forEach((category) => {
    categoriesBody.append(categoryToHTML(category));
  });
}

function categoryToHTML(category) {
  const categoryBody = document.createElement("label");
  categoryBody.setAttribute("for", category.slug);
  categoryBody.classList.add("filter__category");
  categoryBody.innerHTML = `
    <input
      type="radio"
      name="filter-category"
      value="${category.slug}"
      id="${category.slug}"
    />
    ${category.name}
  `;
  return categoryBody;
}

function checkCategory() {
  const filterCategories = document.querySelectorAll(".filter__category input");

  filterCategories.forEach((category) => {
    category.addEventListener("change", function (e) {
      if (category.value === "filter-all") {
        getProducts("https://dummyjson.com/products");
      } else {
        getProducts(
          `https://dummyjson.com/products/category/${category.value}`,
        );
      }
    });
  });
}

/*-------------------------------------------------------------------------------------------
---------------------------------------CLEAR---------------------------------------------
-------------------------------------------------------------------------------------------*/

function clearCategory() {
  const categories = document.querySelectorAll(".filter__category input");
  categories.forEach((category) => {
    category.checked = false;
  });
  categories[0].checked = true;
}

function clearSort() {
  document.getElementById("filter-sort").value = "default";
}
/*-------------------------------------------------------------------------------------------
---------------------------------------SORT---------------------------------------------
-------------------------------------------------------------------------------------------*/

function addSort() {
  const sort = document.getElementById("filter-sort");
  sort.addEventListener("change", function (e) {
    clearCategory();
    if (sort.value === "default") {
      getProducts("https://dummyjson.com/products");
    } else if (sort.value === "cheap") {
      getProducts("https://dummyjson.com/products?sortBy=price&order=asc");
    } else if (sort.value === "expensive") {
      getProducts("https://dummyjson.com/products?sortBy=price&order=desc");
    }
  });
}

/*-------------------------------------------------------------------------------------------
--------------------------------------RESET---------------------------------------------
-------------------------------------------------------------------------------------------*/

function addReset() {
  const reset = document.querySelector(".filter__reset");
  reset.addEventListener("click", function (e) {
    console.log(1);

    e.preventDefault();
    clearCategory();
    clearSort();
    getProducts("https://dummyjson.com/products");
  });
}

/*-------------------------------------------------------------------------------------------
--------------------------------------CART---------------------------------------------
-------------------------------------------------------------------------------------------*/

function addCartFunctional() {
  const cartIcon = document.querySelector(".header__cart");
  const catalog = document.querySelector(".catalog");
  const cartTotal = document.querySelector(".cart__total-sum");

  catalog.addEventListener("click", function (e) {
    let total = 0;

    const target = e.target.closest(".card__button");
    if (target) {
      const card = target.parentElement;
      const cardImageSrc = card.querySelector("img").getAttribute("src");
      const cardTitle = card.querySelector(".card__title").textContent;
      const cardPrice = card.querySelector(".card__price").textContent;

      total += +cardPrice.slice(1);
      let hasCard = false;

      cartItemsBody.querySelectorAll(".cart__item").forEach((cartItem) => {
        total +=
          +cartItem.querySelector(".item-cart__price").textContent.slice(1) *
          +cartItem.querySelector("input").value;
        console.log(
          cartItem.querySelector(".item-cart__name").textContent,
          cardTitle,
        );

        if (
          cartItem.querySelector(".item-cart__name").textContent === cardTitle
        ) {
          cartItem.querySelector("input").value =
            +cartItem.querySelector("input").value + 1;
          hasCard = true;
          cartTotal.textContent = "$" + total.toFixed(2);
          return;
        }
      });
      if (hasCard) return;
      createNewCartItem(cardImageSrc, cardTitle, cardPrice);
      cartTotal.textContent = "$" + total.toFixed(2);
    }
    updateTotal();
  });

  cartItemsBody.addEventListener("click", function (e) {
    e.preventDefault();
    const minus = e.target.closest(".counter-cart__minus");
    const plus = e.target.closest(".counter-cart__plus");
    const trash = e.target.closest(".item-cart__delete");

    if (minus) {
      e.preventDefault();
      const counter = minus.parentElement.children[1];
      counter.value = +counter.value - 1;
      if (+counter.value === 0) {
        minus.closest(".item-cart").remove();
      }

      updateTotal();
    } else if (plus) {
      e.preventDefault();
      const counter = plus.parentElement.children[1];
      counter.value = +counter.value + 1;
      if (+counter.value === 100) {
        counter.value = 99;
      }
      updateTotal();
    } else if (trash) {
      trash.closest(".item-cart").remove();
      updateTotal();
    }
  });
}
function createNewCartItem(cardImageSrc, cardTitle, cardPrice, cardValue = 1) {
  const newCartItem = document.createElement("div");
  newCartItem.className = "cart__item item-cart";
  newCartItem.innerHTML = `
        <div class="item-cart__image">
          <img src=${cardImageSrc}>  
        </div>
        <div class="item-cart__body">
          <div class="item-cart__name">${cardTitle}</div>
          <div class="item-cart__price">${cardPrice}</div>
          <div class="item-cart__footer">
            <div class="item-cart__counter counter-cart">
              <button class="counter-cart__minus">-</button>
              <input name="counter-text" type="text" value="${cardValue}" class="counter-cart__count">
              <button class="counter-cart__plus">+</button>
            </div>
            <button class="item-cart__delete">
              <svg class="svg-inline--fa fa-trash-can" data-prefix="fas" data-icon="trash-can" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M136.7 5.9C141.1-7.2 153.3-16 167.1-16l113.9 0c13.8 0 26 8.8 30.4 21.9L320 32 416 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 8.7-26.1zM32 144l384 0 0 304c0 35.3-28.7 64-64 64L96 512c-35.3 0-64-28.7-64-64l0-304zm88 64c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24z"></path></svg><!-- <i class="fa-solid fa-trash-can"></i> Font Awesome fontawesome.com -->
            </button>
          </div>
        </div>
        
      `;
  cartItemsBody.append(newCartItem);

  const counter = newCartItem.querySelector("input");

  counter.addEventListener("input", function (e) {
    e.preventDefault();
    let total = 0;
    console.log(1);

    if (+counter.value <= 0) {
      counter.value = 1;
    } else if (+counter.value >= 100) {
      counter.value = 99;
    }
    updateTotal();
  });
}

function updateTotal() {
  const cartItemsBody = document.querySelector(".cart__items");
  const cartTotal = document.querySelector(".cart__total-sum");

  let total = 0;

  cartItemsBody.querySelectorAll(".cart__item").forEach((cartItem) => {
    total +=
      +cartItem.querySelector(".item-cart__price").textContent.slice(1) *
      +cartItem.querySelector("input").value;
  });
  cartTotal.textContent = "$" + total.toFixed(2);

  addCartToLocalStorage();
}

/*-------------------------------------------------------------------------------------------
---------------------------------------LOCAL STORAGE---------------------------------------------
-------------------------------------------------------------------------------------------*/

function addCartToLocalStorage() {
  const cartItems = document.querySelectorAll(".cart__item");
  document.querySelector(".cart__total-sum").textContent;
  let cartList = [];
  cartItems.forEach((cartItem) => {
    cartList.push({
      img: cartItem.querySelector("img").getAttribute("src"),
      name: cartItem.querySelector(".item-cart__name").textContent,
      price: cartItem.querySelector(".item-cart__price").textContent,
      quantity: cartItem.querySelector("input").value,
    });
  });
  console.log(cartList);

  localStorage.setItem("user", JSON.stringify(cartList));
}

function getCartFromLocalStorage() {
  const products = JSON.parse(localStorage.getItem("user")) || [];
  products.forEach((product) => {
    createNewCartItem(
      product.img,
      product.name,
      product.price,
      product.quantity,
    );
  });
  updateTotal();
}

/*-------------------------------------------------------------------------------------------
----------------------------------------THEME---------------------------------------------
-------------------------------------------------------------------------------------------*/

function addThemeFunctional() {
  const switchers = document.querySelectorAll(".switch-theme");
  switchers.forEach((switcher) => {
    switcher.addEventListener("click", function (e) {
      if (e.target.closest(".fa-sun")) {
        document.documentElement.classList.add("light-theme");
        localStorage.setItem("theme", "light");
      } else if (e.target.closest(".fa-moon")) {
        document.documentElement.classList.remove("light-theme");
        localStorage.setItem("theme", "dark");
      }
    });
  });
}

function getTheme() {
  const theme = localStorage.getItem("theme");
  if (theme === "light") {
    document.documentElement.classList.add("light-theme");
  } else {
    document.documentElement.classList.remove("light-theme");
  }
} /*-------------------------------------------------------------------------------------------
-------------------------------------SHOW---------------------------------------------
-------------------------------------------------------------------------------------------*/

function addShowFunctional() {
  const showSelects = document.querySelectorAll(".quantity-select select");
  console.log(showSelects);

  showSelects.forEach((select) => {
    select.addEventListener("change", function (e) {
      const value = select.value;
      console.log(value);
      showSelects.forEach((select) => {
        select.value = value;
      });
      getProducts(`https://dummyjson.com/products?limit=${value}`);
    });
  });
}

addShowFunctional();

/*-------------------------------------------------------------------------------------------
-----------------------------------------TOGGLE PANNELS---------------------------------------
-------------------------------------------------------------------------------------------*/

function addTogglePanelsFunctional() {
  const cart = document.querySelector(".cart");
  const headerCart = document.querySelector(".header__cart");
  cart.addEventListener("click", function (e) {
    if (e.target.closest(".cart__close")) {
      cart.classList.add("closed");
    }
  });
  headerCart.addEventListener("click", function (e) {
    cart.style.display = "block";
    requestAnimationFrame(() => {
      cart.classList.remove("closed");
    });
  });

  cart.addEventListener("transitionend", function (e) {
    console.log(1);

    if (cart.classList.contains("closed")) {
      cart.style.display = "none";
    }
  });
}

addTogglePanelsFunctional();
