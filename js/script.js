"use strict";

cookieButtons();

/*-------------------------------------------------------------------------------------------
--------------------------------------COOKIE---------------------------------------------
-------------------------------------------------------------------------------------------*/

function cookieButtons() {
  const cookieButtons = document.querySelectorAll(".cookie__button");
  const cookie = document.querySelector(".cookie");
  if (!cookie) return;
  cookieButtons.forEach((cookieButton) => {
    cookieButton.addEventListener("click", function (e) {
      cookie.classList.add("close");
    });
  });
}
