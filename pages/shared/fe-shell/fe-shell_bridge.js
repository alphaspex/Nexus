// >>> wire
function wire(ctx) { return (
function wire(ctx) { return (
(ctx) => { ctx.endpoint('healthApi','/api/health',{status:'string'},'shell-health',{method:'GET'}); ctx.endpoint('authMeApi','/api/auth/me',{userId:'string'},'shell-auth-me',{method:'GET'}); ctx.endpoint('orgsListApi','/api/orgs',{orgs:'array'},'shell-orgs-list',{method:'GET'}); ctx.endpoint('orgsSwitchApi','/api/orgs/:orgId/switch',{},'orgs-switch'); ctx.endpoint('orgsCreateApi','/api/orgs',{name:'string'},'orgs-create'); ctx.endpoint('logoutApi','/api/auth/logout',{ok:'string'},'auth-logout'); ctx.route('SHELL_READY','healthApi'); ctx.route('ORG_SWITCH_REQUESTED','orgsSwitchApi'); ctx.route('LOGOUT_REQUESTED','logoutApi'); ctx.validate({signal:'ORG_SWITCH_REQUESTED',field:'orgId',type:'string',minLength:1}); ctx.validate({signal:'SHELL_READY',field:'activeRoute',type:'string',pattern:'^/'}); ctx.declareFlow('shellInit',['healthApi','authMeApi','orgsListApi']); ctx.declareFlow('expiredSession401',[{on401:'healthApi',emit:'SESSION_EXPIRED'},{on401:'authMeApi',emit:'SESSION_EXPIRED'},{on401:'orgsListApi',emit:'SESSION_EXPIRED'},{on401:'orgsSwitchApi',emit:'SESSION_EXPIRED'},{on401:'logoutApi',emit:'SESSION_EXPIRED'}]); }
)(ctx); }
)(ctx); }
// <<< wire
