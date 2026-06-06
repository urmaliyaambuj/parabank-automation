@signup
Feature: User Registration on ParaBank
  As a new visitor to ParaBank
  I want to create an account using the registration form
  So that I can access banking services

  Background:
    Given the user is on the ParaBank homepage

  @positive @smoke
  Scenario: Successfully register a new account with valid details
    When the user clicks on the "Register" link
    And the user fills in all required registration details with valid data
    And the user submits the registration form
    Then the registration should be successful
    And the success message should confirm account creation

  @positive
  Scenario: Registration form is accessible from the homepage
    When the user clicks on the "Register" link
    Then the user should be on the registration page
    And the registration form fields should be visible

  @negative
  Scenario: Registration fails when all fields are left blank
    When the user clicks on the "Register" link
    And the user submits the registration form without filling any fields
    Then validation error messages should be displayed
    And the user should remain on the registration page

  @negative
  Scenario: Registration fails when password and confirm password do not match
    When the user clicks on the "Register" link
    And the user fills in all required registration details with valid data
    But the user enters a different value in the confirm password field
    And the user submits the registration form
    Then a password mismatch error should be displayed

  @negative
  Scenario: Registration fails when username already exists
    When the user clicks on the "Register" link
    And the user fills in all required registration details with an existing username
    And the user submits the registration form
    Then an error message indicating the username is already in use should appear
