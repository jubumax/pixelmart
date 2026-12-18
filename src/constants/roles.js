export const ROLES = {
  ADMIN: "admin",
  SELLER: "seller",
  BUYER: "buyer",
};

export const dashboardPath = (role) => `/dashboard/${role ?? ROLES.BUYER}`;