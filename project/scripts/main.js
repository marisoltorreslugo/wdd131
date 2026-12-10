const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-navigation");
const menuIcon = document.querySelector(".menu-icon");

function toggleMenu() {
	const isOpen = navigation.classList.toggle("open");

	menuToggle.setAttribute("aria-expanded", String(isOpen));
	menuToggle.setAttribute(
		"aria-label",
		isOpen ? "Close navigation menu" : "Open navigation menu",
	);

	menuIcon.src = isOpen ? "images/icons/xmark.svg" : "images/icons/bars.svg";
}

if (menuToggle && navigation && menuIcon) {
	menuToggle.addEventListener("click", toggleMenu);
}

function clearCountrySelection() {
	localStorage.removeItem("selectedContinent");
	localStorage.removeItem("selectedCountry");
}

const allCountriesLinks = document.querySelectorAll(".all-countries-link");

allCountriesLinks.forEach((link) => {
	link.addEventListener("click", clearCountrySelection);
});
