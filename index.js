const apiUrl = "https://api.dictionaryapi.dev/api/v2/entries/en/";
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

function displayError(message) {
  const errorDiv = document.getElementById("error-message");
  errorDiv.textContent = message;
  errorDiv.classList.remove("hidden");
  document.getElementById("results").innerHTML = "";
}

function clearError() {
  document.getElementById("error-message").classList.add("hidden");
}

function displayResults(data) {
  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "";
  const word = data[0];
  const isFavorite = favorites.includes(word.word);

  const wordHeader = document.createElement("h2");
  wordHeader.textContent = word.word;
  if (isFavorite) wordHeader.classList.add("favorite");
  resultsDiv.appendChild(wordHeader);

  if (word.phonetics && word.phonetics[0]) {
    const phonetic = document.createElement("p");
    phonetic.textContent = `Phonetic: ${word.phonetics[0].text || "N/A"}`;
    resultsDiv.appendChild(phonetic);
    if (word.phonetics[0].audio) {
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.src = word.phonetics[0].audio;
      resultsDiv.appendChild(audio);
    }
  }

  word.meanings.forEach(meaning => {
    const div = document.createElement("div");
    div.className = "definition";
    div.innerHTML = `<strong>${meaning.partOfSpeech}</strong>`;
    meaning.definitions.forEach(def => {
      const p = document.createElement("p");
      p.textContent = `Definition: ${def.definition}`;
      if (def.example) p.textContent += ` Example: ${def.example}`;
      div.appendChild(p);
    });
    if (meaning.synonyms && meaning.synonyms.length) {
      const synP = document.createElement("p");
      synP.textContent = `Synonyms: ${meaning.synonyms.join(", ")}`;
      div.appendChild(synP);
    }
    resultsDiv.appendChild(div);
  });

  const saveBtn = document.createElement("button");
  saveBtn.textContent = isFavorite ? "Remove from Favorites" : "Save to Favorites";
  saveBtn.addEventListener("click", () => toggleFavorite(word.word));
  resultsDiv.appendChild(saveBtn);
}

function toggleFavorite(word) {
  if (favorites.includes(word)) {
    favorites = favorites.filter(fav => fav !== word);
  } else {
    favorites.push(word);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayFavorites();
  // Re-render results to update highlight
  if (document.getElementById("results").innerHTML) {
    searchWord(word);
  }
}

function displayFavorites() {
  const list = document.getElementById("favorites-list");
  list.innerHTML = "";
  favorites.forEach(word => {
    const li = document.createElement("li");
    li.textContent = word;
    li.addEventListener("click", () => searchWord(word));
    list.appendChild(li);
  });
}

async function searchWord(word) {
  try {
    clearError();
    const response = await fetch(`${apiUrl}${word}`);
    if (!response.ok) throw new Error("Word not found or API error");
    const data = await response.json();
    displayResults(data);
  } catch (error) {
    displayError(error.message);
  }
}

document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const word = document.getElementById("word-input").value.trim();
  if (word) searchWord(word);
});

document.getElementById("theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  document.body.classList.toggle("dark-theme");
});

displayFavorites();