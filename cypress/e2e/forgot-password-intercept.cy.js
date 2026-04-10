/// <reference types="cypress" />
import forgotPasswordPage from "../pageObjects/ForgotPasswordPage";

describe("OrangeHRM - Forgot Password Feature", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/core/i18n/messages").as("pageLoad");
    forgotPasswordPage.visit();
    cy.wait("@pageLoad");
  });

  it("TC-01 | Tampilan Elemen Forgot Password Valid", () => {
    forgotPasswordPage.elements.usernameInput().should("be.visible");
    forgotPasswordPage.elements.resetBtn().should("be.visible");
    forgotPasswordPage.elements.cancelBtn().should("be.visible");
  });

  it("TC-02 | Validasi Payload Reset Password", () => {
    cy.intercept("POST", "**/auth/requestResetPassword*", (req) => {
      req.reply({
        statusCode: 302,
        headers: {
          location: "/web/index.php/auth/sendPasswordReset",
        },
      });
    }).as("resetAPI");

    forgotPasswordPage.elements.usernameInput().type("Admin");

    forgotPasswordPage.elements.resetBtn().click();

    cy.wait("@resetAPI").its("request.body").should("include", "Admin");

    cy.url().should("include", "sendPasswordReset");
  });

  it("TC-03 | Validasi Field Username Kosong", () => {
    forgotPasswordPage.elements.resetBtn().click();
    forgotPasswordPage.elements
      .requiredMessage()
      .should("contain.text", "Required");
  });

  it("TC-04 | Tombol Cancel mengarah kembali ke Login", () => {
    forgotPasswordPage.elements.cancelBtn().click();
    cy.url().should("include", "/auth/login");
  });

  it("TC-05 | Request Reset dengan Username Asal (Negative)", () => {
    cy.intercept("POST", "**/auth/requestResetPassword").as("resetAPI");
    forgotPasswordPage.elements.usernameInput().type("UserAntahBerantah");
    forgotPasswordPage.elements.resetBtn().click();

    cy.wait("@resetAPI")
      .its("response.statusCode")
      .should("be.oneOf", [200, 302, 303]);
  });
});
