"use strict";

const plannerRooms = new Map([
    ["living-room", {
        label: "Living room",
        idea: "Start with the seating area. Keep the main walkway clear and put a reading lamp within reach of your favorite seat.",
    }],
    ["bedroom", {
        label: "Bedroom",
        idea: "Build around the bed. Repeat one textile color in the drapes or pillows and add low, warm light on each side.",
    }],
    ["dining", {
        label: "Dining room",
        idea: "Position the table so chairs can pull out comfortably. Center a pendant above it and keep the centerpiece low enough for conversation.",
    }],
    ["office", {
        label: "Home office",
        idea: "Place the desk to use daylight without glare on your screen, then add a task lamp and nearby storage for what you reach for most often.",
    }],
]);

const plannerLooks = new Map([
    ["warm-minimal", {
        label: "Warm minimal",
        palette: "Try warm white, pale oak, and oatmeal linen. Keep the palette small and use texture to give it depth.",
        colors: [["Warm white", "#f1eadb"], ["Pale oak", "#c4a781"], ["Oatmeal", "#d3c5ae"]],
    }],
    ["modern-classic", {
        label: "Modern classic",
        palette: "Start with ivory and walnut. Add a little contrast with aged brass, a dark frame, or tailored upholstery.",
        colors: [["Ivory", "#f3e9d5"], ["Walnut", "#644638"], ["Aged brass", "#ac8a54"]],
    }],
    ["organic-modern", {
        label: "Organic modern",
        palette: "Pair muted olive or clay with natural wood, woven texture, and rounded shapes.",
        colors: [["Muted olive", "#828664"], ["Clay", "#bd856d"], ["Natural wood", "#b99870"]],
    }],
]);

const plannerBudgets = new Map([
    ["refresh", {
        label: "Under $500",
        idea: "Keep the big pieces you have. Focus on one visible change such as lighting, drapes, or a grouped set of textiles.",
    }],
    ["update", {
        label: "$500–$1,499",
        idea: "Set aside most of the budget for one piece you’ll use every day. Use what’s left for one accent and leave room for delivery and tax.",
    }],
    ["room", {
        label: "$1,500+",
        idea: "Choose your main piece and lighting first. Reserve part of the budget for delivery, tax, and finishing touches.",
    }],
]);

function getRoomPlan(selections) {
    const room = plannerRooms.get(selections.get("room"));
    const look = plannerLooks.get(selections.get("look"));
    const budget = plannerBudgets.get(selections.get("budget"));
    return room && look && budget ? { room, look, budget } : null;
}

const plannerForm = document.getElementById("planner-form");
if (plannerForm) {
    const result = document.getElementById("planner-result");
    const heading = document.getElementById("planner-result-title");

    plannerForm.addEventListener("change", () => { result.hidden = true; });
    plannerForm.addEventListener("submit", event => {
        event.preventDefault();
        const selections = new FormData(plannerForm);
        const plan = getRoomPlan(selections);
        if (!plan) return;
        const { room, look, budget } = plan;
        heading.textContent = `${look.label} · ${room.label}`;
        document.getElementById("planner-palette").textContent = look.palette;
        const swatches = look.colors.map(([label, hex]) => {
            const item = document.createElement("li");
            item.style.setProperty("--swatch-color", hex);
            item.textContent = label;
            return item;
        });
        document.getElementById("planner-swatches").replaceChildren(...swatches);
        document.getElementById("planner-room-idea").textContent = room.idea;
        document.getElementById("planner-budget-idea").textContent = budget.idea;
        const consultation = new URLSearchParams({
            interest: "interior-styling",
            room: selections.get("room"),
            look: selections.get("look"),
            budget: selections.get("budget"),
        });
        document.getElementById("planner-consultation").href = `contact.html?${consultation}#consultation`;
        document.getElementById("planner-gallery").href = `gallery.html?room=${encodeURIComponent(selections.get("room"))}#rooms`;
        result.hidden = false;
        heading.focus();
    });
}

const projectNotes = document.querySelector('[data-inquiry="consultation"] textarea[name="message"]');
if (projectNotes && !projectNotes.value) {
    const plan = getRoomPlan(new URLSearchParams(location.search));
    if (plan) {
        projectNotes.value = `Room: ${plan.room.label}\nPreferred look: ${plan.look.label}\nFurnishings budget: ${plan.budget.label}`;
    }
}
