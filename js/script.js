"use strict";

cookieButtons();
getProducts();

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

async function getProducts() {
  try {
    const productsAPI = await fetch("https://dummyjson.com/products");
    if (!productsAPI.ok) {
      throw new Error("Ошибка HTTP: " + productsAPI.status);
    }
    const productsJSON = await productsAPI.json();
    addProducts(productsJSON.products);
  } catch (error) {
    const catalogError = document.querySelector(".catalog__error");
    catalogError.innerHTML = "Ошибка загрузки товаров: " + error;
    console.log("Ошибка загрузки товаров: " + error);
  } finally {
    const loading = document.querySelector(".catalog__loading");
    loading.classList.add("done");
  }
}

function addProducts(products) {
  const catalogItems = document.querySelector(".catalog__items");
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
      <img src="${product.thumbnail}" alt="">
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
