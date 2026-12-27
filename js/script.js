"use strict";

cookieButtons();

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
