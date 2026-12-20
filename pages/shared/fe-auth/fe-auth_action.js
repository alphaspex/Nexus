// >>> validateForm
function validateForm(ctx) { return (
(ctx) => { ctx.declareSignal('AUTH_VALIDATION_FAILED', { mode: 'string', fields: 'object' }, 'client validation failed'); const v = ctx.shapeQuery('fe-auth', 'getValues', {}); const mode = v && v.mode ? v.mode : 'login'; const fields = {}; const email = v ? v.email : ''; const password = v ? v.password : ''; const name = v ? v.name : ''; const emailOk = typeof email === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email); if (!emailOk) { fields.email = 'Enter a valid email'; ctx.shapeQuery('fe-auth', 'showValidationError', { field: 'email', message: fields.email }); } if (typeof password !== 'string' || password.length < 8) { fields.password = 'Password must be at least 8 characters'; ctx.shapeQuery('fe-auth', 'showValidationError', { field: 'password', message: fields.password }); } if (mode === 'register') { if (typeof name !== 'string' || name.trim() === '') { fields.name = 'Name is required'; ctx.shapeQuery('fe-auth', 'showValidationError', { field: 'name', message: fields.name }); } } if (Object.keys(fields).length > 0) { ctx.shapeQuery('fe-auth', 'focusFirstError', {}); ctx.emit('AUTH_VALIDATION_FAILED', { mode: mode, fields: fields }); return false; } return true; }
)(ctx); }
// <<< validateForm

// >>> handleSubmit
function handleSubmit(ctx) { return (
(ctx) => { ctx.declareSignal('LOGIN_SUBMIT', { email: 'string', password: 'string' }, 'login submit'); ctx.declareSignal('REGISTER_SUBMIT', { name: 'string', email: 'string', password: 'string' }, 'register submit'); const v = ctx.shapeQuery('fe-auth', 'getValues', {}); ctx.shapeQuery('fe-auth', 'clearStates', {}); const ok = ctx.call('validateForm'); if (!ok) { return false; } ctx.shapeQuery('fe-auth', 'setLoading', { loading: true }); const mode = v && v.mode ? v.mode : 'login'; if (mode === 'register') { ctx.emit('REGISTER_SUBMIT', { name: v.name, email: v.email, password: v.password }); } else { ctx.emit('LOGIN_SUBMIT', { email: v.email, password: v.password }); } return true; }
)(ctx); }
// <<< handleSubmit

// >>> switchMode
function switchMode(ctx) { return (
(ctx, mode) => { const v = ctx.shapeQuery('fe-auth', 'getValues', {}); const next = typeof mode === 'string' ? mode : (v && v.mode === 'register' ? 'login' : 'register'); ctx.shapeQuery('fe-auth', 'clearStates', {}); ctx.shapeQuery('fe-auth', 'setMode', { mode: next }); return next; }
)(ctx); }
// <<< switchMode

// >>> handleAuthResult
function handleAuthResult(ctx) { return (
(ctx, result) => { ctx.declareSignal('AUTH_FAILED', { code: 'string', message: 'string' }, 'auth failed'); ctx.shapeQuery('fe-auth', 'setLoading', { loading: false }); if (!result || !result.ok) { const code = result && result.code ? result.code : 'UNKNOWN'; const message = result && result.message ? result.message : 'Something went wrong'; if (code === 'INVALID_CREDENTIALS' || code === '401') { ctx.shapeQuery('fe-auth', 'showInvalidCredentials', {}); } else if (code === 'DUPLICATE' || code === '409') { ctx.shapeQuery('fe-auth', 'showDuplicate', {}); } else if (code === 'SESSION_EXPIRED') { ctx.shapeQuery('fe-auth', 'showExpiredSession', {}); } else if (code === '404') { ctx.shapeQuery('fe-auth', 'showEmpty', {}); } else { ctx.shapeQuery('fe-auth', 'showError', { message: message }); } ctx.emit('AUTH_FAILED', { code: code, message: message }); return false; } return ctx.call('handleAuthSuccess', result); }
)(ctx); }
// <<< handleAuthResult

// >>> handleAuthSuccess
function handleAuthSuccess(ctx) { return (
(ctx, result) => { ctx.declareSignal('AUTH_SUCCEEDED', { userId: 'string' }, 'auth succeeded on real backend success'); ctx.declareSignal('NAVIGATE_HOME', { to: 'string' }, 'navigate home on success'); ctx.shapeQuery('fe-auth', 'setLoading', { loading: false }); ctx.shapeQuery('fe-auth', 'clearStates', {}); const userId = result && result.userId ? result.userId : (result && result.user && result.user.id ? result.user.id : ''); ctx.emit('AUTH_SUCCEEDED', { userId: userId }); ctx.emit('NAVIGATE_HOME', { to: '/' }); return true; }
)(ctx); }
// <<< handleAuthSuccess

// >>> wireAuthForm
function wireAuthForm(ctx) { return (
(ctx) => { ctx.on('submit', 'auth-form', () => ctx.call('handleSubmit')); ctx.on('click', 'auth-mode-toggle', () => ctx.call('switchMode')); ctx.on('input', 'auth-form', () => ctx.call('validateForm')); }
)(ctx); }
// <<< wireAuthForm
