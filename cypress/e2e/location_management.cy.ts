describe('Location Management', () => {
  beforeEach(() => {
    cy.visit('/');
    // Wait for initial load
    cy.get('header').should('be.visible');
  });

  it('should allow searching for a location', () => {
    // Open search
    cy.get('input[placeholder*="Search"]').type('London');
    cy.wait(2000); // Wait for debounced search
    
    // Click first result
    cy.get('#search-results-list button').first().click();
    
    // Verify location changed
    cy.get('h1').should('contain', 'London');
  });

  it('should open saved locations drawer', () => {
    // Open drawer using the correct aria-label
    cy.get('button[aria-label="Saved Locations"]').click();
    
    // Verify drawer content is visible
    cy.contains('h2', 'Saved Locations').should('be.visible');
  });
});
