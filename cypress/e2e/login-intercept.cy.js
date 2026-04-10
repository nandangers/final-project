/// <reference types="cypress" />
import loginPage from "../pageObjects/LoginPage";

describe("OrangeHRM - Login Feature dengan Intercept", () => {
  beforeEach(() => {
    // Memasang perangkap API load halaman
    cy.intercept("GET", "**/core/i18n/messages").as("pageLoad");
    loginPage.visit();
    cy.wait("@pageLoad"); // Tunggu API beres baru mulai tes
  });

  it("TC-01 | Login Sukses & Intercept API Dashboard", () => {
    cy.intercept("GET", "**/api/v2/dashboard/employees/action-summary").as(
      "dashboardAPI",
    );
    loginPage.login("Admin", "admin123");

    // Verifikasi API Dashboard terpanggil dengan status 200
    cy.wait("@dashboardAPI").its("response.statusCode").should("eq", 200);
    cy.url().should("include", "/dashboard");
  });

  it("TC-02 | Login Gagal (Kredensial Salah)", () => {
    cy.intercept("GET", "**/core/i18n/messages").as("errorLoad");
    loginPage.login("Admin", "salahpassword");

    loginPage.elements
      .errorMessage()
      .should("be.visible")
      .and("contain.text", "Invalid credentials");
  });

  it("TC-03 | Validasi Field Kosong", () => {
    loginPage.elements.loginBtn().click();
    loginPage.elements.requiredMessage().should("have.length", 2);
  });

  it("TC-04 | Password ter-masking (hidden)", () => {
    loginPage.elements
      .passwordInput()
      .type("admin123")
      .should("have.attr", "type", "password");
  });

  it("TC-05 | Navigasi ke Forgot Password", () => {
    cy.intercept("GET", "**/auth/requestPasswordResetCode").as("forgotPage");
    loginPage.elements.forgotPasswordLink().click();
    cy.url().should("include", "requestPasswordResetCode");
  });
});
