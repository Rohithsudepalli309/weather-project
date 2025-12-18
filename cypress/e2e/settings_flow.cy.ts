/// <reference types="cypress" />

describe('Settings Flow', () => {
  beforeEach(() => {
    // Start fresh
    cy.clearLocalStorage();
    cy.visit('/');
    // Wait for initial load (skeleton to disappear)
    cy.get('body').should('not.contain.text', 'Loading Weather');
  });

  it('allows user to switch temperature units and persists the choice', () => {
    // 1. Initial State: Should be Celsius by default (store default)
    // We assume the mocked or default data has temp. 
    // "CurrentCard" usually shows "28°"
    // Ideally we should check for "C" or "F" label if it exists. 
    // Looking at SettingsModal, C is default.

    // Use the accessible label we just added
    cy.get('button[aria-label="Settings"]').click();

    // 3. Verify Modal Open
    cy.contains('h2', 'Settings').should('be.visible');

    // 4. Change to Fahrenheit
    cy.contains('button', '°F').click();
    
    // Verify the button state changed
    cy.contains('button', '°F').should('have.class', 'text-white');

    // 5. Close Modal
    // Click the X button
    cy.get('button').find('svg.lucide-x').parent().click();
    cy.contains('h2', 'Settings').should('not.exist');

    // 6. Verify Persistence
    cy.reload();
    
    // Wait for load
    cy.get('body').should('not.contain.text', 'Loading Weather');
    
    // Open Settings again to check state
    cy.get('button[aria-label="Settings"]').click();
    
    // Fahrenheit should still be selected
    cy.contains('button', '°F').should('have.class', 'text-white');
  });
});
