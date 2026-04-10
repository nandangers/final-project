class LoginPage {
  constructor() {
    this.elements = {
      usernameInput: () => cy.get("input[name='username']", { timeout: 15000 }),
      passwordInput: () => cy.get("input[name='password']"),
      loginBtn: () => cy.get("button[type='submit']"),
      forgotPasswordLink: () => cy.get(".orangehrm-login-forgot p"),
      errorMessage: () => cy.get(".oxd-alert-content-text"),
      requiredMessage: () => cy.get(".oxd-input-field-error-message"),
    };
  }

  visit() {
    cy.visit(
      "https://opensource-demo.orangehrmlive.com/web/index.php/auth/login",
    );
  }

  login(username, password) {
    this.elements.usernameInput().clear().type(username);
    this.elements.passwordInput().clear().type(password);
    this.elements.loginBtn().click();
  }
}
export default new LoginPage();
