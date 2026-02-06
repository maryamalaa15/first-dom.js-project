/*
https://dummyjson.com/docs
https://www.themealdb.com/api.php
*/
// ============================================
// Simple Meal Recipe App
// ============================================

// API Configuration
const API_URL = "https://www.themealdb.com/api/json/v1/1";
// Global Variables
let allMeals = [];
const MEALS_PER_PAGE = 6;
let currentChunkIndex = 0;

// ============================================
// Function 1: Load All Meals on Page Load
// ============================================
/**
 * Load all meals when page loads
 * Uses Fetch API with Promises
 * Only loads meals starting with letter 'a'
 */
function loadAllMeals() {
  allMeals = [];
  currentChunkIndex = 0;
  fetch(`${API_URL}/search.php?f=a`)
    .then((response) => response.json())
    .then((data) => {
      const meals = data.meals || [];
      allMeals = meals;

      //   displayMeals(allMeals);
      displayMealsChunk();
      //   console.log("allMeals:", allMeals);
      document.getElementById("loaderScreen").classList.add("d-none");
    })
    .catch((error) => {
      console.error("Error loading meals:", error);
      alert("Failed to load meals. Please refresh the page.");
      document.getElementById("loaderScreen").classList.add("d-none");
    });
}

// ============================================
// Function 2: Display Meals
// ============================================
/**
 * Display meals in the container
 * DOM Manipulation
 * @param {Array} meals - Array of meal objects
 */

function displayMeals(meals, appendData = false) {
  const container = document.getElementById("mealsContainer");

  if (!appendData) {
    container.innerHTML = "";
  }

  if (meals.length === 0 && !appendData) {
    container.innerHTML =
      '<div class="col-12"><p class="text-center">No meals found.</p></div>';
    return;
  }

  meals.forEach((meal) => {
    const col = document.createElement("div");
    col.className = "col-md-4 col-sm-6 mb-4";

    col.innerHTML = `
        <div class="card h-100 shadow-sm">
            <img src="${meal.strMealThumb}"
                alt="${meal.strMeal}" class="card-img-top" style="height: 250px; object-fit: cover;">
            <div class="card-body">
                <h5 class="card-title">${meal.strMeal}</h5>
                <p class="card-text text-muted">${meal.strCategory || "N/A"}</p>
                <button class="btn btn-primary" onclick="showMealDetails('${meal.idMeal}')">
                    View Details
                </button>
            </div>
        </div>
    `;

    container.appendChild(col);
  });
}

// ============================================
// Function 3: Display Meals Chunk (6 meals)
// ============================================

/**
 * Display meals in chunks of 6
 * Simple function for beginners
 */
function displayMealsChunk() {
  const startIndex = currentChunkIndex * MEALS_PER_PAGE; // 0 * 6 => 0
  const endIndex = startIndex + MEALS_PER_PAGE; // 0 + 6 = 6

  const chunk = allMeals.slice(startIndex, endIndex); // 0,6

  if (chunk.length === 0) {
    document.getElementById("loadMoreBtn").classList.add("d-none");
    return;
  }

  displayMeals(chunk, currentChunkIndex > 0);

  if (endIndex >= allMeals.length) {
    document.getElementById("loadMoreBtn").classList.add("d-none");
  } else {
    document.getElementById("loadMoreBtn").classList.remove("d-none");
  }
}

// ============================================
// Function 4: Load More Meals
// ============================================

/**
 * Load more meals from array chunks (6 by 6)
 * Simple function for beginners
 */
function loadMoreMeals() {
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  loadMoreBtn.disabled = true;

  setTimeout(() => {
    currentChunkIndex++;
    displayMealsChunk();
    loadMoreBtn.disabled = false;
  }, 300);
}

// ============================================
// Function 5: Search Meals
// ============================================

/**
 * Search for meals by name
 * @param {string} searchTerm - The meal name to search for
 */

function searchMeals(searchTerm) {
  //    console.log("searchTerm",searchTerm)

  // sanitize data
  let cleanedSearchTerm = sanitizeData(searchTerm);
  // reset
  if (!cleanedSearchTerm) {
    currentChunkIndex = 0;
    displayMealsChunk();
    document.getElementById("loadMoreBtn").style.display = "block";
    return;
  }

  fetch(`${API_URL}/search.php?s=${encodeURIComponent(cleanedSearchTerm)}`)
    .then((response) => response.json())
    .then((data) => {
      const meals = data.meals || [];

      console.log("meals", meals);
      allMeals = meals;
      console.log("allMeals", allMeals);

      currentChunkIndex = 0;
      displayMealsChunk();
    })
    .catch((error) => {
      console.error("Error loading meals:", error);
      alert("Failed to search meals. Please try again");
    });
}

function sanitizeData(input) {
  return input.trim().replace(/[<>]/g, "");
}

// ===== Region Filter =====
const areaFilter = document.getElementById('areaFilter');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const mealsContainer = document.getElementById('mealsContainer');

areaFilter.addEventListener('change', function() {
    const selectedArea = this.value;

    if (selectedArea !== "") {
        loadMoreBtn.classList.add('d-none');
        
        filterMealsByArea(selectedArea);
    } else {
        loadMoreBtn.classList.remove('d-none');
        fetchRandomMeals(); 
    }
});

async function filterMealsByArea(area) {
    document.getElementById('loaderScreen').classList.remove('d-none');
    
    try {
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`);
        const data = await response.json();
        
        displayMeals(data.meals);
    } catch (error) {
        console.error("Error fetching filtered meals:", error);
    } finally {
        document.getElementById('loaderScreen').classList.add('d-none');
    }
}


// ============================================
// Function 6: Show Meal Details
// ============================================

document.addEventListener("DOMContentLoaded", function () {

    // ===============================
    // Get Meal Details By ID
    // ===============================
    window.getMealDetails = async function (idMeal) {
        console.log("meal id is:", idMeal);

        const response = await fetch(
            `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${idMeal}`
        );
        const data = await response.json();

        document.getElementById("mealsSection").classList.add("d-none");
        document.getElementById("mealDetailsPage").classList.remove("d-none");

        displayMealDetails(data.meals[0]);
    };

    // ===============================
    // Display Meal Details
    // ===============================
    function displayMealDetails(meal) {
        const detailsContainer = document.getElementById("mealDetailsContent");

        let ingredientsList = "";
        for (let i = 1; i <= 20; i++) {
            if (meal[`strIngredient${i}`] && meal[`strIngredient${i}`].trim() !== "") {
                ingredientsList += `
                    <li class="list-group-item">
                        ${meal[`strIngredient${i}`]} - ${meal[`strMeasure${i}`]}
                    </li>
                `;
            }
        }

        detailsContainer.innerHTML = `
            <div class="row g-4">
                <div class="col-md-4">
                    <img src="${meal.strMealThumb}"
                         class="img-fluid rounded shadow">
                </div>

                <div class="col-md-8">
                    <h2>${meal.strMeal}</h2>

                    <h4 class="mt-3">🍽 More Details</h4>
                    <p><strong>Category:</strong> ${meal.strCategory}</p>
                    <p><strong>Area:</strong> ${meal.strArea}</p>

                    <h4 class="mt-4">🥗 Ingredients</h4>
                    <ul class="list-group mb-4">
                        ${ingredientsList}
                    </ul>

                    <h4>📝 Instructions</h4>
                    <p>${meal.strInstructions}</p>

                    ${
                        meal.strYoutube
                            ? `<a href="${meal.strYoutube}" target="_blank"
                                 class="btn btn-danger mt-3">
                                 ▶ Watch on YouTube
                               </a>`
                            : ""
                    }
                </div>
            </div>
        `;
    }

    // ===============================
    // Back Button
    // ===============================
    document.getElementById("backButton").addEventListener("click", function () {
        document.getElementById("mealDetailsPage").classList.add("d-none");
        document.getElementById("mealsSection").classList.remove("d-none");
    });
   window.showMealDetails = window.getMealDetails; 
});


// ============================================
// Function 7: Toggle Dark Mode
// ============================================

/**
 * Toggle dark mode and save to localStorage
 * BOM - localStorage usage
 */
function toggleDarkMode() {
  const body = document.body;
  const isDark = body.classList.toggle("dark-mode");
  localStorage.setItem("darkMode", isDark);

  // Update icon
  const icon = document.getElementById("darkModeIcon");
  icon.className = isDark ? "fas fa-sun" : "fas fa-moon";
}
/**
 * Load dark mode preference from localStorage
 */
function loadDarkMode() {
  const savedMode = localStorage.getItem("darkMode");
  if (savedMode === "true") {
    document.body.classList.add("dark-mode");
    document.getElementById("darkModeIcon").classList = "fas fa-sun"
  }
}

window.addEventListener("DOMContentLoaded", function () {
  loadDarkMode();
  loadAllMeals();

  document
    .getElementById("searchForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const searchTerm = document.getElementById("searchInput").value;
      searchMeals(searchTerm);
    });

  document
    .getElementById("darkModeToggle")
    .addEventListener("click", toggleDarkMode);
});



// how to host site in git
// https://www.youtube.com/watch?si=g0LI2C798gyPMMXk&v=e5AwNU3Y2es&feature=youtu.be