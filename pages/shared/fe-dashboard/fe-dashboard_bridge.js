// >>> wire
function wire(ctx) { return (
function wire(ctx) { return (
(ctx) => { ctx.endpoint('healthApi','/api/health',{},'dashboard-health',{method:'GET'}); ctx.endpoint('meApi','/api/auth/me',{},'dashboard-auth-me',{method:'GET'}); ctx.endpoint('orgsApi','/api/orgs',{},'dashboard-orgs-list',{method:'GET'}); ctx.route('SHELL_READY','healthApi'); ctx.route('SHELL_READY','meApi'); ctx.route('SHELL_READY','orgsApi'); ctx.route('EVAL_ACTIVE','fe-dashboard.setEvaluation'); ctx.route('EVAL_EXPIRED','fe-dashboard.setEvaluation'); ctx.route('EVAL_UNKNOWN','fe-dashboard.setEvaluation'); ctx.route('SESSION_EXPIRED','fe-dashboard.setViewState'); ctx.validate('evaluation.status must be active|expired|unknown from real field only'); ctx.validate('daysRemaining passthrough only if number, never fabricate'); ctx.validate('memberCount passthrough only if number, missing renders Unknown'); ctx.declareFlow('dashboardReconcile',['healthApi->fe-dashboard.setHealth','healthApi->fe-dashboard.setEvaluation','meApi->fe-dashboard.setCurrentUser','meApi->fe-dashboard.setEvaluation','orgsApi->fe-dashboard.setOrgs','reconcile->fe-dashboard.setViewState','reconcile->fe-dashboard.setPartialData']); }
)(ctx); }
)(ctx); }
// <<< wire
