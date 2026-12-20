import datetime
import re
import math

# >>> declare_contract
def declare_contract(ctx):
    ctx.inputs({'op': 'string', 'params': 'dict?', 'session': 'dict?', 'now_iso': 'string?'})
    ctx.outputs({'ok': 'bool', 'status': 'int', 'result': 'dict?', 'error': 'dict?'})
    ctx.uses('datetime')
    ctx.uses('re')
    ctx.uses('math')
# <<< declare_contract

# >>> handle
def handle(inputs):
    op = (inputs.get('op') or '')
    params = inputs.get('params') or {}
    session = inputs.get('session') or {}
    now_iso = inputs.get('now_iso')
    ROLES = ['Viewer', 'Responder', 'Engineer', 'Administrator', 'Owner']
    RANK = {r: i for i, r in enumerate(ROLES)}
    ALLOWED_PREFIXES = ('slo.', 'thresholds.', 'plan.', 'ui.')
    FORBIDDEN_OPS = ('services', 'events', 'incidents', 'releases', 'slo_enforce', 'plan_enforce', 'dedup', 'webhook', 'notify', 'search', 'export', 'heartbeat')
    SECRET_KEYS = ('password', 'secret', 'token', 'session', 'session_secret', 'database_url')
    STATUS_MAP = {'unauthenticated': 401, 'forbidden': 403, 'not_found': 404, 'validation': 400, 'conflict': 409, 'last_owner': 409, 'db_unavailable': 503, 'internal': 500}
    def err(code, message):
        return {'ok': False, 'status': STATUS_MAP.get(code, 500), 'result': None, 'error': {'code': code, 'message': message}}
    def ok(result, status=200):
        return {'ok': True, 'status': status, 'result': result, 'error': None}
    def parse_now():
        try:
            if now_iso:
                s = str(now_iso).strip().replace('Z', '+00:00')
                d = datetime.datetime.fromisoformat(s)
                if d.tzinfo is None:
                    d = d.replace(tzinfo=datetime.timezone.utc)
                return d.astimezone(datetime.timezone.utc)
        except Exception:
            pass
        return datetime.datetime.now(datetime.timezone.utc)
    def scrub_meta(md):
        out = {}
        if not isinstance(md, dict):
            return out
        for k, v in md.items():
            kl = str(k).lower()
            if any(s in kl for s in SECRET_KEYS):
                out[str(k)] = '[redacted]'
            else:
                out[str(k)] = v
        return out
    def check_role(actor_role, required_min):
        if actor_role not in RANK or required_min not in RANK:
            return err('validation', 'unknown role')
        if RANK[actor_role] >= RANK[required_min]:
            return ok({'allowed': True, 'actor_role': actor_role, 'required_min': required_min})
        return err('forbidden', 'insufficient role')
    if op == 'check_role':
        return check_role(str(params.get('actor_role', '')), str(params.get('required_min', '')))
    if op == 'can_manage_member':
        actor = str(params.get('actor_role', ''))
        target = str(params.get('target_role', ''))
        action = str(params.get('action', 'manage'))
        owner_count = params.get('owner_count', 2)
        try:
            owner_count = int(owner_count)
        except Exception:
            owner_count = 2
        if actor not in ('Owner', 'Administrator'):
            return err('forbidden', 'member management requires Owner or Administrator')
        if actor == 'Administrator' and target == 'Owner':
            return err('forbidden', 'Administrators cannot modify or remove an Owner')
        if action in ('remove', 'demote', 'role_change') and params.get('removes_last_owner') is True:
            return err('last_owner', 'cannot remove or demote the last Owner')
        is_last_owner_removal = (target == 'Owner' and action in ('remove', 'demote', 'role_change', 'demote_owner', 'remove_owner') and owner_count <= 1)
        if is_last_owner_removal:
            return err('last_owner', 'cannot remove or demote the last Owner')
        return ok({'allowed': True, 'actor_role': actor, 'target_role': target, 'action': action})
    if op == 'resolve_org_id':
        memberships = session.get('memberships') or params.get('memberships') or []
        org_ids = set()
        for m in memberships:
            if isinstance(m, dict) and m.get('org_id'):
                org_ids.add(str(m.get('org_id')))
        requested = params.get('org_id')
        if requested is None or str(requested).strip() == '':
            return err('validation', 'org_id required from membership')
        if str(requested) not in org_ids:
            return err('forbidden', 'no access to requested organization')
        return ok({'org_id': str(requested)})
    if op == 'paginate':
        try:
            page = int(params.get('page', 1))
        except Exception:
            page = 1
        try:
            limit = int(params.get('limit', 50))
        except Exception:
            limit = 50
        if page < 1:
            page = 1
        if limit < 1:
            limit = 1
        if limit > 100:
            limit = 100
        total = params.get('total', 0)
        try:
            total = int(total)
        except Exception:
            total = 0
        if total < 0:
            total = 0
        items = params.get('items') or []
        if not isinstance(items, list):
            items = []
        return ok({'items': items, 'total': total, 'page': page, 'limit': limit})
    if op == 'build_audit_entry':
        for f in ('org_id', 'actor_user_id', 'action', 'entity_type', 'entity_id'):
            if params.get(f) is None or str(params.get(f)).strip() == '':
                return err('validation', 'missing audit field: ' + f)
        entry = {'id': params.get('id'), 'org_id': str(params.get('org_id')), 'actor_user_id': str(params.get('actor_user_id')), 'action': str(params.get('action')), 'entity_type': str(params.get('entity_type')), 'entity_id': str(params.get('entity_id')), 'metadata': scrub_meta(params.get('metadata') or {}), 'created_at': params.get('created_at'), 'order': 'newest-first', 'atomic_note': 'bridge must insert audit_log in same Postgres transaction as mutation'}
        return ok({'entry': entry})
    if op == 'validate_config_patch':
        patch = params.get('patch')
        if not isinstance(patch, dict) or len(patch) == 0:
            return err('validation', 'config patch must be a non-empty object')
        for k in patch.keys():
            if not isinstance(k, str) or k.strip() == '':
                return err('validation', 'config key must be a non-empty string')
            if not k.startswith(ALLOWED_PREFIXES):
                return err('validation', 'unknown config prefix for key: ' + str(k))
        return ok({'valid': True, 'keys': sorted(list(patch.keys())), 'enforcement': 'none in Round 1; generic key/value storage only'})
    if op == 'evaluation_status':
        raw = params.get('db_created_at')
        if raw is None or (isinstance(raw, str) and raw.strip() == ''):
            return ok({'evaluation': {'status': 'unknown', 'created_at': None, 'expires_at': None, 'days_remaining': None}})
        try:
            s = str(raw).strip().replace('Z', '+00:00')
            if re.match(r'^\d{4}-\d{2}-\d{2}$', s):
                created = datetime.datetime.fromisoformat(s + 'T00:00:00+00:00')
            else:
                created = datetime.datetime.fromisoformat(s)
                if created.tzinfo is None:
                    created = created.replace(tzinfo=datetime.timezone.utc)
            created = created.astimezone(datetime.timezone.utc)
        except Exception:
            return ok({'evaluation': {'status': 'unknown', 'created_at': None, 'expires_at': None, 'days_remaining': None}})
        now = parse_now()
        if created > now:
            return ok({'evaluation': {'status': 'unknown', 'created_at': None, 'expires_at': None, 'days_remaining': None}})
        expires = created + datetime.timedelta(days=30)
        days_remaining = math.floor((expires - now).total_seconds() / 86400)
        status = 'expired' if now > expires else 'active'
        return ok({'evaluation': {'status': status, 'created_at': created.isoformat(), 'expires_at': expires.isoformat(), 'days_remaining': days_remaining}})
    if op == 'error':
        code = str(params.get('code', 'internal'))
        if code not in STATUS_MAP:
            code = 'internal'
        msg = str(params.get('message', code))
        for leak in ('DATABASE_URL', 'SESSION_SECRET', 'Traceback', 'schema_migrations', 'stack'):
            msg = msg.replace(leak, '[redacted]')
        return err(code, msg)
    if op == 'capability_registry':
        return ok({'capabilities': [{'name': 'verify_session', 'signature': 'verify_session(token)->user+memberships; expired/revoked/unknown=>401 unauthenticated', 'owner': 'srv-core'}, {'name': 'require_role', 'signature': 'require_role(org_id,user_id,allowed_roles); server-side every op; Owner>Administrator>Engineer>Responder>Viewer', 'owner': 'srv-core'}, {'name': 'with_org_tx', 'signature': 'with_org_tx(org_id,fn); org_id from membership; mutation+audit in one Postgres tx', 'owner': 'srv-core'}, {'name': 'append_audit', 'signature': 'append_audit(tx,org_id,actor_user_id,action,entity_type,entity_id,metadata); append-only, secret-scrubbed', 'owner': 'srv-core'}, {'name': 'get_config', 'signature': 'get_config(org_id); generic kv slo./thresholds./plan./ui. only', 'owner': 'srv-core'}, {'name': 'evaluation_status', 'signature': 'evaluation_status(); DB_CREATED_AT+30d window or unknown', 'owner': 'srv-core'}]})
    if op == 'assert_foundation_only':
        feat = str(params.get('feature', '')).lower()
        req = str(params.get('req', '')).upper()
        if req in ('REQ-003', 'REQ-004', 'REQ-005', 'REQ-006', 'REQ-007', 'REQ-009', 'REQ-010', 'REQ-011', 'REQ-012'):
            return err('validation', 'not claimed in Round 1 foundation: ' + req)
        for f in FORBIDDEN_OPS:
            if f in feat:
                return err('validation', 'not claimed in Round 1 foundation: ' + feat)
        return ok({'foundation_only': True})
    if op == 'schema_reserve_spec':
        return ok({'tables': ['users', 'sessions', 'organizations', 'memberships', 'audit_log', 'org_config', 'schema_migrations'], 'reserve': {'organizations.is_demo': 'boolean NOT NULL DEFAULT false', 'audit_log.org_id': 'required', 'org_config.org_id': 'required', 'future_domain_tables': 'services,events,incidents,releases MUST include org_id plus is_demo boolean NOT NULL DEFAULT false and, where publishable, is_public boolean NOT NULL DEFAULT false, filtered server-side in every query/metric/search/export'}, 'migration_note': 'CREATE TABLE IF NOT EXISTS; no fake domain tables or demo seed in Round 1'})
    if op == 'boot_requirements':
        env = params.get('env') or {}
        missing = []
        if not env.get('DATABASE_URL'):
            missing.append('DATABASE_URL')
        if not env.get('SESSION_SECRET'):
            missing.append('SESSION_SECRET')
        if missing:
            return {'ok': False, 'status': 500, 'result': {'fatal': True, 'missing': missing, 'fallback': 'none; exit non-zero; no in-memory/filesystem fallback', 'migrations': 'pg_advisory_lock, idempotent re-entrant, schema_migrations version table, partial failure rolls back and boot fails'}, 'error': {'code': 'internal', 'message': 'missing required env: ' + ','.join(missing)}}
        return ok({'ready': True, 'migrations': 'pg_advisory_lock, idempotent re-entrant, schema_migrations version table'})
    if op == 'auth_check':
        st = params.get('session_state', 'unknown')
        if st in ('expired', 'revoked', 'unknown', 'missing', ''):
            return err('unauthenticated', 'unauthenticated')
        if st != 'valid':
            return err('unauthenticated', 'unauthenticated')
        return ok({'authenticated': True})
    if op == 'members-create':
        raw_name = params.get('name') if 'name' in params else None
        if raw_name is None or raw_name == '':
            stored_name = ''
        else:
            stored_name = raw_name
        if params.get('conflict') is True or params.get('exists') is True:
            return err('conflict', 'member already exists')
        email = params.get('email')
        if email is not None and str(email).strip() == '':
            return err('validation', 'email must not be empty when supplied')
        role = params.get('role')
        if role is not None and str(role) not in RANK:
            return err('validation', 'unknown role')
        result = {'name': stored_name, 'name_supplied': raw_name is not None and raw_name != ''}
        if email is not None:
            result['email'] = email
        if role is not None:
            result['role'] = role
        if params.get('org_id') is not None:
            result['org_id'] = params.get('org_id')
        return ok(result, status=201)
    return err('validation', 'unknown op: ' + op)
# <<< handle
