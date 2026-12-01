// The API makes the real decision; these only choose which buttons to show,
// and mirror server/src/utils/ownership.js.

/** Whether `user` wrote `resource` (a post or comment with a populated author) */
export const isOwner = (resource, user) =>
  Boolean(user) && Boolean(resource?.author) && resource.author._id === user._id;

/** Whether `user` may edit or delete `resource`: its author or an admin */
export const canManage = (resource, user) => user?.role === 'admin' || isOwner(resource, user);
