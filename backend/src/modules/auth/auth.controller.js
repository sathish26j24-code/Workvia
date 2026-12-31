export function createAuthController(authService) {
  return {
    register(req, res, next) {
      try {
        const data = authService.register(req.validated);
        res.status(201).json(data);
      } catch (err) {
        next(err);
      }
    },

    login(req, res, next) {
      try {
        const data = authService.login(req.validated);
        res.json(data);
      } catch (err) {
        next(err);
      }
    },

    logout(req, res, next) {
      try {
        authService.logout(req.user.tokenId);
        res.status(204).send();
      } catch (err) {
        next(err);
      }
    },

    me(req, res, next) {
      try {
        const user = authService.getProfile(req.user.id);
        res.json({ user });
      } catch (err) {
        next(err);
      }
    },

    users(_req, res, next) {
      try {
        const users = authService.listTeamMembers();
        res.json({ users });
      } catch (err) {
        next(err);
      }
    },

    forgotPassword(req, res, next) {
      try {
        const data = authService.requestPasswordReset(req.validated);
        res.json(data);
      } catch (err) {
        next(err);
      }
    },

    verifyResetCode(req, res, next) {
      try {
        const data = authService.verifyResetCode(req.validated);
        res.json(data);
      } catch (err) {
        next(err);
      }
    },

    resetPassword(req, res, next) {
      try {
        const data = authService.resetPassword(req.validated);
        res.json(data);
      } catch (err) {
        next(err);
      }
    },
  };
}
