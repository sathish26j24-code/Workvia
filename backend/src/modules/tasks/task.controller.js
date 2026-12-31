export function createTaskController(taskService) {
  return {
    async list(req, res, next) {
      try {
        const tasks = await taskService.list({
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

    async getById(req, res, next) {
      try {
        const task = await taskService.getById(Number(req.params.id));
        res.json({ task });
      } catch (err) {
        next(err);
      }
    },

    async create(req, res, next) {
      try {
        const task = await taskService.create(req.user.id, req.validated);
        res.status(201).json({ task });
      } catch (err) {
        next(err);
      }
    },

    async update(req, res, next) {
      try {
        const task = await taskService.update(Number(req.params.id), req.validated);
        res.json({ task });
      } catch (err) {
        next(err);
      }
    },

    async remove(req, res, next) {
      try {
        await taskService.remove(Number(req.params.id));
        res.status(204).send();
      } catch (err) {
        next(err);
      }
    },

    async addComment(req, res, next) {
      try {
        const comment = await taskService.addComment(Number(req.params.id), req.user.id, req.validated.body);
        res.status(201).json({ comment });
      } catch (err) {
        next(err);
      }
    },
  };
}
