# Danger Actions

Any action that deletes data should ask for a confirmation.

* deleting emails
* deleting contact
* adding contact with same name?
* adding email used by another person?

# Visual Feedback

When a change is made by the user, let them know what they did was successful so it feels like their action is "complete"

* add/delete/edit contact
* add/delete email

# Buttons

* Save should be greyed out if no changes made
* What does the site look like when not in "Edit" mode?
    * Display first/last name and get rid of buttons that allow editing
    * have save button be "edit"

# Thoughts

* Add button at top left that populates site with premade mock data? (and clicking that button again would reset the site)
* Who should the contacts list default to when no one is selected?
* What should the site look like when there are no contacts?
    * "Hmmm contacts looks empty. Add a contact now!"
* Should email deletion be "confirmed" (and given modal dialogue feedback) upon the (-) delete email button or the "Save Changes" button?
    * Upon save changes but there's a line strucken through the email and the (-) gets replaced with a grey undo button?