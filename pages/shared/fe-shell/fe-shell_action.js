// >>> wireNavigation
function wireNavigation(ctx) { return (
function wireNavigation(ctx) { return (
(ctx) => { ctx.declareSignal('SHELL_READY', {activeRoute: 'string'}, 'shell ready with active route'); ctx.on('click', 'nav-link', (p) => { const route = (p && p.route) ? p.route : 'unknown'; ctx.emit('SHELL_READY', {activeRoute: route}); }); }
)(ctx); }
)(ctx); }
// <<< wireNavigation

// >>> wireSession
function wireSession(ctx) { return (
function wireSession(ctx) { return (
(ctx) => { ctx.declareSignal('LOGOUT_REQUESTED', {reason: 'string'}, 'logout requested'); ctx.declareSignal('SESSION_EXPIRED', {reason: 'string'}, 'expired-session-401 flow'); ctx.on('click', 'logout-btn', () => { ctx.emit('LOGOUT_REQUESTED', {reason: 'user-initiated'}); }); ctx.on('api-error:401', 'shell', () => { ctx.emit('SESSION_EXPIRED', {reason: 'expired-session-401'}); }); ctx.on('auth-me:unauthenticated', 'shell', () => { ctx.emit('SESSION_EXPIRED', {reason: 'expired-session-401'}); }); }
)(ctx); }
)(ctx); }
// <<< wireSession

// >>> wireOrgSwitcher
function wireOrgSwitcher(ctx) { return (
function wireOrgSwitcher(ctx) { return (
(ctx) => { ctx.declareSignal('ORG_SWITCH_REQUESTED', {orgId: 'string'}, 'org switch requested'); ctx.on('click', 'org-option', (p) => { if (!p || !p.orgId) { return; } ctx.emit('ORG_SWITCH_REQUESTED', {orgId: p.orgId}); }); }
)(ctx); }
)(ctx); }
// <<< wireOrgSwitcher

// >>> wireEvalBanner
function wireEvalBanner(ctx) { return (
function wireEvalBanner(ctx) { return (
(ctx) => { ctx.declareSignal('EVAL_UNKNOWN', {source: 'string'}, 'evaluation period unknown from real data'); ctx.declareSignal('EVAL_ACTIVE', {daysRemaining: 'number', source: 'string'}, 'evaluation active with real days remaining'); ctx.declareSignal('EVAL_EXPIRED', {source: 'string'}, 'evaluation expired from real flag'); const handle = (p, source) => { const e = p && p.evaluation ? p.evaluation : null; if (!e) { ctx.emit('EVAL_UNKNOWN', {source: source}); return; } if (e.expired) { ctx.emit('EVAL_EXPIRED', {source: source}); return; } const d = e.days_remaining; if (typeof d !== 'number' || !isFinite(d)) { ctx.emit('EVAL_UNKNOWN', {source: source}); return; } ctx.emit('EVAL_ACTIVE', {daysRemaining: d, source: source}); }; ctx.on('health:resolved', 'shell', (p) => handle(p, 'health')); ctx.on('auth-me:resolved', 'shell', (p) => handle(p, 'auth-me')); }
)(ctx); }
)(ctx); }
// <<< wireEvalBanner

// >>> wireShellSignals
function wireShellSignals(ctx) { return (
function wireShellSignals(ctx) { return (
function wireShellSignals(ctx) { return (
(ctx) => { ctx.declareSignal('SHELL_READY', {activeRoute: 'string'}, 'shell ready with active route'); ctx.declareSignal('ORG_SWITCH_REQUESTED', {orgId: 'string'}, 'org switch requested'); ctx.declareSignal('LOGOUT_REQUESTED', {reason: 'string'}, 'logout requested'); ctx.declareSignal('SESSION_EXPIRED', {reason: 'string'}, 'expired-session-401 flow'); ctx.declareSignal('EVAL_UNKNOWN', {source: 'string'}, 'evaluation period unknown from real data'); ctx.declareSignal('EVAL_ACTIVE', {daysRemaining: 'number', source: 'string'}, 'evaluation active with real days remaining'); ctx.declareSignal('EVAL_EXPIRED', {source: 'string'}, 'evaluation expired from real flag'); ctx.declareSignal('SHELL_INITIALIZED', {routeId: 'string', params: 'object', session: 'string', now_iso: 'string'}, 'shell initialized with route id params session and timestamp'); const handleEval = (p, source) => { const e = p && p.evaluation ? p.evaluation : null; if (!e) { ctx.emit('EVAL_UNKNOWN', {source: source}); return; } if (e.expired) { ctx.emit('EVAL_EXPIRED', {source: source}); return; } const d = e.days_remaining; if (typeof d !== 'number' || !isFinite(d)) { ctx.emit('EVAL_UNKNOWN', {source: source}); return; } ctx.emit('EVAL_ACTIVE', {daysRemaining: d, source: source}); }; ctx.on('click', 'nav-link', (p) => { const route = (p && p.route) ? p.route : 'unknown'; ctx.emit('SHELL_READY', {activeRoute: route}); }); ctx.on('click', 'org-option', (p) => { if (!p || !p.orgId) { return; } ctx.emit('ORG_SWITCH_REQUESTED', {orgId: p.orgId}); }); ctx.on('click', 'logout-btn', () => { ctx.emit('LOGOUT_REQUESTED', {reason: 'user-initiated'}); }); ctx.on('api-error:401', 'shell', () => { ctx.emit('SESSION_EXPIRED', {reason: 'expired-session-401'}); }); ctx.on('auth-me:unauthenticated', 'shell', () => { ctx.emit('SESSION_EXPIRED', {reason: 'expired-session-401'}); }); ctx.on('shell:init', 'shell', (p) => { if (!p || !p.route_id) { return; } const params = p.params === undefined ? {} : p.params; ctx.emit('SHELL_INITIALIZED', {routeId: p.route_id, params: params, session: 'cookie-only', now_iso: new Date().toISOString()}); }); ctx.on('health:resolved', 'shell', (p) => handleEval(p, 'health')); ctx.on('auth-me:resolved', 'shell', (p) => handleEval(p, 'auth-me')); }(ctx);
)(ctx); }
)(ctx); }
)(ctx); }
// <<< wireShellSignals
