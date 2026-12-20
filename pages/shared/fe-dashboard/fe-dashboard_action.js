// >>> initDashboard
function initDashboard(ctx) { return (
(ctx) => {
  ctx.declareSignal('EVAL_ACTIVE', {}, 'evaluation active from real evaluation field');
  ctx.declareSignal('EVAL_EXPIRED', {}, 'evaluation expired from real evaluation field');
  ctx.declareSignal('EVAL_UNKNOWN', {}, 'evaluation missing null unknown never fabricated');
  ctx.declareSignal('ORG_SWITCH_REQUESTED', { orgId: 'string' }, 'org switch requested with orgId');
  ctx.declareSignal('LOGOUT_REQUESTED', {}, 'logout requested');
  ctx.declareSignal('SESSION_EXPIRED', {}, 'session expired on 401');
  ctx.state.loading = false;
  ctx.state.ready = false;
  ctx.onSignal('SHELL_READY', '*', () => {
    if (ctx.state.ready) return;
    ctx.state.ready = true;
    ctx.callRef('loadDashboard');
  });
  ctx.on('change', 'org-select', (e) => ctx.callRef('handleOrgSwitch', e));
  ctx.on('click', 'logout-btn', () => ctx.callRef('handleLogout'));
  ctx.on('click', 'retry-btn', () => ctx.callRef('handleRetry'));
}
)(ctx); }
// <<< initDashboard

// >>> loadDashboard
function loadDashboard(ctx) { return (
(ctx) => {
  if (ctx.state.loading) return;
  ctx.state.loading = true;
  ctx.queryShape('fe-dashboard', 'setViewState', { state: 'loading' });
  ctx.queryShape('fe-dashboard', 'setPartialData', { visible: false });
  const health = ctx.bridgeData('health');
  const me = ctx.bridgeData('auth-me');
  const orgs = ctx.bridgeData('orgs-list');
  const fail = (r) => !r || r.ok === false || r.error;
  const statusOf = (r) => (r && r.status) || 0;
  if ([health, me, orgs].some((r) => statusOf(r) === 401)) {
    ctx.state.loading = false;
    ctx.queryShape('fe-dashboard', 'setViewState', { state: 'expired-session' });
    ctx.emit('SESSION_EXPIRED', {});
    return;
  }
  if ([health, me, orgs].some((r) => statusOf(r) === 403)) {
    ctx.state.loading = false;
    ctx.queryShape('fe-dashboard', 'setViewState', { state: 'permission' });
    return;
  }
  const failed = [fail(health), fail(me), fail(orgs)];
  const failCount = failed.filter(Boolean).length;
  if (failCount >= 1 && failCount < 3) {
    if (health && !fail(health)) ctx.queryShape('fe-dashboard', 'setHealth', { health: health.data });
    else ctx.queryShape('fe-dashboard', 'setHealth', { health: undefined });
    if (me && !fail(me)) ctx.queryShape('fe-dashboard', 'setCurrentUser', { user: me.data && me.data.user, org: me.data && me.data.org });
    else ctx.queryShape('fe-dashboard', 'setCurrentUser', { user: undefined, org: undefined });
    if (orgs && !fail(orgs)) ctx.queryShape('fe-dashboard', 'setOrgs', { orgs: orgs.data });
    ctx.queryShape('fe-dashboard', 'setPartialData', { visible: true });
    ctx.queryShape('fe-dashboard', 'setViewState', { state: 'partial-data' });
    ctx.state.loading = false;
    return;
  }
  if (failCount === 3) {
    ctx.state.loading = false;
    ctx.queryShape('fe-dashboard', 'setViewState', { state: 'error' });
    return;
  }
  ctx.queryShape('fe-dashboard', 'setHealth', { health: health && health.data });
  ctx.queryShape('fe-dashboard', 'setCurrentUser', { user: me && me.data && me.data.user, org: me && me.data && me.data.org });
  const list = (orgs && orgs.data) || [];
  ctx.queryShape('fe-dashboard', 'setOrgs', { orgs: list });
  if (!list || list.length === 0) {
    ctx.queryShape('fe-dashboard', 'setEvaluation', { status: 'unknown' });
    ctx.emit('EVAL_UNKNOWN', {});
    ctx.queryShape('fe-dashboard', 'setViewState', { state: 'empty' });
    ctx.state.loading = false;
    return;
  }
  const ev = (me && me.data && me.data.evaluation) || (health && health.data && health.data.evaluation);
  if (ev && ev.status === 'active') {
    ctx.queryShape('fe-dashboard', 'setEvaluation', { status: 'active', daysRemaining: ev.daysRemaining });
    ctx.emit('EVAL_ACTIVE', {});
  } else if (ev && ev.status === 'expired') {
    ctx.queryShape('fe-dashboard', 'setEvaluation', { status: 'expired' });
    ctx.emit('EVAL_EXPIRED', {});
  } else {
    ctx.queryShape('fe-dashboard', 'setEvaluation', { status: 'unknown' });
    ctx.emit('EVAL_UNKNOWN', {});
  }
  ctx.queryShape('fe-dashboard', 'setViewState', { state: 'ready' });
  ctx.state.loading = false;
}
)(ctx); }
// <<< loadDashboard

// >>> handleOrgSwitch
function handleOrgSwitch(ctx) { return (
(ctx, e) => {
  const orgId = e && (e.value || (e.detail && e.detail.value) || e.orgId);
  if (!orgId || typeof orgId !== 'string' || orgId.trim() === '') return;
  ctx.emit('ORG_SWITCH_REQUESTED', { orgId: orgId.trim() });
}
)(ctx); }
// <<< handleOrgSwitch

// >>> handleLogout
function handleLogout(ctx) { return (
(ctx) => {
  ctx.emit('LOGOUT_REQUESTED', {});
}
)(ctx); }
// <<< handleLogout

// >>> handleRetry
function handleRetry(ctx) { return (
(ctx) => {
  if (ctx.state.loading) return;
  ctx.callRef('loadDashboard');
}
)(ctx); }
// <<< handleRetry
