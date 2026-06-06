/**
 * Base Planner Custom JS Core
 * Neubrutalism Multi-Planner Starter Framework
 */

// Define a default/empty base data structure
const BASE_DEFAULT_DATA = {
    userProfile: {
        name: "User Name",
        email: "",
        bio: ""
    }
};

const STORAGE_KEY = "__MULTI_PLANNER_APP_DATA__";

class BasePlannerController {
    constructor() {
        this.data = this.loadData();
        this.initProfileUI();
    }

    // Load data from LocalStorage
    loadData() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                // Ensure profile exists
                if (!parsed.userProfile) parsed.userProfile = { ...BASE_DEFAULT_DATA.userProfile };
                return parsed;
            } catch (e) {
                console.error("Failed to parse stored planner data, falling back to default.", e);
            }
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(BASE_DEFAULT_DATA));
        return JSON.parse(JSON.stringify(BASE_DEFAULT_DATA));
    }

    // Save current state to LocalStorage
    saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        this.updateHeaderProfile();
    }

    // Initialize inputs and profile fields in the UI
    initProfileUI() {
        // Update header username display
        this.updateHeaderProfile();

        // Fill form fields if they exist on the page
        const nameInput = document.getElementById("profile-name-input");
        const emailInput = document.getElementById("profile-email-input");
        const bioInput = document.getElementById("profile-bio-input");

        if (nameInput) nameInput.value = this.data.userProfile.name || "";
        if (emailInput) emailInput.value = this.data.userProfile.email || "";
        if (bioInput) bioInput.value = this.data.userProfile.bio || "";
    }

    // Sync header username display
    updateHeaderProfile() {
        const headerName = document.getElementById("user-display-name");
        if (headerName) {
            headerName.innerText = this.data.userProfile.name || "User Name";
        }
    }

    // Update profile data from form submit
    updateUserProfile(name, email, bio) {
        this.data.userProfile = { name, email, bio };
        this.saveData();
    }

    // Clear all storage and reset data structure
    resetData() {
        this.data = JSON.parse(JSON.stringify(BASE_DEFAULT_DATA));
        this.saveData();
        this.initProfileUI();
        if (typeof renderAllViews === "function") {
            renderAllViews();
        }
    }

    // Dynamic hooks to be overridden in specific app sheets (e.g. travel-planner, wedding-planner)
    loadSampleData() {
        console.warn("loadSampleData should be implemented in your app-specific scripts.");
    }

    // Export current data as a JSON file download
    exportData() {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.data, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `Planner_Data_Backup.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    }

    // Import data from a JSON file string
    importData(jsonData) {
        try {
            const parsed = JSON.parse(jsonData);
            // Basic structural check
            if (parsed.userProfile) {
                this.data = parsed;
                this.saveData();
                this.initProfileUI();
                if (typeof renderAllViews === "function") {
                    renderAllViews();
                }
                return true;
            }
            return false;
        } catch (e) {
            console.error("Failed to parse JSON for import", e);
            return false;
        }
    }
}

// Instantiate the global planner controller (override or extend this instance in planner-specific pages)
window.plannerController = new BasePlannerController();

// Global handler wrappers for HTML click events
function saveProfileSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("profile-name-input").value;
    const email = document.getElementById("profile-email-input").value;
    const bio = document.getElementById("profile-bio-input").value;
    window.plannerController.updateUserProfile(name, email, bio);
    alert("Profile saved successfully!");
}

function loadSampleDataAction() {
    if (confirm("Are you sure you want to load sample/demo data? This will overwrite your current settings.")) {
        window.plannerController.loadSampleData();
        alert("Sample data loaded successfully!");
    }
}

function resetDataAction() {
    if (confirm("Are you sure you want to delete all data? This will reset all forms and clear profile details.")) {
        window.plannerController.resetData();
        alert("All data deleted. Workspace reset successfully.");
    }
}

function exportDataAction() {
    window.plannerController.exportData();
}

function importDataAction(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const success = window.plannerController.importData(e.target.result);
        if (success) {
            alert("Planner data successfully imported!");
        } else {
            alert("Failed to import. Invalid JSON structure.");
        }
    };
    reader.readAsText(file);
    event.target.value = "";
}
