// >>> init
function init(ctx) { return (
function init(ctx) { return (
function init(ctx) { return (
function init(ctx) { return (
function init(ctx) { return (
(ctx) => { ctx.declareSignal('ORG_SLICE_LOAD',{orgId:'string'},'request org slice load'); ctx.declareSignal('MEMBERS_SLICE_LOAD',{orgId:'string'},'request members slice load'); ctx.declareSignal('CONFIG_SLICE_LOAD',{orgId:'string'},'request config slice load'); ctx.declareSignal('AUDIT_SLICE_LOAD',{orgId:'string'},'request readonly audit slice load'); ctx.declareSignal('MEMBERS_INVITE',{orgId:'string',email:'string',role:'string'},'invite member with allowlisted role'); ctx.declareSignal('MEMBERS_UPDATE_ROLE',{orgId:'string',memberId:'string',role:'string'},'update member role'); ctx.declareSignal('MEMBERS_REMOVE',{orgId:'string',memberId:'string'},'remove member'); ctx.declareSignal('CONFIG_PATCH',{orgId:'string',keys:'string'},'patch config prefixed keys only JSON string'); ctx.declareSignal('SLICE_FAILED',{slice:'string',status:'string'},'slice failure with slice and status for reconciler'); ctx.declareSignal('SLICE_READY',{slice:'string',status:'string'},'slice ready for reconciler'); ctx.on('load','org-admin-loader',() => ctx.call('loadSlices')); ctx.on('submit','invite-form',(e) => ctx.call('inviteMember',e)); ctx.on('change','role-select',(e) => ctx.call('updateMemberRole',e)); ctx.on('confirm','remove-confirm',(e) => ctx.call('removeMember',e)); ctx.on('submit','config-form',(e) => ctx.call('patchConfig',e)); ctx.on('click','audit-refresh',() => ctx.call('refreshAudit')); ctx.call('applyRoleGate'); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
// <<< init

// >>> loadSlices
function loadSlices(ctx) { return (
function loadSlices(ctx) { return (
function loadSlices(ctx) { return (
function loadSlices(ctx) { return (
function loadSlices(ctx) { return (
(ctx, evt) => { ctx.declareSignal('ORG_SLICE_LOAD',{orgId:'string'},'request org slice load'); ctx.declareSignal('MEMBERS_SLICE_LOAD',{orgId:'string'},'request members slice load'); ctx.declareSignal('CONFIG_SLICE_LOAD',{orgId:'string'},'request config slice load'); ctx.declareSignal('AUDIT_SLICE_LOAD',{orgId:'string'},'request readonly audit slice load'); const orgId = evt && evt.orgId ? String(evt.orgId) : 'current'; ctx.queryShape('fe-org-admin','setViewState',{state:'loading'}); ctx.emit('ORG_SLICE_LOAD',{orgId:orgId}); ctx.emit('MEMBERS_SLICE_LOAD',{orgId:orgId}); ctx.emit('CONFIG_SLICE_LOAD',{orgId:orgId}); ctx.emit('AUDIT_SLICE_LOAD',{orgId:orgId}); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
// <<< loadSlices

// >>> inviteMember
function inviteMember(ctx) { return (
function inviteMember(ctx) { return (
function inviteMember(ctx) { return (
function inviteMember(ctx) { return (
function inviteMember(ctx) { return (
(ctx, evt) => { ctx.declareSignal('MEMBERS_INVITE',{orgId:'string',email:'string',role:'string'},'invite member with allowlisted role'); const orgId = evt && evt.orgId ? String(evt.orgId) : 'current'; const email = evt && evt.email ? String(evt.email) : ''; const role = evt && evt.role ? String(evt.role) : ''; const allowed = ['Owner','Administrator','Engineer','Responder','Viewer']; if(!email || email.indexOf('@') < 0 || allowed.indexOf(role) < 0) { ctx.queryShape('fe-org-admin','setViewState',{state:'error',reason:'validation'}); return; } ctx.emit('MEMBERS_INVITE',{orgId:orgId,email:email,role:role}); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
// <<< inviteMember

// >>> updateMemberRole
function updateMemberRole(ctx) { return (
function updateMemberRole(ctx) { return (
function updateMemberRole(ctx) { return (
function updateMemberRole(ctx) { return (
function updateMemberRole(ctx) { return (
(ctx, evt) => { ctx.declareSignal('MEMBERS_UPDATE_ROLE',{orgId:'string',memberId:'string',role:'string'},'update member role'); const allowed = ['Owner','Administrator','Engineer','Responder','Viewer']; const role = evt && evt.role ? String(evt.role) : ''; const memberId = evt && evt.memberId ? String(evt.memberId) : ''; const orgId = evt && evt.orgId ? String(evt.orgId) : 'current'; if(!memberId || allowed.indexOf(role) < 0) { ctx.queryShape('fe-org-admin','setViewState',{state:'error',reason:'validation'}); return; } ctx.emit('MEMBERS_UPDATE_ROLE',{orgId:orgId,memberId:memberId,role:role}); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
// <<< updateMemberRole

// >>> removeMember
function removeMember(ctx) { return (
function removeMember(ctx) { return (
function removeMember(ctx) { return (
function removeMember(ctx) { return (
function removeMember(ctx) { return (
(ctx, evt) => { ctx.declareSignal('MEMBERS_REMOVE',{orgId:'string',memberId:'string'},'remove member'); const memberId = evt && evt.memberId ? String(evt.memberId) : ''; const orgId = evt && evt.orgId ? String(evt.orgId) : 'current'; if(!memberId) { ctx.queryShape('fe-org-admin','setViewState',{state:'error',reason:'validation'}); return; } ctx.emit('MEMBERS_REMOVE',{orgId:orgId,memberId:memberId}); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
// <<< removeMember

// >>> patchConfig
function patchConfig(ctx) { return (
function patchConfig(ctx) { return (
function patchConfig(ctx) { return (
function patchConfig(ctx) { return (
function patchConfig(ctx) { return (
(ctx, evt) => { ctx.declareSignal('CONFIG_PATCH',{orgId:'string',keys:'string'},'patch config prefixed keys only JSON string'); const orgId = evt && evt.orgId ? String(evt.orgId) : 'current'; const raw = evt && evt.keys ? String(evt.keys) : '{}'; let obj = {}; try { obj = JSON.parse(raw); } catch(e) { ctx.queryShape('fe-org-admin','setViewState',{state:'error',reason:'validation'}); return; } const out = {}; const names = Object.keys(obj); for(let i=0;i<names.length;i++){ const k = names[i]; if(k.indexOf('srv_') === 0 || k.indexOf('core_') === 0) { out[k] = obj[k]; } } const keys = Object.keys(out); if(keys.length === 0) { ctx.queryShape('fe-org-admin','setViewState',{state:'error',reason:'validation'}); return; } ctx.emit('CONFIG_PATCH',{orgId:orgId,keys:JSON.stringify(out)}); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
// <<< patchConfig

// >>> refreshAudit
function refreshAudit(ctx) { return (
function refreshAudit(ctx) { return (
function refreshAudit(ctx) { return (
function refreshAudit(ctx) { return (
function refreshAudit(ctx) { return (
(ctx, evt) => { ctx.declareSignal('AUDIT_SLICE_LOAD',{orgId:'string'},'request readonly audit slice load'); const orgId = evt && evt.orgId ? String(evt.orgId) : 'current'; ctx.emit('AUDIT_SLICE_LOAD',{orgId:orgId}); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
// <<< refreshAudit

// >>> reconcileSlices
function reconcileSlices(ctx) { return (
function reconcileSlices(ctx) { return (
function reconcileSlices(ctx) { return (
function reconcileSlices(ctx) { return (
function reconcileSlices(ctx) { return (
(ctx, res) => { const r = res || {}; const statuses = [r.orgStatus, r.membersStatus, r.configStatus, r.auditStatus]; let has401 = false; let has403 = false; let has409or422 = false; let ok = 0; let empty = 0; let fail = 0; for(let i=0;i<statuses.length;i++){ const s = String(statuses[i] || 'unknown'); if(s === '401') { has401 = true; } if(s === '403') { has403 = true; } if(s === '409' || s === '422') { has409or422 = true; } if(s === '200') { ok++; } if(s === 'empty') { empty++; } if(s === 'failed' || s === '500') { fail++; } } if(has401) { ctx.queryShape('fe-org-admin','setViewState',{state:'expired-session'}); return; } if(has403) { ctx.queryShape('fe-org-admin','setViewState',{state:'permission'}); return; } if(has409or422) { ctx.queryShape('fe-org-admin','setViewState',{state:'error',reason:'conflict-or-validation'}); return; } if(empty === 4) { ctx.queryShape('fe-org-admin','setViewState',{state:'empty'}); return; } if(ok > 0 && (fail > 0 || empty > 0)) { ctx.queryShape('fe-org-admin','setViewState',{state:'partial-data'}); return; } if(fail > 0 && ok === 0) { ctx.queryShape('fe-org-admin','setViewState',{state:'error'}); return; } ctx.queryShape('fe-org-admin','setViewState',{state:'ready'}); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
// <<< reconcileSlices

// >>> applyRoleGate
function applyRoleGate(ctx) { return (
function applyRoleGate(ctx) { return (
function applyRoleGate(ctx) { return (
function applyRoleGate(ctx) { return (
function applyRoleGate(ctx) { return (
(ctx, evt) => { const role = (evt && evt.role) ? String(evt.role) : 'Viewer'; ctx.queryShape('fe-org-admin','setRoleGate',{role:role}); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
)(ctx); }
// <<< applyRoleGate
