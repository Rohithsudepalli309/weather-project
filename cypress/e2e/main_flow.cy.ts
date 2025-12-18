describe('Weather App Main Flow', () => {
  beforeEach(() => {
    // Visit the app root
    cy.visit('/');
  });

  it('loads the homepage', () => {
    // Check if the main container exists
    cy.get('main').should('exist');
    
    // Check if search bar exists
    cy.get('input').should('exist');
  });
});
