// DOM elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const recipesContainer = document.getElementById('recipes-container');
const loadingSpinner = document.getElementById('loading-spinner');
const noResults = document.getElementById('no-results');
const resultsHeader = document.getElementById('results-header');
const resultsTitle = document.getElementById('results-title');
const resultsCount = document.getElementById('results-count');
const filterBtns = document.querySelectorAll('.filter-btn');

// Search functionality
searchForm.addEventListener('submit', async function(e) {
  e.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;
  
  showLoading();
  await searchRecipes(query);
});

// Quick filter buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', async function() {
    const category = this.dataset.category;
    searchInput.value = category;
    showLoading();
    await searchRecipes(category);
  });
});

// Search recipes function
async function searchRecipes(query) {
  try {
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    const data = await response.json();
    
    hideLoading();
    
    if (!data.meals) {
      showNoResults();
      return;
    }
    
    displayResults(data.meals, query);
  } catch (error) {
    hideLoading();
    showError();
  }
}

// Display results
function displayResults(meals, query) {
  resultsHeader.style.display = 'flex';
  resultsTitle.textContent = `Results for "${query}"`;
  resultsCount.textContent = `${meals.length} recipes found`;
  
  const recipesHTML = meals.map(meal => {
    const ingredients = getIngredients(meal);
    return `
      <div class="recipe-card" onclick="openRecipe('${meal.strSource || meal.strYoutube}')">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" loading="lazy">
        <div class="recipe-info">
          <h2>${meal.strMeal}</h2>
          <ul>
            ${ingredients.map(ing => `<li>${ing}</li>`).join('')}
          </ul>
          <a href="${meal.strSource || meal.strYoutube}" target="_blank">
            <i class="fas fa-external-link-alt"></i>
            View Recipe
          </a>
        </div>
      </div>
    `;
  }).join('');
  
  recipesContainer.innerHTML = recipesHTML;
  noResults.style.display = 'none';
}

// Get ingredients from meal data
function getIngredients(meal) {
  const ingredients = [];
  for (let i = 1; i <= 5; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      ingredients.push(`${ingredient}${measure ? ' (' + measure.trim() + ')' : ''}`);
    }
  }
  return ingredients;
}

// Show loading state
function showLoading() {
  loadingSpinner.style.display = 'block';
  recipesContainer.innerHTML = '';
  resultsHeader.style.display = 'none';
  noResults.style.display = 'none';
}

// Hide loading state
function hideLoading() {
  loadingSpinner.style.display = 'none';
}

// Show no results
function showNoResults() {
  noResults.style.display = 'block';
  recipesContainer.innerHTML = '';
  resultsHeader.style.display = 'none';
}

// Show error
function showError() {
  recipesContainer.innerHTML = '<div class="no-results"><i class="fas fa-exclamation-triangle"></i><h3>Error</h3><p>Something went wrong. Please try again.</p></div>';
  resultsHeader.style.display = 'none';
}

// Open recipe in new tab
function openRecipe(url) {
  if (url) {
    window.open(url, '_blank');
  }
}

// Add smooth scroll to top when searching
searchForm.addEventListener('submit', () => {
  setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 100);
}); 