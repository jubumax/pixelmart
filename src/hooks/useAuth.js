
const MOCK_USER = null;

export function useAuth() {
  return {
    user: MOCK_USER,
    isPending: false,
    logout: async () => {},
  };
}