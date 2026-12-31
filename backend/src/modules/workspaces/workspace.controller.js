export function createWorkspaceController(workspaceService) {
  return {
    async list(req, res, next) {
      try {
        const workspaces = await workspaceService.listForUser(req.user.id);
        res.json({ workspaces });
      } catch (err) {
        next(err);
      }
    },

    async create(req, res, next) {
      try {
        const workspace = await workspaceService.create(req.user.id, req.validated);
        res.status(201).json({ workspace });
      } catch (err) {
        next(err);
      }
    },
  };
}
