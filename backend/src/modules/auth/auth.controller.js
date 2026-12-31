export function createAuthController(authService) {
  return {
    async register(req, res, next) {
      try {
        const data = await authService.register(req.validated);
        res.status(201).json(data);
      } catch (err) {
        next(err);
      }
    },

    async login(req, res, next) {
      try {
        const data = await authService.login(req.validated);
        res.json(data);
      } catch (err) {
        next(err);
      }
    },

    async logout(req, res, next) {
      try {
        await authService.logout(req.user.tokenId);
        res.status(204).send();
      } catch (err) {
        next(err);
      }
    },

    async me(req, res, next) {
      try {
        const user = await authService.getProfile(req.user.id);
        res.json({ user });
      } catch (err) {
        next(err);
      }
    },

    async users(_req, res, next) {
      try {
        const users = await authService.listTeamMembers();
        res.json({ users });
      } catch (err) {
        next(err);
      }
    },

    async forgotPassword(req, res, next) {
      try {
        const data = await authService.requestPasswordReset(req.validated);
        res.json(data);
      } catch (err) {
        next(err);
      }
    },

    async verifyResetCode(req, res, next) {
      try {
        const data = await authService.verifyResetCode(req.validated);
        res.json(data);
      } catch (err) {
        next(err);
      }
    },

    async resetPassword(req, res, next) {
      try {
        const data = await authService.resetPassword(req.validated);
        res.json(data);
      } catch (err) {
        next(err);
      }
    },
  };
}
