const countriesURL = "data/countries.json";
let countries = [];
const favoritesKey = "favoriteCountries";
let favoriteCountries = JSON.parse(localStorage.getItem(favoritesKey) || "[]");

const countrySearch = document.querySelector("#country-search");
const continentFilter = document.querySelector("#continent-filter");
const countriesGrid = document.querySelector("#countries-grid");
const countryDialog = document.querySelector("#country-dialog");
const countryDialogTitle = document.querySelector("#country-dialog-title");
const countryDialogContinent = document.querySelector(
	"#country-dialog-continent",
);
const countryDialogContent = document.querySelector("#country-dialog-content");
const closeCountryDialog = document.querySelector("#close-country-dialog");
const closeCountryDetails = document.querySelector("#close-country-details");
const favoritesFilter = document.querySelector("#favorites-filter");

function isFavorite(countryId) {
	return favoriteCountries.includes(countryId);
}

function saveFavorites() {
	localStorage.setItem(favoritesKey, JSON.stringify(favoriteCountries));
}

function toggleFavorite(countryId) {
	if (isFavorite(countryId)) {
		favoriteCountries = favoriteCountries.filter((id) => id !== countryId);
	} else {
		favoriteCountries.push(countryId);
	}
	saveFavorites();
}

function createCountryCard(country) {
	const favorite = isFavorite(country.id);

	return `
    <article class="country-card">
      <img src="${country.image}" alt="${country.imageAlt}" class="country-card-image" width="800" height="450" loading="lazy" >
      <div class="country-card-content">
        <div class="country-card-header">
          <h2 class="country-card-title">
            <span aria-hidden="true">${country.flag}</span>
            ${country.name}
          </h2>

          <button
            type="button"
            class="favorite-button"
            data-country="${country.id}" 
            aria-label="Favorite: ${country.name}"
            aria-pressed="${favorite}"
          >
            <img src="${favorite ? "images/icons/heart-filled.png" : "images/icons/heart.png"}" alt="" width="24" height="24">
          </button>
        </div>
        <p class="country-card-continent">${country.continent}</p>

        <div class="country-card-info">
          <p><strong>Capital:</strong> ${country.capital}</p>
          <p><strong>Languages:</strong> ${country.languages.join(", ")}</p>
          <p><strong>Currency:</strong> ${country.currency}</p>
        </div>

        <button
          type="button"
          class="action-link action-link-primary country-details-button"
          data-country="${country.id}"
        >
          View Details
        </button>

      </div>
    </article>
  `;
}

function createCountryDetails(country) {
	return `
    <img
      src="${country.image}"
      alt="${country.imageAlt}"
      class="dialog-country-image"
      width="800"
      height="450"
      loading="lazy"
    >
      <div class="dialog-body">
        <section class="dialog-section">
          <h3>About ${country.name}</h3>
          <p>${country.description}</p>
        </section>

        <section class="dialog-section">
          <h3>Quick Facts</h3>

          <div class="dialog-facts">
            <p><strong>Capital: </strong>${country.capital}</p>
            <p><strong>Languages: </strong>${country.languages.join(", ")}</p>
            <p><strong>Currency: </strong>${country.currency}</p>
          </div>          
        </section>

        <section class="dialog-section">
          <h3>Famous Landmarks</h3>
          <ul class="dialog-landmarks">
            ${country.landmarks
							.map((landmark) => `<li>${landmark}</li>`)
							.join("")}
          </ul>
        </section>

        <section class="dialog-fun-fact">
          <h3>Did you know?</h3>
          <p>${country.funFact}</p>
        </section>       
      </div>
  `;
}

function showCountryDetails(countryId) {
	const country = countries.find((country) => country.id === countryId);

	if (!country) {
		return;
	}

	countryDialogTitle.textContent = `${country.flag} ${country.name}`;
	countryDialogContinent.textContent = country.continent;
	countryDialogContent.innerHTML = createCountryDetails(country);
	countryDialog.showModal();
}

function handleCountryGridClick(event) {
	const favoriteButton = event.target.closest(".favorite-button");

	if (favoriteButton) {
		const countryId = favoriteButton.dataset.country;

		toggleFavorite(countryId);
		filterCountries();

		return;
	}

	const detailsButton = event.target.closest(".country-details-button");

	if (detailsButton) {
		const countryId = detailsButton.dataset.country;

		showCountryDetails(countryId);
	}
}

function hideCountryDetails() {
	countryDialog.close();
}

function displayCountries(countryList) {
	const countriesGrid = document.querySelector("#countries-grid");
	const countriesCount = document.querySelector("#countries-count");

	if (!countriesGrid || !countriesCount) {
		return;
	}

	countriesCount.textContent = `Showing ${countryList.length} ${countryList.length === 1 ? "country" : "countries"}`;
	const noFavorites = favoritesFilter.checked && favoriteCountries.length === 0;

	if (countryList.length === 0) {
		countriesGrid.innerHTML = `
      <div class="countries-empty">
        <img
        src="${noFavorites ? "images/icons/heart.png" : "images/icons/search.png"}"
        alt=""
        width="48"
        height="48"
        >

        <h2>${noFavorites ? "No favorite countries yet" : "No countries found"}</h2>
        <p>${noFavorites ? "Add countries to your favorites by clicking the heart icon." : "Try changing your search or filters."}</p>
      </div>
    `;
		return;
	}

	countriesGrid.innerHTML = countryList.map(createCountryCard).join("");

	// countriesCount.textContent = `Showing ${countryList.length} ${countryList.length == 1 ? "country" : "countries"}`;
}

function filterCountries() {
	const searchTerm = countrySearch.value.trim().toLowerCase();

	const selectedContinent = continentFilter.value;
	const onlyFavorites = favoritesFilter.checked;

	const filteredCountries = countries.filter((country) => {
		const matchesSearch = country.name.toLowerCase().includes(searchTerm);

		const matchesContinent =
			selectedContinent === "all" || country.continent === selectedContinent;

		const matchesFavorite = !onlyFavorites || isFavorite(country.id);

		return matchesSearch && matchesContinent && matchesFavorite;
	});

	displayCountries(filteredCountries);
}

function restoreSelectedContinent() {
	const savedContinent = localStorage.getItem("selectedContinent");

	if (savedContinent && continentFilter) {
		continentFilter.value = savedContinent;

		localStorage.removeItem("selectedContinent");
	}
}

function restoreSelectedCountry() {
	const savedCountryId = localStorage.getItem("selectedCountry");

	if (savedCountryId && countrySearch) {
		const selectedCountry = countries.find(
			(country) => country.id === savedCountryId,
		);

		if (selectedCountry) {
			countrySearch.value = selectedCountry.name;
			continentFilter.value = "all";
			favoritesFilter.checked = false;
		}
		localStorage.removeItem("selectedCountry");
	}
}

async function getCountries() {
	try {
		const response = await fetch(countriesURL);

		if (!response.ok) {
			throw new Error(`HTTP error: ${response.status}`);
		}

		countries = await response.json();

		restoreSelectedContinent();
		restoreSelectedCountry();
		filterCountries();

		console.log(countries);
	} catch (error) {
		console.error("Error loading countries:", error);
		const countriesGrid = document.querySelector("#countries-grid");

		if (countriesGrid) {
			countriesGrid.textContent =
				"Unable to load countries. Please try again later.";
		}
	}
}

if (countrySearch) {
	countrySearch.addEventListener("input", filterCountries);
}

if (continentFilter) {
	continentFilter.addEventListener("change", filterCountries);
}

if (countriesGrid) {
	countriesGrid.addEventListener("click", handleCountryGridClick);
}

if (closeCountryDialog) {
	closeCountryDialog.addEventListener("click", hideCountryDetails);
}

if (closeCountryDetails) {
	closeCountryDetails.addEventListener("click", hideCountryDetails);
}

if (favoritesFilter) {
	favoritesFilter.addEventListener("change", filterCountries);
}

getCountries();
