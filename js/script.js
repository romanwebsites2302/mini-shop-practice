"use strict";

const catalogItems = document.querySelector(".catalog__items");
let controller;

cookieButtons();
getProducts("https://dummyjson.com/products");
searchProducts();
getCategories();
addSort();
addReset();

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
    });
  });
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
