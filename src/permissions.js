export const PERMISSIONS = {
  animals: {
    view: ["admin", "director", "vet", "volunteer"],
    add: ["admin"],
    edit: ["director"],
  },

  adopters: {
    view: ["admin", "director"],
    add: ["admin"],
    edit: ["director"],
  },

  requests: {
    view: ["admin", "director"],
    add: ["admin"],
    edit: ["director"],
  },

  shelters: {
    view: ["admin", "director"],
    add: ["admin"],
    edit: ["director"],
  },

  employees: {
    view: ["director"],
    add: ["director"],
    edit: ["director"],
  },

  feeds: {
    view: ["admin", "director", "volunteer"],
    add: ["admin"],
    edit: ["director"],
  },

  suppliers: {
    view: ["director"],
    add: ["director"],
    edit: ["director"],
  },

  foodPurchases: {
    view: ["admin", "director"],
    add: ["admin"],
    edit: ["director"],
  },

  medicalCards: {
    view: ["admin", "director", "vet"],
    add: ["vet"],
    edit: ["vet"],
  },

  vaccinations: {
    view: ["admin", "director", "vet"],
    add: ["vet"],
    edit: ["vet"],
  },

  procedures: {
    view: ["admin", "director", "vet"],
    add: ["vet"],
    edit: ["vet"],
  },

  reports: {
    view: ["admin", "director"],
  },

  contracts: {
    view: ["admin", "director"],
    add: ["director"],
    edit: ["director"],
  },
};

export function can(role, entity, action) {
  return PERMISSIONS[entity]?.[action]?.includes(role) ?? false;
}