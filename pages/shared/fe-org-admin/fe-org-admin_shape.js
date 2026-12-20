// >>> draw
function draw(ctx) { return (
function draw(ctx) {
  const root = ctx.html('div', 'fe-org-admin-root', {}, '');
  const styles = ctx.html('style', 'fe-org-admin-styles', {}, '.fe-org-admin{font-family:system-ui,sans-serif;color:#17202a;background:#fff;border:1px solid #d5dbe3;border-radius:12px;padding:20px;max-width:980px}.fe-org-admin h1{font-size:22px;margin:0 0 4px}.fe-org-admin h2{font-size:16px;margin:20px 0 8px}.fe-org-admin .muted{color:#667085;font-size:13px}.fe-org-admin table{width:100%;border-collapse:collapse;font-size:14px}.fe-org-admin th,.fe-org-admin td{border-bottom:1px solid #eaecf0;padding:8px;text-align:left}.fe-org-admin .badge{display:inline-block;padding:2px 8px;border-radius:999px;background:#eef2f7;font-size:12px;margin-right:4px}.fe-org-admin input,.fe-org-admin select,.fe-org-admin textarea{padding:8px;border:1px solid #d0d5dd;border-radius:8px;font:inherit}.fe-org-admin button{padding:8px 14px;border-radius:8px;border:1px solid #d0d5dd;background:#175cd3;color:#fff}.fe-org-admin .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.fe-org-admin .state{border:1px dashed #98a2b3;border-radius:10px;padding:16px;margin:12px 0;background:#f9fafb;display:none}.fe-org-admin ul{margin:0;padding-left:18px;font-size:13px}');
  root.appendChild(styles);
  const wrap = ctx.html('div', 'fe-org-admin-wrap', {'class': 'fe-org-admin'}, '');
  root.appendChild(wrap);
  const header = ctx.html('section', 'org-header', {}, '');
  header.innerHTML = '<h1>Organization Admin</h1><p class="muted">Workspace organization settings, members, roles and audit history. <span class="badge">Owner</span><span class="badge">Administrator</span><span class="badge">Engineer</span><span class="badge">Responder</span><span class="badge">Viewer</span></p>';
  wrap.appendChild(header);
  const members = ctx.html('section', 'members-table', {}, '');
  members.innerHTML = '<h2>Members</h2><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody><tr><td>Alex Owner</td><td>owner@example.com</td><td><span class="badge">Owner</span></td><td>Active</td></tr><tr><td>Sam Admin</td><td>admin@example.com</td><td><span class="badge">Administrator</span></td><td>Active</td></tr><tr><td>Erin Engineer</td><td>engineer@example.com</td><td><span class="badge">Engineer</span></td><td>Active</td></tr><tr><td>Rae Responder</td><td>responder@example.com</td><td><span class="badge">Responder</span></td><td>Invited</td></tr><tr><td>Vic Viewer</td><td>viewer@example.com</td><td><span class="badge">Viewer</span></td><td>Active</td></tr></tbody></table>';
  wrap.appendChild(members);
  const invite = ctx.html('section', 'invite-form', {}, '');
  invite.innerHTML = '<h2>Invite member</h2><div class="row"><input placeholder="Email address" aria-label="Email address"><select aria-label="Invite role"><option>Viewer</option><option>Responder</option><option>Engineer</option><option>Administrator</option><option>Owner</option></select><button type="button">Send invite</button></div><p class="muted">Role gating: only Owner / Administrator can invite; Viewer and Responder see this as a placeholder.</p>';
  wrap.appendChild(invite);
  const config = ctx.html('section', 'config-editor', {}, '');
  config.innerHTML = '<h2>Role &amp; configuration editor</h2><div class="row"><label>Default role <select><option>Viewer</option><option>Responder</option><option>Engineer</option><option>Administrator</option></select></label><label>Session timeout <input value="30m"></label></div><p><textarea rows="4" cols="70" aria-label="Organization configuration">Organization configuration placeholder — Owner / Administrator only.</textarea></p>';
  wrap.appendChild(config);
  const gateNote = ctx.html('p', 'role-gate-note', {'class': 'muted'}, 'Role gating placeholder: Viewer = read-only, Responder = respond only, Engineer = edit config, Administrator = manage members, Owner = full control.');
  config.appendChild(gateNote);
  const audit = ctx.html('section', 'audit-list', {}, '');
  audit.innerHTML = '<h2>Audit log</h2><p class="muted">Read-only, append-only — no edit or delete controls.</p><ul><li>2026-01-01 — Owner invited admin@example.com as Administrator</li><li>2026-01-02 — Administrator changed default role to Viewer</li><li>2026-01-03 — Engineer updated organization configuration</li></ul>';
  wrap.appendChild(audit);
  const stateEls = {};
  const stateText = {'loading': 'Loading organization…', 'empty': 'No members yet. Invite your first member.', 'error': 'Could not load organization data. Please retry.', 'permission': 'Permission required: Owner or Administrator access needed.', 'expired-session': 'Session expired. Please sign in again.', 'partial-data': 'Partial data: some sections could not be loaded.'};
  Object.keys(stateText).forEach(function(s) { const el = ctx.html('div', 'state-' + s, {'class': 'state'}, stateText[s]); wrap.appendChild(el); stateEls[s] = el; });
  ctx.expose('setViewState', function(state) { Object.keys(stateEls).forEach(function(k) { stateEls[k].style.display = (k === state) ? 'block' : 'none'; }); }, 'show loading/empty/error/permission/expired-session/partial-data state');
  ctx.expose('setRoleGate', function(role) { gateNote.textContent = 'Role gating placeholder for ' + (role || 'unknown') + ': controls shown only for permitted roles (Owner/Administrator/Engineer/Responder/Viewer).'; }, 'update role gating placeholder for current role');
  ctx.render('app-root');
}
)(ctx); }
// <<< draw
