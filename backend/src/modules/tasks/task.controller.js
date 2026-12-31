export function createTaskController(taskService) {
  return {
    list(req, res, next) {
      try {
        const tasks = taskService.list({
          projectId: req.query.projectId,
          status: req.query.status,
          priority: req.query.priority,
          search: req.query.search,
        });
        res.json({ tasks });
      } catch (err) {
        next(err);
      }
    },

    getById(req, res, next) {
      try {
        const task = taskService.getById(Number(req.params.id));
        res.json({ task });
      } catch (err) {
        next(err);
      }
    },

    create(req, res, next) {
      try {
        const task = taskService.create(req.user.id, req.validated);
        res.status(201).json({ task });
      } catch (err) {
        next(err);
      }
    },

    update(req, res, next) {
      try {
        const task = taskService.update(Number(req.params.id), req.validated);
        res.json({ task });
      } catch (err) {
        next(err);
      }
    },

    remove(req, res, next) {
      try {
        taskService.remove(Number(req.params.id));
        res.status(204).send();
      } catch (err) {
        next(err);
      }
    },

    addComment(req, res, next) {
      try {
        const comment = taskService.addComment(Number(req.params.id), req.user.id, req.validated.body);
        res.status(201).json({ comment });
      } catch (err) {
        next(err);
      }
    },
  };
}
