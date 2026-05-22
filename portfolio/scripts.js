// Add project dynamically
function addProject() {
    const newProj = prompt("Enter new project name:");
    if (newProj) {
        const ul = document.querySelectorAll("#projects ul")[0];
        const li = document.createElement("li");
        li.textContent = newProj;
        ul.appendChild(li);
    }
}

// Add event dynamically
function addEvent() {
    const newEvent = prompt("Enter event name and prize (e.g., Event Name: Prize)");
    if (newEvent) {
        const ul = document.querySelectorAll("#events ul")[0];
        const li = document.createElement("li");
        li.textContent = newEvent;
        ul.appendChild(li);
    }
}