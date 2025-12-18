/// <reference types="cypress" />


describe('Search Flow', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('allows user to search for a city', () => {
    // Assuming there is a search button or input
    // Strategy: Look for input with type="text" or aria-label="Search"
    
    // Check if the search input exists (it might be hidden behind a button on mobile, but assumed visible on desktop view)
    // If we use `cy.viewport('macbook-15')` we get desktop.
    cy.viewport('macbook-15');
    
    // Simplified check: Type and verify dropdown appears
    cy.get('input[type="text"]').click().type('London');
    
    // Wait for result item to appear (resilient check)
    cy.get('[role="listbox"]', { timeout: 15000 }).should('be.visible');
    cy.get('[role="option"]').contains('London').should('exist');
  });
});
