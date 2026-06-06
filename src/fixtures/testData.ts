/**
 * Generates unique test user data for each test run.
 * Using timestamp + random hex to ensure username uniqueness across runs.
 */
export interface UserData {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  ssn: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export function generateUserData(): UserData {
  const timestamp = Date.now();
  const rand = Math.random().toString(16).slice(2, 8);
  return {
    firstName: "Ambuj",
    lastName: "Urmaliya",
    address: "123 QA Street",
    city: "Pune",
    state: "Maharashtra",
    zipCode: "411001",
    phone: "9876543210",
    ssn: "123456789",
    username: `au_${timestamp}_${rand}`,
    password: "Test@12345",
    confirmPassword: "Test@12345",
  };
}

export const invalidUserData = {
  blankUsername: "",
  blankPassword: "",
  wrongPassword: "WrongPass@999",
  mismatchedPassword: "Mismatch@999",
  nonExistentUser: "ghost_user_xyz_999",
};