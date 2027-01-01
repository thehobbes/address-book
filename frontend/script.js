const SEED_CONTACTS = [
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
];

function cloneSeedContacts() {
    return SEED_CONTACTS.map((contact) => ({
        id: contact.id,
        first_name: contact.first_name,
        last_name: contact.last_name,
        emails: [...contact.emails],
    }));
}

const state = {
    contacts: cloneSeedContacts(),
    nextId: 6,
    selectedId: 4,
    mode: "view",
    draft: null,
    isAddingEmail: false,
    error: "",
    warning: "",
    emailError: "",
    confirmedDuplicateNameKey: null,
    confirmedSharedEmails: [],
    pendingModal: null,
    highlightedEmailIndex: null,
};

const elements = {
    app: document.querySelector(".app"),
    contactList: document.querySelector(".contact-list"),
    addContactBtn: document.querySelector(".btn-add-contact"),
    seedMockBtn: document.querySelector(".btn-seed-mock"),
    emptyState: document.querySelector(".empty-state"),
    emptyAddBtn: document.querySelector(".btn-empty-add"),
    form: document.querySelector(".contact-form"),
    firstName: document.querySelector("#first-name"),
    lastName: document.querySelector("#last-name"),
    firstNameView: document.querySelector("#first-name-view"),
    lastNameView: document.querySelector("#last-name-view"),
    emailList: document.querySelector(".email-list"),
    addEmailBtn: document.querySelector(".btn-add-email"),
    editBtn: document.querySelector(".btn-edit"),
    deleteBtn: document.querySelector(".btn-delete"),
    cancelBtn: document.querySelector(".btn-cancel"),
    saveBtn: document.querySelector(".btn-save"),
    modalBackdrop: document.querySelector(".modal-backdrop"),
    modalTitle: document.querySelector(".modal-title"),
    modalMessage: document.querySelector(".modal-message"),
    modalCancel: document.querySelector(".modal-cancel"),
    modalConfirm: document.querySelector(".modal-confirm"),
    toastContainer: document.querySelector(".toast-container"),
};

const errorBanner = document.createElement("p");
errorBanner.className = "form-error";
errorBanner.setAttribute("role", "alert");
errorBanner.style.cssText = "color: #d93025; font-size: 13px; margin-top: 12px; min-height: 18px;";
elements.form.querySelector(".form-fields").appendChild(errorBanner);

const warningBanner = document.createElement("p");
warningBanner.className = "form-warning";
warningBanner.setAttribute("role", "status");
warningBanner.style.cssText = "color: #b45309; font-size: 13px; margin-top: 10px; min-height: 18px;";
elements.form.querySelector(".form-fields").appendChild(warningBanner);

const emailErrorEl = document.createElement("p");
emailErrorEl.className = "email-error";
emailErrorEl.setAttribute("role", "alert");
emailErrorEl.style.cssText = "color: #d93025; font-size: 12px; margin-top: 6px; min-height: 16px;";
elements.addEmailBtn.insertAdjacentElement("afterend", emailErrorEl);

function normalizeEmail(value) {
    return value.trim().toLowerCase();
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getNameKey(firstName, lastName) {
    return `${firstName.trim().toLowerCase()}::${lastName.trim().toLowerCase()}`;
}

function getSortedContacts() {
    return [...state.contacts].sort((a, b) => {
        const first = a.first_name.localeCompare(b.first_name);
        if (first !== 0) return first;
        const last = a.last_name.localeCompare(b.last_name);
        return last !== 0 ? last : a.id - b.id;
    });
}

function getSelectedContact() {
    return state.contacts.find((c) => c.id === state.selectedId) || null;
}

function cloneContact(contact) {
    return {
        id: contact.id,
        first_name: contact.first_name,
        last_name: contact.last_name,
        emails: contact.emails.map((email) => ({
            address: email,
            pendingDelete: false,
        })),
    };
}

function createEmptyDraft() {
    return {
        id: null,
        first_name: "",
        last_name: "",
        emails: [],
    };
}

function getActiveEmails(draft) {
    if (!draft) return [];
    return draft.emails
        .filter((entry) => !entry.pendingDelete)
        .map((entry) => entry.address);
}

function resetDraftFromSelection() {
    const contact = getSelectedContact();
    state.draft = contact ? cloneContact(contact) : null;
    state.isAddingEmail = false;
    state.error = "";
    state.warning = "";
    state.emailError = "";
    state.confirmedDuplicateNameKey = null;
    state.confirmedSharedEmails = [];
    state.highlightedEmailIndex = null;
}

function isDirty() {
    if (!state.draft || state.mode === "view") return false;
    if (state.mode === "create") {
        return (
            state.draft.first_name.trim() !== "" ||
            state.draft.last_name.trim() !== "" ||
            state.draft.emails.length > 0
        );
    }
    const saved = getSelectedContact();
    if (!saved) return false;
    if (state.draft.first_name !== saved.first_name) return true;
    if (state.draft.last_name !== saved.last_name) return true;
    if (state.draft.emails.some((entry) => entry.pendingDelete)) return true;

    const active = getActiveEmails(state.draft);
    if (active.length !== saved.emails.length) return true;
    return active.some((email, idx) => email !== saved.emails[idx]);
}

function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.textContent = message;
    elements.toastContainer.appendChild(toast);

    window.setTimeout(() => {
        toast.classList.add("is-fading");
    }, 2400);

    window.setTimeout(() => {
        toast.remove();
    }, 2800);
}

function openModal({ title, message, confirmLabel, onConfirm }) {
    state.pendingModal = { onConfirm };
    elements.modalTitle.textContent = title;
    elements.modalMessage.textContent = message;
    elements.modalConfirm.textContent = confirmLabel || "Confirm";
    elements.modalBackdrop.hidden = false;
    elements.modalConfirm.focus();
}

function closeModal() {
    state.pendingModal = null;
    elements.modalBackdrop.hidden = true;
}

function confirmDiscardIfDirty(onProceed) {
    if (!isDirty()) {
        onProceed();
        return;
    }
    openModal({
        title: "Discard unsaved changes?",
        message: "You have unsaved changes. Discard them?",
        confirmLabel: "Discard",
        onConfirm: onProceed,
    });
}

function findDuplicateNameContact(firstName, lastName, excludeId) {
    const targetKey = getNameKey(firstName, lastName);
    return (
        state.contacts.find(
            (c) =>
                c.id !== excludeId &&
                getNameKey(c.first_name, c.last_name) === targetKey
        ) || null
    );
}

function findSharedEmails(emails, excludeId) {
    const shared = [];
    emails.forEach((email) => {
        const normalized = normalizeEmail(email);
        const usedByOther = state.contacts.some(
            (c) =>
                c.id !== excludeId &&
                c.emails.some((e) => normalizeEmail(e) === normalized)
        );
        if (usedByOther) shared.push(normalized);
    });
    return shared;
}

function syncModeClass() {
    elements.app.classList.remove("app--view", "app--edit", "app--create");
    elements.app.classList.add(`app--${state.mode}`);
}

function renderContactList() {
    elements.contactList.innerHTML = "";

    const sorted = getSortedContacts();

    sorted.forEach((contact) => {
        const li = document.createElement("li");
        li.textContent = `${contact.first_name} ${contact.last_name}`;
        li.dataset.id = String(contact.id);
        li.tabIndex = 0;

        if (contact.id === state.selectedId && state.mode !== "create") {
            li.classList.add("active");
        }

        elements.contactList.appendChild(li);
    });
}

function renderEmailList() {
    elements.emailList.innerHTML = "";
    if (!state.draft) return;

    state.draft.emails.forEach((entry, index) => {
    const li = document.createElement("li");
    li.className = "email-row";
    if (entry.pendingDelete) {
        li.classList.add("pending-delete");
    }
    if (index === state.highlightedEmailIndex) {
        li.classList.add("is-new");
    }

        const span = document.createElement("span");
        span.className = "email-text";
        span.textContent = entry.address;

        if (state.mode !== "view") {
            if (entry.pendingDelete) {
                const undoBtn = document.createElement("button");
                undoBtn.type = "button";
                undoBtn.className = "btn-undo-email";
                undoBtn.dataset.index = String(index);
                undoBtn.setAttribute("aria-label", `Undo remove ${entry.address}`);
                undoBtn.textContent = "↺";
                li.append(span, undoBtn);
            } else {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "btn-remove-email";
                btn.dataset.index = String(index);
                btn.setAttribute("aria-label", `Remove ${entry.address}`);
                btn.textContent = "−";
                li.append(span, btn);
            }
        } else {
            li.append(span);
        }

        elements.emailList.appendChild(li);
    });

    if (state.isAddingEmail && state.mode !== "view") {
        const li = document.createElement("li");
        li.className = "email-row email-add-row";

        const input = document.createElement("input");
        input.type = "email";
        input.className = "email-add-input";
        input.placeholder = "name@example.com";
        input.style.cssText =
            "padding: 4px 8px; font-size: 14px; border: 1px solid #d9dde3; border-radius: 2px; outline: none;";

        const confirmBtn = document.createElement("button");
        confirmBtn.type = "button";
        confirmBtn.className = "btn-confirm-email";
        confirmBtn.textContent = "Add";
        confirmBtn.style.cssText =
            "padding: 4px 10px; font-size: 13px; background: #5696f5; color: #fff; border: none; border-radius: 2px; cursor: pointer;";

        const cancelAddBtn = document.createElement("button");
        cancelAddBtn.type = "button";
        cancelAddBtn.className = "btn-cancel-email";
        cancelAddBtn.textContent = "Cancel";
        cancelAddBtn.style.cssText =
            "padding: 4px 8px; font-size: 13px; background: #fff; color: #444; border: 1px solid #d9dde3; border-radius: 2px; cursor: pointer;";

        li.append(input, confirmBtn, cancelAddBtn);
        elements.emailList.appendChild(li);
        input.focus();
    }
}

function renderContactInfo() {
    syncModeClass();

    const isEmpty = state.contacts.length === 0 && state.mode !== "create";
    elements.emptyState.hidden = !isEmpty;
    elements.form.hidden = isEmpty;

    const hasDraft = Boolean(state.draft);

    elements.firstName.disabled = !hasDraft || state.mode === "view";
    elements.lastName.disabled = !hasDraft || state.mode === "view";
    elements.addEmailBtn.disabled = !hasDraft || state.mode === "view";
    elements.deleteBtn.disabled = !hasDraft || state.draft.id === null || state.mode === "view";
    elements.cancelBtn.disabled = !hasDraft;
    elements.editBtn.disabled = !hasDraft || state.draft.id === null;

    if (isEmpty || !hasDraft) {
        elements.firstName.value = "";
        elements.lastName.value = "";
        elements.firstNameView.textContent = "";
        elements.lastNameView.textContent = "";
        elements.emailList.innerHTML = "";
        errorBanner.textContent = "";
        warningBanner.textContent = "";
        emailErrorEl.textContent = "";
        elements.saveBtn.disabled = true;
        return;
    }

    elements.firstName.value = state.draft.first_name;
    elements.lastName.value = state.draft.last_name;
    elements.firstNameView.textContent = state.draft.first_name;
    elements.lastNameView.textContent = state.draft.last_name;
    errorBanner.textContent = state.error;
    warningBanner.textContent = state.warning;
    emailErrorEl.textContent = state.emailError;
    elements.saveBtn.disabled = !isDirty();
    renderEmailList();
}

function render() {
    syncModeClass()
    renderContactList();
    renderContactInfo();
}

function selectContact(id) {
    if (!Number.isFinite(id)) return;
    if (id === state.selectedId && state.mode === "view") return;
    confirmDiscardIfDirty(() => {
        state.selectedId = id;
        state.mode = "view";
        resetDraftFromSelection();
        render();
    });
}

function startNewContact() {
    confirmDiscardIfDirty(() => {
        state.selectedId = null;
        state.mode = "create";
        state.draft = createEmptyDraft();
        state.isAddingEmail = false;
        state.error = "";
        state.warning = "";
        state.emailError = "";
        state.confirmedDuplicateNameKey = null;
        state.confirmedSharedEmails = [];
        render();
        elements.firstName.focus();
    });
}

function enterEditMode() {
    if (!state.draft || state.mode === "create") return;
    state.mode = "edit";
    state.error = "";
    state.warning = "";
    state.emailError = "";
    render();
    elements.firstName.focus();
}

function appendNewEmailToDraft(normalized) {
    state.draft.emails.push({ address: normalized, pendingDelete: false });
    state.highlightedEmailIndex = state.draft.emails.length - 1;
    state.isAddingEmail = false;
    state.emailError = "";
    renderEmailList();
    warningBanner.textContent = state.warning;
    emailErrorEl.textContent = "";
    elements.saveBtn.disabled = !isDirty();
    state.highlightedEmailIndex = null;
}

function commitNewEmail() {
    const input = elements.emailList.querySelector(".email-add-input");
    if (!input || !state.draft) return;

    const normalized = normalizeEmail(input.value);
    if (!normalized) {
        state.emailError = "Please enter an email address.";
        emailErrorEl.textContent = state.emailError;
        input.focus();
        return;
    }

    if (!isValidEmail(normalized)) {
        state.emailError = "Please enter a valid email address.";
        emailErrorEl.textContent = state.emailError;
        input.focus();
        return;
    }

    const alreadyExists = state.draft.emails.some(
        (e) => normalizeEmail(e.address) === normalized
    );
    if (alreadyExists) {
        state.emailError = "That email is already on this contact.";
        emailErrorEl.textContent = state.emailError;
        input.focus();
        return;
    }

    const excludeId = state.mode === "edit" ? state.draft.id : null;
    const shared = findSharedEmails([normalized], excludeId);
    if (shared.length > 0 && !state.confirmedSharedEmails.includes(normalized)) {
        openModal({
            title: "Email used by another contact",
            message: `${normalized} is already used by another contact. Add it anyway?`,
            confirmLabel: "Add Email",
            onConfirm: () => {
                state.confirmedSharedEmails.push(normalized);
                state.warning = `${normalized} is also used by another contact.`;
                appendNewEmailToDraft(normalized);
            },
        });
        return;
    }

    appendNewEmailToDraft(normalized);
}

function formatContactName(firstName, lastName) {
    return `${firstName} ${lastName}`.trim() || "Contact";
}

function persistDraft(firstName, lastName, activeEmails) {
    const hadPendingDeletes = state.draft.emails.some((e) => e.pendingDelete);
    const fullName = formatContactName(firstName, lastName);

    if (state.mode === "create") {
        const newContact = {
            id: state.nextId++,
            first_name: firstName,
            last_name: lastName,
            emails: activeEmails,
        };
        state.contacts.push(newContact);
        state.selectedId = newContact.id;
        state.mode = "view";
        resetDraftFromSelection();
        render();
        showToast(`${fullName} created!`);
        return;
    }

    const idx = state.contacts.findIndex((c) => c.id === state.draft.id);
    if (idx !== -1) {
        state.contacts[idx] = {
            id: state.draft.id,
            first_name: firstName,
            last_name: lastName,
            emails: activeEmails,
        };
    }

    state.mode = "view";
    resetDraftFromSelection();
    render();
    showToast(
        hadPendingDeletes
            ? `${fullName} saved and emails removed!`
            : `${fullName} updated!`
    );
}

function handleSave(event) {
    event.preventDefault();
    if (!state.draft || state.mode === "view") return;

    const firstName = state.draft.first_name.trim();
    const lastName = state.draft.last_name.trim();

    if (!firstName || !lastName) {
        state.error = "First name and last name are required.";
        errorBanner.textContent = state.error;
        if (!firstName) elements.firstName.focus();
        else elements.lastName.focus();
        return;
    }

    const activeEmails = getActiveEmails(state.draft);
    const excludeId = state.mode === "edit" ? state.draft.id : null;
    const duplicate = findDuplicateNameContact(firstName, lastName, excludeId);
    const nameKey = getNameKey(firstName, lastName);

    if (duplicate && state.confirmedDuplicateNameKey !== nameKey) {
        openModal({
            title: "Duplicate contact name",
            message: `A contact named ${firstName} ${lastName} already exists. Save anyway?`,
            confirmLabel: "Save Anyway",
            onConfirm: () => {
                state.confirmedDuplicateNameKey = nameKey;
                persistDraft(firstName, lastName, activeEmails);
            },
        });
        return;
    }

    persistDraft(firstName, lastName, activeEmails);
}

function handleCancel() {
    if (!state.draft) return;

    confirmDiscardIfDirty(() => {
        if (state.mode === "create") {
            const sorted = getSortedContacts();
            state.selectedId = sorted.length > 0 ? sorted[0].id : null;
        }
        state.mode = "view";
        resetDraftFromSelection();
        render();
    });
}

function handleDelete() {
    if (!state.draft || state.draft.id === null) return;

    const targetId = state.draft.id;
    const targetName = `${state.draft.first_name} ${state.draft.last_name}`.trim();
    const deletedName = formatContactName(state.draft.first_name, state.draft.last_name);

    openModal({
        title: "Delete contact?",
        message: `Delete ${targetName || "this contact"}?`,
        confirmLabel: "Delete",
        onConfirm: () => {
            const sortedBefore = getSortedContacts();
            const deletedIndex = sortedBefore.findIndex((c) => c.id === targetId);

            state.contacts = state.contacts.filter((c) => c.id !== targetId);

            const sortedAfter = getSortedContacts();
            if (sortedAfter.length === 0) {
                state.selectedId = null;
            } else {
                const nextIndex = Math.min(deletedIndex, sortedAfter.length - 1);
                state.selectedId = sortedAfter[nextIndex].id;
            }

            state.mode = "view";
            resetDraftFromSelection();
            render();
            showToast(`${deletedName} deleted!`);
        },
    });
}

function handleSeedReset() {
    openModal({
        title: "Reset mock data?",
        message: "Replace current contacts with the default premade mock list?",
        confirmLabel: "Reset",
        onConfirm: () => {
            state.contacts = cloneSeedContacts();
            state.nextId = 6;
            const sorted = getSortedContacts();
            state.selectedId = sorted.length > 0 ? sorted[0].id : null;
            state.mode = "view";
            resetDraftFromSelection();
            render();
            showToast("Mock contacts restored!");
        },
    });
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

elements.addContactBtn.addEventListener("click", startNewContact);
elements.emptyAddBtn.addEventListener("click", startNewContact);
elements.seedMockBtn.addEventListener("click", handleSeedReset);
elements.editBtn.addEventListener("click", enterEditMode);

elements.firstName.addEventListener("input", () => {
    if (!state.draft) return;
    state.draft.first_name = elements.firstName.value;
    if (state.error) {
        state.error = "";
        errorBanner.textContent = "";
    }
    elements.saveBtn.disabled = !isDirty();
});

elements.lastName.addEventListener("input", () => {
    if (!state.draft) return;
    state.draft.last_name = elements.lastName.value;
    if (state.error) {
        state.error = "";
        errorBanner.textContent = "";
    }
    elements.saveBtn.disabled = !isDirty();
});

elements.addEmailBtn.addEventListener("click", () => {
    if (!state.draft || state.mode === "view") return;
    state.isAddingEmail = true;
    state.emailError = "";
    emailErrorEl.textContent = "";
    renderEmailList();
});

elements.emailList.addEventListener("click", (event) => {
    if (!state.draft || state.mode === "view") return;

    const removeBtn = event.target.closest(".btn-remove-email");
    if (removeBtn) {
        const idx = Number(removeBtn.dataset.index);
        if (Number.isInteger(idx) && state.draft.emails[idx]) {
            state.draft.emails[idx].pendingDelete = true;
            state.emailError = "";
            emailErrorEl.textContent = "";
            renderEmailList();
            elements.saveBtn.disabled = !isDirty();
        }
        return;
    }

    const undoBtn = event.target.closest(".btn-undo-email");
    if (undoBtn) {
        const idx = Number(undoBtn.dataset.index);
        if (Number.isInteger(idx) && state.draft.emails[idx]) {
            state.draft.emails[idx].pendingDelete = false;
            state.emailError = "";
            emailErrorEl.textContent = "";
            renderEmailList();
            elements.saveBtn.disabled = !isDirty();
        }
        return;
    }

    if (event.target.closest(".btn-confirm-email")) {
        commitNewEmail();
        return;
    }

    if (event.target.closest(".btn-cancel-email")) {
        state.isAddingEmail = false;
        state.emailError = "";
        emailErrorEl.textContent = "";
        renderEmailList();
    }
});

elements.emailList.addEventListener("keydown", (event) => {
    if (!event.target.classList.contains("email-add-input")) return;
    if (event.key === "Enter") {
        event.preventDefault();
        commitNewEmail();
    } else if (event.key === "Escape") {
        event.preventDefault();
        state.isAddingEmail = false;
        state.emailError = "";
        emailErrorEl.textContent = "";
        renderEmailList();
    }
});

elements.form.addEventListener("submit", handleSave);
elements.cancelBtn.addEventListener("click", handleCancel);
elements.deleteBtn.addEventListener("click", handleDelete);

elements.modalCancel.addEventListener("click", closeModal);
elements.modalBackdrop.addEventListener("click", (event) => {
    if (event.target === elements.modalBackdrop) {
        closeModal();
    }
});
elements.modalConfirm.addEventListener("click", () => {
    if (!state.pendingModal) return;
    const action = state.pendingModal.onConfirm;
    closeModal();
    action();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !elements.modalBackdrop.hidden) {
        closeModal();
    }
});

const initialSorted = getSortedContacts();
state.selectedId = initialSorted.length > 0 ? initialSorted[0].id : null;
state.mode = "view";
resetDraftFromSelection();
render();