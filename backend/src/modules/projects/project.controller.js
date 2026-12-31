export function createProjectController(projectService) {
  return {
    list(req, res, next) {
      try {
        const projects = projectService.list(req.query.workspaceId);
        res.json({ projects });
      } catch (err) {
        next(err);
      }
    },

    create(req, res, next) {
      try {
        const project = projectService.create(req.validated);
        res.status(201).json({ project });
      } catch (err) {
        next(err);
      }
    },

    update(req, res, next) {
      try {
        const project = projectService.update(Number(req.params.id), req.validated);
        res.json({ project });
      } catch (err) {
        next(err);
      }
    },

    remove(req, res, next) {
      try {
        projectService.remove(Number(req.params.id));
        res.status(204).send();
      } catch (err) {
        next(err);
      }
    },
  };
}
