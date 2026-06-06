@login
Feature: User Login on ParaBank
  As a registered ParaBank user
  I want to log in with my credentials
  So that I can access my account dashboard and view my balance

  Background:
    Given the user is on the ParaBank homepage

  @positive @smoke @e2e
  Scenario: Successfully log in with valid credentials after registration
    Given a new user account has been registered
    When the user logs in with the registered credentials
    Then the user should be redirected to the account dashboard
    And the dashboard should display a welcome message
    And the account balance should be logged to the console

  @positive
  Scenario: Login form is present on the homepage
    Then the login form should be visible on the page
    And the username and password fields should be present

  @negative
  Scenario: Login fails with incorrect password
    When the user attempts to login with username "john" and password "WrongPass@999"
    Then a login error message should be displayed
    And the user should remain on the login page

  @negative
  Scenario: Login fails with blank username and password
    When the user attempts to login with username "" and password ""
    Then a login error message should be displayed
    And the user should remain on the login page

  @negative
  Scenario: Login fails with non-existent username
    When the user attempts to login with username "ghost_user_xyz_nonexistent" and password "Test@12345"
    Then a login error message should be displayed
    And the user should remain on the login page
