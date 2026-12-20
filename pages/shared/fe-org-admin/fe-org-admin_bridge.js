// >>> wire
function wire(ctx) { return (
function wire(ctx) {
  ctx.endpoint('authMe','/api/auth/me',{},'auth-me',{method:'GET'});
  ctx.endpoint('orgsGet','/api/orgs/:orgId',{},'orgs-get',{method:'GET'});
  ctx.endpoint('membersList','/api/orgs/:orgId/members',{},'members-list',{method:'GET'});
  ctx.endpoint('membersCreate','/api/orgs/:orgId/members',{email:'string',name:'string',role:'string'},'members-create',{method:'POST'});
  ctx.endpoint('membersUpdateRole','/api/orgs/:orgId/members/:userId',{role:'string'},'members-update-role',{method:'PATCH'});
  ctx.endpoint('membersRemove','/api/orgs/:orgId/members/:userId',{},'members-remove',{method:'DELETE'});
  ctx.endpoint('configGet','/api/orgs/:orgId/config',{},'config-get',{method:'GET'});
  ctx.endpoint('configPatch','/api/orgs/:orgId/config',{CONFIG_PATCH:'string'},'config-patch',{method:'PATCH'});
  ctx.endpoint('auditList','/api/orgs/:orgId/audit',{},'audit-list',{method:'GET'});
  ctx.route('SHELL_READY','authMe');
  ctx.route('ORG_SWITCH_REQUESTED','orgsGet');
  ctx.route('SESSION_EXPIRED','fe-org-admin.setViewState');
  ctx.route('EVAL_EXPIRED','fe-org-admin.setViewState');
  ctx.route('LOGOUT_REQUESTED','fe-org-admin.setViewState');
  ctx.route('ORG_SLICE_LOAD','orgsGet');
  ctx.route('MEMBERS_SLICE_LOAD','membersList');
  ctx.route('CONFIG_SLICE_LOAD','configGet');
  ctx.route('AUDIT_SLICE_LOAD','auditList');
  ctx.route('MEMBERS_INVITE','membersCreate');
  ctx.route('MEMBERS_UPDATE_ROLE','membersUpdateRole');
  ctx.route('MEMBERS_REMOVE','membersRemove');
  ctx.route('CONFIG_PATCH','configPatch');
  ctx.route('SLICE_FAILED','fe-org-admin.setViewState');
  ctx.route('SLICE_READY','fe-org-admin.setViewState');
  ctx.validate({endpoint:'membersCreate',field:'email',rule:'required|email'});
  ctx.validate({endpoint:'membersCreate',field:'name',rule:'optional'});
  ctx.validate({endpoint:'membersCreate',field:'role',rule:'required|in:Owner,Administrator,Engineer,Responder,Viewer'});
  ctx.validate({endpoint:'membersUpdateRole',field:'role',rule:'required|in:Owner,Administrator,Engineer,Responder,Viewer'});
  ctx.validate({endpoint:'configPatch',field:'keys',rule:'prefixed-keys-only|full-config-expected'});
  ctx.declareFlow({name:'orgAdminLoad',steps:['authMe','orgsGet','membersList','configGet','auditList','setRoleGate','setViewState:ready'],comment:'Load current user then org-scoped data using :orgId path param only; 401 expired-session, 403 permission via setViewState, never fabricate data'});
  ctx.declareFlow({name:'memberMutations',steps:['membersCreate','membersUpdateRole','membersRemove','membersList'],comment:'Create/update/remove members; membersUpdateRole 409 conflict distinct from membersRemove 422, surface 403 permission honestly, refresh list on success'});
  ctx.declareFlow({name:'configPatchFlow',steps:['configPatch','configGet'],comment:'PATCH sends srv_/core_ prefixed keys only to /api/orgs/:orgId/config (orgId path-param only) and expects full config back'});
}
)(ctx); }
// <<< wire
