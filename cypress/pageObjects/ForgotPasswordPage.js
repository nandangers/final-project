class ForgotPasswordPage {
  constructor() {
    this.elements = {
      usernameInput: () => cy.get("input[name='username']", { timeout: 15000 }),
      resetBtn: () => cy.get("button[type='submit']"),
      cancelBtn: () => cy.get("button[type='button']"),
      successMessage: () => cy.get(".orangehrm-forgot-password-title"),
      requiredMessage: () => cy.get(".oxd-input-field-error-message"),
    };
  }

  visit() {
    cy.visit(
      "https://opensource-demo.orangehrmlive.com/web/index.php/auth/requestPasswordResetCode",
    );
  }
}
export default new ForgotPasswordPage();
