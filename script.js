// ========================================
// HTML ELEMENTS
// ========================================

const cityInput =
    document.getElementById("cityInput");

const searchBtn =
    document.getElementById("searchBtn");

const loading =
    document.getElementById("loading");

const errorMessage =
    document.getElementById("errorMessage");

const weatherSection =
    document.getElementById("weatherSection");

const cityName =
    document.getElementById("cityName");

const temperature =
    document.getElementById("temperature");

const humidity =
    document.getElementById("humidity");

const windSpeed =
    document.getElementById("windSpeed");

const weatherDescription =
    document.getElementById(
        "weatherDescription"
    );


// ========================================
// API URLS
// ========================================

const geocodingAPI =
    "https://geocoding-api.open-meteo.com/v1/search";

const weatherAPI =
    "https://api.open-meteo.com/v1/forecast";


// ========================================
// WEATHER CODE DESCRIPTION
// ========================================

function getWeatherDescription(code) {

    const weatherCodes = {

        0: "Clear Sky",

        1: "Mainly Clear",

        2: "Partly Cloudy",

        3: "Overcast",

        45: "Fog",

        48: "Rime Fog",

        51: "Light Drizzle",

        53: "Moderate Drizzle",

        55: "Dense Drizzle",

        61: "Light Rain",

        63: "Moderate Rain",

        65: "Heavy Rain",

        71: "Light Snow",

        73: "Moderate Snow",

        75: "Heavy Snow",

        80: "Rain Showers",

        81: "Moderate Rain Showers",

        82: "Heavy Rain Showers",

        95: "Thunderstorm",

        96: "Thunderstorm with Hail",

        99: "Heavy Thunderstorm with Hail"
    };


    return weatherCodes[code]
        || "Unknown Weather";
}


// ========================================
// SHOW LOADING
// ========================================

function showLoading() {

    loading.style.display = "block";

    errorMessage.style.display = "none";

    weatherSection.style.display = "none";
}


// ========================================
// HIDE LOADING
// ========================================

function hideLoading() {

    loading.style.display = "none";
}


// ========================================
// SHOW ERROR
// ========================================

function showError(message) {

    errorMessage.textContent = message;

    errorMessage.style.display = "block";

    weatherSection.style.display = "none";
}


// ========================================
// FIND CITY
// ========================================

async function getCityCoordinates(city) {

    const url =
        `${geocodingAPI}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;


    const response =
        await fetch(url);


    // Network/API error

    if (!response.ok) {

        throw new Error(
            "Unable to connect to the location service."
        );
    }


    const data =
        await response.json();


    // No city found

    if (
        !data.results ||
        data.results.length === 0
    ) {

        throw new Error(
            "City not found. Please check the city name."
        );
    }


    return data.results[0];
}


// ========================================
// GET WEATHER
// ========================================

async function getWeather(
    latitude,
    longitude
) {

    const url =
        `${weatherAPI}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;


    const response =
        await fetch(url);


    if (!response.ok) {

        throw new Error(
            "Unable to retrieve weather data."
        );
    }


    const data =
        await response.json();


    return data;
}


// ========================================
// DISPLAY WEATHER
// ========================================

function displayWeather(
    location,
    data
) {

    const current =
        data.current;


    // City name

    cityName.textContent =
        `${location.name}, ${location.country}`;


    // Temperature

    temperature.textContent =
        `${current.temperature_2m} °C`;


    // Humidity

    humidity.textContent =
        `${current.relative_humidity_2m}%`;


    // Wind speed

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;


    // Weather description

    weatherDescription.textContent =
        getWeatherDescription(
            current.weather_code
        );


    // Show dashboard

    weatherSection.style.display =
        "block";
}


// ========================================
// SEARCH WEATHER
// ========================================

async function searchWeather() {

    const city =
        cityInput.value.trim();


    // Validate input

    if (city === "") {

        showError(
            "Please enter a city name."
        );

        cityInput.focus();

        return;
    }


    showLoading();


    try {

        // Get city coordinates

        const location =
            await getCityCoordinates(city);


        // Get weather using coordinates

        const weather =
            await getWeather(
                location.latitude,
                location.longitude
            );


        // Display weather

        displayWeather(
            location,
            weather
        );


    } catch (error) {

        console.error(
            "Weather Error:",
            error
        );


        showError(
            error.message ||
            "Something went wrong. Please try again."
        );


    } finally {

        hideLoading();
    }
}


// ========================================
// SEARCH BUTTON
// ========================================

searchBtn.addEventListener(
    "click",
    searchWeather
);


// ========================================
// ENTER KEY
// ========================================

cityInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            searchWeather();
        }
    }
);