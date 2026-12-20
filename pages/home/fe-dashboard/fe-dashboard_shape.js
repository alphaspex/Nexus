// >>> draw
function draw(ctx) { return (
(ctx) => {
  const root = ctx.html('div','fe-dashboard',{style:'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#17202a;background:#f6f8fa;min-height:100%;padding:20px;box-sizing:border-box;'});
  const header = ctx.html('div','fe-dashboard-header',{style:'background:#fff;border:1px solid #d8dee4;border-radius:10px;padding:16px 18px;margin-bottom:14px;'});
  const title = ctx.html('h1','fe-dashboard-title',{style:'font-size:22px;margin:0 0 6px 0;font-weight:650;'},'Dashboard');
  const userLine = ctx.html('div','fe-current-user',{style:'font-size:14px;color:#57606a;'},'Current user: Unknown');
  const orgLine = ctx.html('div','fe-current-org',{style:'font-size:14px;color:#57606a;margin-top:2px;'},'Current organization: Unknown');
  header.appendChild(title); header.appendChild(userLine); header.appendChild(orgLine);
  const stateBanner = ctx.html('div','fe-state-banner',{style:'display:none;border-radius:10px;padding:12px 16px;margin-bottom:14px;font-size:14px;border:1px solid #d8dee4;background:#fff;'},'');
  const healthSection = ctx.html('section','fe-health-section',{style:'background:#fff;border:1px solid #d8dee4;border-radius:10px;padding:16px 18px;margin-bottom:14px;'});
  const healthTitle = ctx.html('h2','fe-health-title',{style:'font-size:16px;margin:0 0 8px 0;'},'Health status');
  const healthStatus = ctx.html('div','fe-health-status',{style:'font-size:14px;'},'Status: Unknown');
  const dbStatus = ctx.html('div','fe-database-status',{style:'font-size:14px;color:#57606a;margin-top:4px;'},'Database: Unknown');
  healthSection.appendChild(healthTitle); healthSection.appendChild(healthStatus); healthSection.appendChild(dbStatus);
  const evalBanner = ctx.html('div','fe-evaluation-banner',{style:'border-radius:10px;padding:14px 18px;margin-bottom:14px;font-size:14px;border:1px solid #d8dee4;background:#fff8c5;'});
  const evalTitle = ctx.html('div','fe-evaluation-title',{style:'font-weight:650;margin-bottom:4px;'},'Evaluation: Unknown');
  const evalDetail = ctx.html('div','fe-evaluation-detail',{style:'color:#57606a;'},'Evaluation period not provided.');
  evalBanner.appendChild(evalTitle); evalBanner.appendChild(evalDetail);
  const orgsSection = ctx.html('section','fe-orgs-section',{style:'background:#fff;border:1px solid #d8dee4;border-radius:10px;padding:16px 18px;'});
  const orgsTitle = ctx.html('h2','fe-orgs-title',{style:'font-size:16px;margin:0 0 8px 0;'},'Organizations');
  const orgsList = ctx.html('div','fe-orgs-list',{style:'font-size:14px;color:#57606a;'},'No organizations loaded.');
  orgsSection.appendChild(orgsTitle); orgsSection.appendChild(orgsList);
  root.appendChild(header); root.appendChild(stateBanner); root.appendChild(healthSection); root.appendChild(evalBanner); root.appendChild(orgsSection);
  function showState(kind, message) {
    const msgs = {loading:'Loading dashboard…', empty:'No data available yet.', error:'Something went wrong loading the dashboard.', permission:'You do not have permission to view this dashboard.', 'expired-session':'Your session has expired. Please sign in again.', 'partial-data':'Some dashboard data is unavailable. Showing what is known.'};
    const text = (message !== undefined && message !== null && message !== '') ? String(message) : (msgs[kind] || '');
    if (!kind || kind === 'ready' || kind === 'ok') { stateBanner.style.display = 'none'; stateBanner.textContent = ''; return; }
    stateBanner.style.display = 'block'; stateBanner.textContent = text;
    if (kind === 'error' || kind === 'expired-session' || kind === 'permission') { stateBanner.style.background = '#ffebe9'; stateBanner.style.borderColor = '#ff8182'; stateBanner.style.color = '#82071e'; }
    else if (kind === 'partial-data') { stateBanner.style.background = '#fff8c5'; stateBanner.style.borderColor = '#d4a72c'; stateBanner.style.color = '#57606a'; }
    else { stateBanner.style.background = '#ddf4ff'; stateBanner.style.borderColor = '#54aeff'; stateBanner.style.color = '#17202a'; }
    if (kind === 'loading') { healthStatus.textContent = 'Status: Loading…'; dbStatus.textContent = 'Database: Loading…'; evalTitle.textContent = 'Evaluation: Loading…'; evalDetail.textContent = 'Loading evaluation status…'; }
    if (kind === 'empty') { orgsList.textContent = 'No organizations found.'; }
  }
  ctx.expose('setViewState', (state, message) => { showState(state, message); }, 'Set dashboard view state: loading, empty, error, permission, expired-session, partial-data, or ready');
  ctx.expose('setHealth', (data) => { const d = data || {}; const s = (d.status !== undefined && d.status !== null && d.status !== '') ? String(d.status) : 'Unknown'; const db = (d.databaseStatus !== undefined && d.databaseStatus !== null && d.databaseStatus !== '') ? String(d.databaseStatus) : ((d.database !== undefined && d.database !== null && d.database !== '') ? String(d.database) : 'Unknown'); healthStatus.textContent = 'Status: ' + s; dbStatus.textContent = 'Database: ' + db; }, 'Set health and database status; missing values render Unknown');
  ctx.expose('setEvaluation', (data) => { const d = data || {}; const st = (d.status !== undefined && d.status !== null && d.status !== '') ? String(d.status).toLowerCase() : 'unknown'; const hasDays = (d.daysRemaining !== undefined && d.daysRemaining !== null && d.daysRemaining !== ''); if (st === 'active') { evalBanner.style.background = '#dafbe1'; evalBanner.style.borderColor = '#4ac26b'; evalTitle.textContent = 'Evaluation: Active'; evalDetail.textContent = hasDays ? ('Days remaining: ' + String(d.daysRemaining)) : 'Evaluation is active. Days remaining not provided.'; } else if (st === 'expired') { evalBanner.style.background = '#ffebe9'; evalBanner.style.borderColor = '#ff8182'; evalTitle.textContent = 'Evaluation: Expired'; evalDetail.textContent = hasDays ? ('Days remaining: ' + String(d.daysRemaining)) : 'Evaluation has expired. Days remaining not provided.'; } else { evalBanner.style.background = '#fff8c5'; evalBanner.style.borderColor = '#d4a72c'; evalTitle.textContent = 'Evaluation: Unknown'; evalDetail.textContent = hasDays ? ('Days remaining: ' + String(d.daysRemaining)) : 'Evaluation period not provided.'; } }, 'Set evaluation banner active/expired/unknown; never fabricates daysRemaining');
  ctx.expose('setCurrentUser', (data) => { const d = data || {}; const name = (d.name !== undefined && d.name !== null && d.name !== '') ? String(d.name) : ((d.email !== undefined && d.email !== null && d.email !== '') ? String(d.email) : 'Unknown'); const org = (d.orgName !== undefined && d.orgName !== null && d.orgName !== '') ? String(d.orgName) : ((d.organization !== undefined && d.organization !== null && d.organization !== '') ? String(d.organization) : 'Unknown'); userLine.textContent = 'Current user: ' + name; orgLine.textContent = 'Current organization: ' + org; }, 'Set current user and organization header; missing values render Unknown');
  ctx.expose('setOrgs', (orgs) => { orgsList.innerHTML = ''; if (!orgs || !Array.isArray(orgs) || orgs.length === 0) { orgsList.textContent = 'No organizations found.'; return; } orgs.forEach((o) => { const item = document.createElement('div'); item.style.cssText = 'display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-top:1px solid #eaeef2;'; const left = document.createElement('span'); left.style.cssText = 'font-weight:600;color:#17202a;'; left.textContent = (o && o.name !== undefined && o.name !== null && o.name !== '') ? String(o.name) : 'Unknown organization'; const right = document.createElement('span'); right.style.cssText = 'color:#57606a;white-space:nowrap;'; const mc = (o && o.memberCount !== undefined && o.memberCount !== null && o.memberCount !== '') ? String(o.memberCount) : 'Unknown'; right.textContent = 'Members: ' + mc; item.appendChild(left); item.appendChild(right); orgsList.appendChild(item); }); }, 'Set organizations list with memberCount; missing memberCount renders Unknown');
  ctx.expose('setPartialData', (hasPartial, message) => { if (hasPartial) { showState('partial-data', message); } else { showState('ready'); } }, 'Show or hide partial-data banner');
  showState('loading');
  ctx.render('app-root');
}
)(ctx); }
// <<< draw
