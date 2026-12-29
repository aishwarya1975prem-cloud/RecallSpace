
/* ==========================================
   RECALLSPACE - INTERACTIVE MEMORY VAULT
========================================== */

// GET HTML ELEMENTS

const addMemoryBtn = document.getElementById("addMemoryBtn");
const memoryDialog = document.getElementById("memoryDialog");
const closeDialog = document.getElementById("closeDialog");
const memoryForm = document.getElementById("memoryForm");

const gallery = document.getElementById("memoryGallery");
const template = document.getElementById("memoryTemplate");

const count = document.getElementById("memoryCount");
const emptyMessage = document.getElementById("emptyMessage");

const searchInput = document.getElementById("searchMemory");
const filterInput = document.getElementById("filterMemory");

const imageInput = document.getElementById("memoryImage");
const moodInput = document.getElementById("memoryMood");

const titleInput = document.getElementById("memoryTitle");
const dateInput = document.getElementById("memoryDate");
const categoryInput = document.getElementById("memoryCategory");
const descriptionInput = document.getElementById("memoryDescription");


// LOAD SAVED MEMORIES

let memories = [];

try {
    const savedMemories = JSON.parse(
        localStorage.getItem("recallMemories")
    );

    memories = Array.isArray(savedMemories)
        ? savedMemories
        : [];

} catch (error) {
    memories = [];
}

let editingId = null;
let selectedImage = "";
let imageReadPromise = Promise.resolve();


// OPEN POPUP

addMemoryBtn.addEventListener("click", function () {

    editingId = null;
    selectedImage = "";
    imageReadPromise = Promise.resolve();

    memoryForm.reset();
    imageInput.value = "";

    document.getElementById("dialogTitle").textContent =
        "Create New Memory 💜";

    memoryDialog.showModal();

});


// CLOSE POPUP

closeDialog.addEventListener("click", function () {

    memoryDialog.close();

});


// UPLOAD IMAGE

imageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) {
        selectedImage = "";
        imageReadPromise = Promise.resolve();
        return;
    }

    if (!file.type.startsWith("image/")) {

        alert("Please select a valid image file.");

        this.value = "";
        selectedImage = "";
        imageReadPromise = Promise.resolve();

        return;
    }

    if (file.size > 1024 * 1024) {

        alert("Please select an image below 1 MB.");

        this.value = "";
        selectedImage = "";
        imageReadPromise = Promise.resolve();

        return;
    }

    imageReadPromise = new Promise(function (resolve) {

        const reader = new FileReader();

        reader.onload = function () {

            selectedImage = reader.result;
            resolve();

        };

        reader.onerror = function () {

            alert("Unable to read this image.");

            selectedImage = "";
            resolve();

        };

        reader.readAsDataURL(file);

    });

});


// SAVE MEMORY

memoryForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Wait for uploaded image to finish reading
    await imageReadPromise;

    const title = titleInput.value.trim();
    const date = dateInput.value;
    const category = categoryInput.value;
    const mood = moodInput.value;
    const description = descriptionInput.value.trim();

    if (!title || !date || !description) {
        alert("Please fill in all required fields.");
        return;
    }

    if (editingId !== null) {

        // UPDATE EXISTING MEMORY

        const memory = memories.find(
            item => item.id === editingId
        );

        if (memory) {

            memory.title = title;
            memory.date = date;
            memory.category = category;
            memory.mood = mood;
            memory.description = description;

            // Keep old image if no new image is selected
            if (selectedImage) {
                memory.image = selectedImage;
            }

        }

    } else {

        // CREATE NEW MEMORY

        const newMemory = {

            id: Date.now(),

            title: title,
            date: date,
            category: category,
            mood: mood,
            description: description,

            image: selectedImage,

            favourite: false

        };

        memories.push(newMemory);

    }

    const saved = saveMemories();

    if (saved) {

        memoryForm.reset();

        editingId = null;
        selectedImage = "";

        memoryDialog.close();

    }

});


// SAVE DATA TO LOCAL STORAGE

function saveMemories() {

    try {

        localStorage.setItem(
            "recallMemories",
            JSON.stringify(memories)
        );

        displayMemories();

        return true;

    } catch (error) {

        alert(
            "Browser storage is full. Try using smaller images."
        );

        return false;

    }

}


// DISPLAY MEMORY CARDS

function displayMemories() {

    gallery.innerHTML = "";

    const searchText =
        searchInput.value.toLowerCase().trim();

    const filter = filterInput.value;


    // SEARCH AND FILTER

    const filteredMemories = memories.filter(function (memory) {

        const title = (memory.title || "").toLowerCase();

        const description =
            (memory.description || "").toLowerCase();

        const category =
            (memory.category || "").toLowerCase();

        const mood =
            (memory.mood || "").toLowerCase();

        const matchesSearch =

            title.includes(searchText) ||
            description.includes(searchText) ||
            category.includes(searchText) ||
            mood.includes(searchText);

        const matchesFilter =

            filter === "all" ||
            memory.favourite === true;

        return matchesSearch && matchesFilter;

    });


    // CREATE MEMORY CARDS

    filteredMemories.forEach(function (memory) {

        const card = template.content.cloneNode(true);


        // DISPLAY IMAGE

        const photo = card.querySelector(".memory-photo");

        const imageUrl = memory.image ||

            "https://placehold.co/600x400/ece4ff/7655c9?text=My+Memory";

        photo.src = imageUrl;
        photo.alt = memory.title || "Memory photograph";


        // DISPLAY TITLE

        card.querySelector(".memory-caption").textContent =
            memory.title;

        card.querySelector(".card-title").textContent =
            memory.title;


        // DISPLAY DATE

        const dateElement = card.querySelector(".card-date");

        dateElement.textContent = memory.date;
        dateElement.dateTime = memory.date;


        // DISPLAY CATEGORY

        card.querySelector(".card-category").textContent =
            memory.category;


        // DISPLAY MOOD

        card.querySelector(".card-mood").textContent =
            memory.mood || "😊 Happy";


        // DISPLAY DESCRIPTION

        card.querySelector(".card-description").textContent =
            memory.description;


        // FAVOURITE BUTTON

        const favouriteBtn =
            card.querySelector(".favourite-btn");

        favouriteBtn.textContent = memory.favourite
            ? "♥ Favourited"
            : "♡ Favourite";

        favouriteBtn.addEventListener("click", function () {

            memory.favourite = !memory.favourite;

            saveMemories();

        });


        // EDIT BUTTON

        const editBtn = card.querySelector(".edit-btn");

        editBtn.addEventListener("click", function () {

            editingId = memory.id;

            selectedImage = "";
            imageReadPromise = Promise.resolve();

            memoryForm.reset();
            imageInput.value = "";

            document.getElementById("dialogTitle").textContent =
                "Edit Memory 💜";

            titleInput.value = memory.title;
            dateInput.value = memory.date;

            categoryInput.value = memory.category;

            moodInput.value =
                memory.mood || "😊 Happy";

            descriptionInput.value = memory.description;

            memoryDialog.showModal();

        });


        // DELETE BUTTON

        const deleteBtn = card.querySelector(".delete-btn");

        deleteBtn.addEventListener("click", function () {

            const confirmDelete = confirm(
                "Are you sure you want to delete this memory?"
            );

            if (confirmDelete) {

                memories = memories.filter(
                    item => item.id !== memory.id
                );

                saveMemories();

            }

        });


        // ADD CARD TO GALLERY

        gallery.appendChild(card);

    });


    // UPDATE TOTAL MEMORY COUNT

    count.textContent = memories.length;


    // EMPTY MESSAGE

    if (filteredMemories.length === 0) {

        emptyMessage.style.display = "block";

        if (memories.length === 0) {

            emptyMessage.textContent =
                "No memories yet. Create your first memory!";

        } else {

            emptyMessage.textContent =
                "No matching memories found. Try another search.";

        }

    } else {

        emptyMessage.style.display = "none";

    }

}


// SEARCH MEMORY

searchInput.addEventListener(
    "input",
    displayMemories
);


// FILTER FAVOURITES

filterInput.addEventListener(
    "change",
    displayMemories
);


// INITIAL DISPLAY

displayMemories();
