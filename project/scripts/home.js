const continents = [
	{
		name: "North America",
		image: "images/continents/north-america.png",
	},
	{
		name: "South America",
		image: "images/continents/south-america.png",
	},
	{
		name: "Europe",
		image: "images/continents/europe.png",
	},
	{
		name: "Asia",
		image: "images/continents/asia.png",
	},
	{
		name: "Africa",
		image: "images/continents/africa.png",
	},
	{
		name: "Oceania",
		image: "images/continents/oceania.png",
	},
];

function createContinentCard(continent) {
	return `
  <a href="countries.html" class="continent-card" data-continent="${continent.name}">
    <img src="${continent.image}" alt="" width="85" height="85" loading="lazy">
    <span>${continent.name}</span>
  </a>
  `;
}

function saveSelectedContinent(event) {
	const continent = event.currentTarget.dataset.continent;

	localStorage.removeItem("selectedCountry");
	localStorage.setItem("selectedContinent", continent);
}

function displayContinents() {
	const continentsGrid = document.querySelector("#continents-grid");

	if (!continentsGrid) {
		return;
	}

	continentsGrid.innerHTML = continents.map(createContinentCard).join("");

	const continentCards = document.querySelectorAll(".continent-card");

	continentCards.forEach((card) => {
		card.addEventListener("click", saveSelectedContinent);
	});
}

displayContinents();

async function getCountries() {
	const response = await fetch("data/countries.json");

	if (!response.ok) {
		throw new Error("Unable to load countries.");
	}

	const countries = await response.json();

	return countries;
}

function createCountryCard(country) {
	return `
    <article class="country-card">
      <img
        src="${country.image}"
        alt="${country.imageAlt}"
        class="country-card-image"
        width="800"
        height="450"
        loading="lazy"
      >

      <div class="country-card-content">
        <h3 class="country-card-title">
          <span class="country-flag" aria-hidden="true">
            ${country.flag}
          </span>

          ${country.name}
        </h3>

        <p class="country-card-continent">
          ${country.continent}
        </p>

        <p class="country-card-capital">
          <strong>Capital:</strong> ${country.capital}
        </p>

        <a
          href="countries.html"
          class="action-link action-link-primary country-link"
          data-country="${country.id}"
          aria-label="Explore ${country.name}"
        >
          Explore
        </a>
      </div>
    </article>
  `;
}

function saveSelectedCountry(event) {
	const countryId = event.currentTarget.dataset.country;

	localStorage.removeItem("selectedContinent");
	localStorage.setItem("selectedCountry", countryId);
}

async function displayFeaturedCountries() {
	const featuredGrid = document.querySelector("#featured-grid");

	if (!featuredGrid) {
		return;
	}

	try {
		const countries = await getCountries();

		const featuredCountries = countries.filter((country) => country.featured);

		featuredGrid.innerHTML = featuredCountries.map(createCountryCard).join("");

		const countryLinks = featuredGrid.querySelectorAll(".country-link");

		countryLinks.forEach((link) => {
			link.addEventListener("click", saveSelectedCountry);
		});
	} catch (error) {
		console.error(error);

		featuredGrid.innerHTML = `
      <p role="alert">
        Unable to load featured countries.
        Please try again later.
      </p>
    `;
	}
}

displayFeaturedCountries();
