"use strict";

const catalogItems = document.querySelector(".catalog__items");
let controller;

cookieButtons();
getProducts("https://dummyjson.com/products");
searchProducts();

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
    if (controller) {
      controller.abort();
    }

    controller = new AbortController();

    if (!catalogItems) return;
    catalogItems.innerHTML = ``;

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
  const productCard = document.createElement("article");
  productCard.classList.add("catalog__item", "card");
  productCard.innerHTML = `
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
  return productCard;
}

/*-------------------------------------------------------------------------------------------
--------------------------------------SEARCH---------------------------------------------
-------------------------------------------------------------------------------------------*/

function searchProducts() {
  const search = document.querySelector(".filter__input input");
  if (!search) return;
  search.addEventListener("input", function (e) {
    const inputText = search.value.trim();
    if (inputText === "") {
      getProducts("https://dummyjson.com/products");
    } else {
      const query = encodeURIComponent(inputText);
      getProducts(`https://dummyjson.com/products/search?q=${query}`);
    }
  });
}
