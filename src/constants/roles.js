export const ROLES = {
  ADMIN: "admin",
  SELLER: "seller",
  BUYER: "buyer",
};

export const dashboardPath = (role) => `/dashboard/${role ?? ROLES.BUYER}`;

export const profilePath = (role) =>
    role === ROLES.ADMIN ? "/profile" : `/dashboard/${role ?? ROLES.BUYER}/profile`;
