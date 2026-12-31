export function createProjectController(projectService) {
  return {
    async list(req, res, next) {
      try {
        const projects = await projectService.list(req.query.workspaceId);
        res.json({ projects });
      } catch (err) {
        next(err);
      }
    },

    async create(req, res, next) {
      try {
        const project = await projectService.create(req.validated);
        res.status(201).json({ project });
      } catch (err) {
        next(err);
      }
    },

    async update(req, res, next) {
      try {
        const project = await projectService.update(Number(req.params.id), req.validated);
        res.json({ project });
      } catch (err) {
        next(err);
      }
    },

    async remove(req, res, next) {
      try {
        await projectService.remove(Number(req.params.id));
        res.status(204).send();
      } catch (err) {
        next(err);
      }
    },
  };
}
