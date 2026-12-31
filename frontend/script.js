const state = {
    contacts: [
        {
            id: 1,
            first_name: "Andra",
            last_name: "Inde",
            emails: ["andra.inde@example.com"],
        },
        {
            id: 2,
            first_name: "Archibald",
            last_name: "Burns",
            emails: ["aburns@example.com"],
        },
        {
            id: 3,
            first_name: "Berk",
            last_name: "Carruth",
            emails: ["berk.carruth@example.com", "bcarruth@work.com"],
        },
        {
            id: 4,
            first_name: "Craggy",
            last_name: "Bramble",
            emails: [
                "craggy.bramble@gmail.com",
                "cbramble@marcham.com",
                "craggy3029@yahoo.com",
            ],
        },
        {
            id: 5,
            first_name: "Davita",
            last_name: "de Juares",
            emails: ["davita@example.com"],
        },
    ],
    selectedId: 4,
};

const elements = {
    contactList: document.querySelector(".contact-list"),
    firstName: document.querySelector("#first-name"),
    lastName: document.querySelector("#last-name"),
    emailList: document.querySelector(".email-list"),
};

function getSelectedContact() {
    return state.contacts.find((c) => c.id === state.selectedId) || null;
}

function renderContactList() {
    elements.contactList.innerHTML = "";

    const sorted = [...state.contacts].sort((a, b) => {
        const first = a.first_name.localeCompare(b.first_name);
        if (first !== 0) return first;
        const last = a.last_name.localeCompare(b.last_name);
        return last !== 0 ? last : a.id - b.id;
    });

    sorted.forEach((contact) => {
        const li = document.createElement("li");
        li.textContent = `${contact.first_name} ${contact.last_name}`;
        li.dataset.id = String(contact.id);
        li.tabIndex = 0;

        if (contact.id === state.selectedId) {
            li.classList.add("active");
        }

        elements.contactList.appendChild(li);
    });
}

function renderContactInfo() {
    const contact = getSelectedContact();
    if (!contact) {
        elements.firstName.value = "";
        elements.lastName.value = "";
        elements.emailList.innerHTML = "";
        return;
    }

    elements.firstName.value = contact.first_name;
    elements.lastName.value = contact.last_name;
    elements.emailList.innerHTML = "";

    contact.emails.forEach((email) => {
        const li = document.createElement("li");
        li.className = "email-row";

        const span = document.createElement("span");
        span.className = "email-text";
        span.textContent = email;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-remove-email";
        btn.setAttribute("aria-label", `Remove ${email}`);
        btn.textContent = "−";

        li.append(span, btn);
        elements.emailList.appendChild(li);
    });
}

function render() {
    renderContactList();
    renderContactInfo();
}

function selectContact(id) {
    if (!Number.isFinite(id) || id === state.selectedId) return;
    state.selectedId = id;
    render();
}

elements.contactList.addEventListener("click", (event) => {
    const li = event.target.closest("li[data-id]");
    if (!li) return;
    selectContact(Number(li.dataset.id));
});

elements.contactList.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const li = event.target.closest("li[data-id]");
    if (!li) return;
    event.preventDefault();
    selectContact(Number(li.dataset.id));
});

render();