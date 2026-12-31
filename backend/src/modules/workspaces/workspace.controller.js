export function createWorkspaceController(workspaceService) {
  return {
    list(req, res, next) {
      try {
        const workspaces = workspaceService.listForUser(req.user.id);
        res.json({ workspaces });
      } catch (err) {
        next(err);
      }
    },

    create(req, res, next) {
      try {
        const workspace = workspaceService.create(req.user.id, req.validated);
        res.status(201).json({ workspace });
      } catch (err) {
        next(err);
      }
    },
  };
}
