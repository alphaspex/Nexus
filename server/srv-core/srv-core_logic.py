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
    ALLOWED_PREFIXES = ('srv_', 'core_', 'slo.', 'thresholds.', 'plan.', 'ui.')
    SECRET_KEYS = ('password', 'secret', 'token', 'session', 'session_secret', 'database_url')
    STATUS_MAP = {'unauthenticated': 401, 'forbidden': 403, 'not_found': 404, 'validation': 422, 'conflict': 409, 'last_owner': 409, 'last_owner_remove': 422, 'db_unavailable': 503, 'internal': 503}
    def err(code, message):
        st = STATUS_MAP.get(code, 422)
        if st not in (401, 403, 404, 409, 422, 503):
            st = 422
        return {'ok': False, 'status': st, 'result': None, 'error': {'code': code, 'message': message}}
    def ok(result, status=200):
        if status not in (200, 201):
            status = 200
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
    if op == 'check_role':
        a = str(params.get('actor_role', ''))
        r = str(params.get('required_min', ''))
        if a not in RANK or r not in RANK:
            return err('validation', 'unknown role')
        if RANK[a] >= RANK[r]:
            return ok({'allowed': True, 'actor_role': a, 'required_min': r})
        return err('forbidden', 'insufficient role')
    if op == 'can_manage_member':
        actor = str(params.get('actor_role', ''))
        target = str(params.get('target_role', ''))
        action = str(params.get('action', 'manage'))
        if actor not in ('Owner', 'Administrator'):
            return err('forbidden', 'member management requires Owner or Administrator')
        if actor == 'Administrator' and target == 'Owner':
            return err('forbidden', 'Administrators cannot modify or remove an Owner')
        return ok({'allowed': True, 'actor_role': actor, 'target_role': target, 'action': action})
    if op == 'members-create':
        if params.get('conflict') is True or params.get('exists') is True:
            return err('conflict', 'member already exists')
        email = params.get('email')
        if email is None or (isinstance(email, str) and email.strip() == ''):
            return err('validation', 'email required')
        role = params.get('role')
        if role is None or str(role) not in RANK:
            return err('validation', 'unknown role')
        raw_name = params.get('name') if 'name' in params else None
        if raw_name is None or (isinstance(raw_name, str) and raw_name == ''):
            stored_name = ''
        else:
            stored_name = raw_name
        result = {'name': stored_name, 'name_supplied': bool(raw_name is not None and raw_name != ''), 'email': email, 'role': str(role)}
        if params.get('org_id') is not None:
            result['org_id'] = params.get('org_id')
        return ok(result, status=201)
    if op == 'members-update-role':
        if params.get('removes_last_owner') is True:
            return err('last_owner', 'cannot demote the last Owner')
        try:
            oc = int(params.get('owner_count', 2))
        except Exception:
            oc = 2
        if str(params.get('target_role', '')) == 'Owner' and oc <= 1:
            return err('last_owner', 'cannot demote the last Owner')
        nr = params.get('new_role')
        if nr is not None and str(nr) not in RANK:
            return err('validation', 'unknown role')
        return ok({'allowed': True, 'action': 'members-update-role'})
    if op == 'members-remove':
        if params.get('removes_last_owner') is True:
            return err('last_owner_remove', 'cannot remove the last Owner')
        try:
            oc2 = int(params.get('owner_count', 2))
        except Exception:
            oc2 = 2
        if str(params.get('target_role', '')) == 'Owner' and oc2 <= 1:
            return err('last_owner_remove', 'cannot remove the last Owner')
        return ok({'allowed': True, 'action': 'members-remove'})
    if op in ('validate_config_patch', 'config-patch'):
        patch = params.get('patch')
        if not isinstance(patch, dict) or len(patch) == 0:
            return err('validation', 'CONFIG_PATCH patch must be a non-empty object')
        for k in patch.keys():
            if not isinstance(k, str) or k.strip() == '':
                return err('validation', 'CONFIG_PATCH config key must be a non-empty string')
            if not k.startswith(ALLOWED_PREFIXES):
                return err('validation', 'CONFIG_PATCH prefixed-only: ' + str(k))
        return ok({'valid': True, 'keys': sorted(list(patch.keys())), 'enforcement': 'none; generic key/value storage only; orgId path-only'})
    if op == 'health':
        if params.get('db_available') is False or params.get('db_unavailable') is True:
            return err('db_unavailable', 'DB unavailable')
        return ok({'healthy': True})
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
        try:
            total = int(params.get('total', 0))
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
    if op == 'evaluation_status':
        raw = params.get('db_created_at')
        if raw is None or (isinstance(raw, str) and raw.strip() == ''):
            return ok({'evaluation': {'status': 'unknown', 'code': 'EVAL_UNKNOWN', 'created_at': None, 'expires_at': None, 'days_remaining': None, 'sync': False}})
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
            return ok({'evaluation': {'status': 'unknown', 'code': 'EVAL_UNKNOWN', 'created_at': None, 'expires_at': None, 'days_remaining': None, 'sync': False}})
        now = parse_now()
        if created > now:
            return ok({'evaluation': {'status': 'unknown', 'code': 'EVAL_UNKNOWN', 'created_at': None, 'expires_at': None, 'days_remaining': None, 'sync': False}})
        expires = created + datetime.timedelta(days=30)
        days_remaining = math.floor((expires - now).total_seconds() / 86400)
        status = 'expired' if now > expires else 'active'
        return ok({'evaluation': {'status': status, 'created_at': created.isoformat(), 'expires_at': expires.isoformat(), 'days_remaining': days_remaining, 'sync': False}})
    if op == 'error':
        code = str(params.get('code', 'internal'))
        if code not in STATUS_MAP:
            code = 'internal'
        msg = str(params.get('message', code))
        for leak in ('DATABASE_URL', 'SESSION_SECRET', 'Traceback', 'schema_migrations', 'stack'):
            msg = msg.replace(leak, '[redacted]')
        return err(code, msg)
    if op == 'capability_registry':
        return ok({'capabilities': [{'name': 'verify_session', 'signature': 'verify_session(token)->user+memberships', 'owner': 'srv-core'}, {'name': 'require_role', 'signature': 'require_role(org_id,user_id,allowed_roles)', 'owner': 'srv-core'}, {'name': 'evaluation_status', 'signature': 'evaluation_status(); DB_CREATED_AT+30d window or EVAL_UNKNOWN', 'owner': 'srv-core'}]})
    if op == 'assert_foundation_only':
        return err('validation', 'not claimed in Round 1 foundation')
    if op == 'schema_reserve_spec':
        return ok({'tables': ['users', 'sessions', 'organizations', 'memberships', 'audit_log', 'org_config', 'schema_migrations']})
    if op == 'boot_requirements':
        env = params.get('env') or {}
        missing = []
        if not env.get('DATABASE_URL'):
            missing.append('DATABASE_URL')
        if not env.get('SESSION_SECRET'):
            missing.append('SESSION_SECRET')
        if missing:
            return {'ok': False, 'status': 503, 'result': {'fatal': True, 'missing': missing}, 'error': {'code': 'db_unavailable', 'message': 'missing required env: ' + ','.join(missing)}}
        return ok({'ready': True})
    if op == 'auth_check':
        st = params.get('session_state', 'unknown')
        if st != 'valid':
            return err('unauthenticated', 'unauthenticated')
        return ok({'authenticated': True})
    return err('not_found', 'unknown op: ' + op)
# <<< handle
