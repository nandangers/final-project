class DirectoryPage {
  constructor() {
    this.elements = {
      directoryMenu: () =>
        cy.get("a[href*='viewDirectory']", { timeout: 15000 }),
      pageHeader: () => cy.get(".oxd-topbar-header-breadcrumb"),
      nameInput: () => cy.get("input[placeholder='Type for hints...']"),
      jobTitleDropdown: () => cy.get(".oxd-select-text").eq(0),
      locationDropdown: () => cy.get(".oxd-select-text").eq(1),
      searchBtn: () => cy.get("button[type='submit']"),
      resetBtn: () => cy.contains("button", "Reset"),
      profileCard: () => cy.get(".oxd-directory-card", { timeout: 15000 }),
      noRecordMessage: () => cy.get(".oxd-toast-content-text"),
    };
  }

  visitMenu() {
    this.elements.directoryMenu().click();
  }
}
export default new DirectoryPage();
