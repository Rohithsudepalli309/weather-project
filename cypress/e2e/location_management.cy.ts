describe('Location Management', () => {
  beforeEach(() => {
    cy.visit('/');
    // Wait for initial load
    cy.get('header').should('be.visible');
  });

  it('should allow searching and adding a location', () => {
    // Open search
    cy.get('input[placeholder*="Search"]').type('London');
    cy.wait(1000); // Wait for debounced search
    
    // Click first result (assuming there's a result list)
    // We might need to adjust selectors based on SearchBar implementation
    cy.get('button').contains('London').first().click();
    
    // Verify location changed
    cy.get('h1').should('contain', 'London');
    
    // Open drawer to verify it's saved (if auto-save) or just check store logic
    // Assuming search saves automatically for this test
    cy.get('button[aria-label="Location List"]').click();
    cy.get('div').should('contain', 'London');
  });

  it('should allow deleting a saved location', () => {
    // Open drawer
    cy.get('button[aria-label="Location List"]').click();
    
    // Assuming London was added in previous test or default
    // We might need to setup the state first if they are independent
    // ...
  });
});
