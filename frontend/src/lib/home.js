// Where to go after logging in: the page the visitor wanted, else the home for their role
export const afterLogin = (user, from) => from || { owner: '/partner', admin: '/control' }[user.role] || '/';
