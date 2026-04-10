/// <reference types="cypress" />
import loginPage from "../pageObjects/LoginPage";
import directoryPage from "../pageObjects/DirectoryPage";

describe("OrangeHRM - Directory Feature dengan Intercept", () => {
  beforeEach(() => {
    loginPage.visit();
    loginPage.login("Admin", "admin123");

    Cypress.on("uncaught:exception", () => false);

    // Intercept API saat menu directory diklik
    cy.intercept("GET", "**/api/v2/directory/employees**").as("getEmployees");
    directoryPage.visitMenu();
    cy.wait("@getEmployees"); // Tunggu data karyawan beres dimuat
  });

  it("TC-01 | Tampilan Halaman Directory Tampil Sempurna", () => {
    directoryPage.elements.pageHeader().should("contain.text", "Directory");
    directoryPage.elements.nameInput().should("be.visible");
    directoryPage.elements.jobTitleDropdown().should("be.visible");
    directoryPage.elements
      .searchBtn()
      .should("be.visible")
      .and("not.be.disabled");
    directoryPage.elements.resetBtn().should("be.visible");
  });

  it("TC-02 | Pencarian Berdasarkan Nama Karyawan", () => {
    cy.intercept("GET", "**/api/v2/directory/employees?nameOrId=*").as(
      "apiAutocomplete",
    );

    directoryPage.elements.nameInput().type("a");

    cy.wait("@apiAutocomplete").its("response.statusCode").should("eq", 200);

    // ==========================================

    cy.get(".oxd-autocomplete-option", { timeout: 15000 }).should("be.visible");

    cy.get(".oxd-autocomplete-option").first().click();

    // ==========================================

    cy.intercept("GET", "**/api/v2/directory/employees?*").as("apiSearch");

    directoryPage.elements.searchBtn().click({ force: true });

    cy.wait("@apiSearch").then((interception) => {
      const dataKaryawan = interception.response.body.data;

      cy.get(".oxd-loading-spinner").should("not.exist");

      if (dataKaryawan && dataKaryawan.length > 0) {
        const namaDepan = dataKaryawan[0].firstName;
        cy.log(
          `✅ Server mengirim data! Mencari karyawan bernama: ${namaDepan}`,
        );
        cy.contains(namaDepan, { matchCase: false, timeout: 15000 }).should(
          "be.visible",
        );
      } else {
        cy.log("⚠️ Database OrangeHRM sedang kosong!");
        cy.contains("No Records Found", { timeout: 15000 }).should(
          "be.visible",
        );
      }
    });
  });

  it("TC-03 | Pencarian Berdasarkan Nama Karyawan (Tidak Ditemukan)", () => {
    cy.intercept("GET", "**/api/v2/directory/employees?*", {
      statusCode: 200,
      body: {
        data: [],
        meta: { total: 0 },
        rels: [],
      },
    }).as("apiSearchEmpty");

    directoryPage.elements.nameInput().type("KaryawanGaib123");

    directoryPage.elements.pageHeader().click();

    directoryPage.elements.searchBtn().click({ force: true });

    cy.wait("@apiSearchEmpty");

    cy.get(".oxd-loading-spinner").should("not.exist");

    cy.get(".oxd-directory-card").should("not.exist");
  });

  it("TC-04 | Pencarian Berdasarkan Job Title", () => {
    cy.intercept("GET", "**/api/v2/directory/employees?*").as("searchJob");
    directoryPage.elements.jobTitleDropdown().click();

    cy.get(".oxd-select-option", { timeout: 10000 })
      .should("be.visible")
      .eq(1)
      .click();

    directoryPage.elements.pageHeader().click();

    directoryPage.elements.searchBtn().click({ force: true });

    cy.wait("@searchJob").its("response.statusCode").should("eq", 200);
    cy.get(".oxd-loading-spinner").should("not.exist");

    cy.get("@searchJob").then((interception) => {
      const dataKaryawan = interception.response.body.data;

      if (dataKaryawan && dataKaryawan.length > 0) {
        const namaDepan = dataKaryawan[0].firstName;
        cy.log(`✅ Karyawan dengan Job Title ini ada: ${namaDepan}`);
        cy.contains(namaDepan, { matchCase: false, timeout: 15000 }).should(
          "be.visible",
        );
      } else {
        cy.log(
          "⚠️ Job Title ini tidak punya karyawan. Memvalidasi pesan kosong.",
        );
        cy.get(".oxd-directory-card").should("not.exist");
      }
    });
  });

  it("TC-05 | Fungsi Tombol Reset Mengembalikan Data Awal", () => {
    cy.intercept("GET", "**/api/v2/directory/employees**").as("resetData");

    directoryPage.elements.nameInput().type("Peter");
    directoryPage.elements.resetBtn().click();

    cy.wait("@resetData").its("response.statusCode").should("eq", 200);

    directoryPage.elements.nameInput().should("be.empty");
  });
});
