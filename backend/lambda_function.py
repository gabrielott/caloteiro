import json
import hashlib
import os
import time
import random
import string
from decimal import Decimal

import boto3
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource('dynamodb')
TABLE_NAME = os.environ.get('TABLE_NAME', 'caloteiro')
table = dynamodb.Table(TABLE_NAME)


# ── Helpers ────────────────────────────────────────────────────────────────────

def hash_password(password: str, username: str, group: str) -> str:
    data = f"{password}:{username}:{group}"
    return hashlib.sha256(data.encode()).hexdigest()


def hash_group_code(code: str, group: str) -> str:
    data = f"{code}:{group}"
    return hashlib.sha256(data.encode()).hexdigest()


def generate_debt_sk() -> str:
    ts = int(time.time() * 1000)
    rand = ''.join(random.choices(string.ascii_lowercase + string.digits, k=6))
    return f"DEBT#{ts:013d}{rand}"


def resp(status: int, body: dict) -> dict:
    return {
        'statusCode': status,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
        },
        'body': json.dumps(body),
    }


def ok(body: dict = None) -> dict:
    return resp(200, body or {'ok': True})


def err(code: int, msg: str) -> dict:
    return resp(code, {'error': msg})


def authenticate(group: str, username: str, password: str) -> bool:
    result = table.get_item(Key={'PK': f'GROUP#{group}', 'SK': f'USER#{username}'})
    item = result.get('Item')
    return bool(item and item.get('password_hash') == hash_password(password, username, group))


def str_field(body: dict, key: str) -> str:
    return (body.get(key) or '').strip()


# ── Action handlers ────────────────────────────────────────────────────────────

def action_register(body: dict) -> dict:
    group      = str_field(body, 'group')
    username   = str_field(body, 'username')
    password   = body.get('password') or ''
    group_code = str_field(body, 'group_code')

    if not group or not username or not password or not group_code:
        return err(400, 'Missing fields')
    if len(group) > 50 or len(username) > 50 or len(password) > 200 or len(group_code) > 200:
        return err(400, 'Fields too long')

    meta = table.get_item(Key={'PK': f'GROUP#{group}', 'SK': 'META'}).get('Item')

    if meta:
        # Group already exists — validate the code
        if meta.get('code_hash') != hash_group_code(group_code, group):
            return err(403, 'Wrong group code')
    # else: new group — this user sets the code

    existing = table.get_item(Key={'PK': f'GROUP#{group}', 'SK': f'USER#{username}'})
    if existing.get('Item'):
        return err(409, 'Username already taken in this group')

    now = int(time.time())

    if not meta:
        table.put_item(Item={
            'PK': f'GROUP#{group}',
            'SK': 'META',
            'code_hash': hash_group_code(group_code, group),
            'created_at': now,
        })

    table.put_item(Item={
        'PK': f'GROUP#{group}',
        'SK': f'USER#{username}',
        'username': username,
        'group': group,
        'password_hash': hash_password(password, username, group),
        'created_at': now,
    })
    return ok()


def action_login(body: dict) -> dict:
    group = str_field(body, 'group')
    username = str_field(body, 'username')
    password = body.get('password') or ''

    if not authenticate(group, username, password):
        return err(401, 'Invalid credentials')
    return ok()


def action_get_data(body: dict) -> dict:
    """
    Single Query returns all USER and DEBT items for the group.
    Auth is validated against the USER item found in the result,
    so no separate GetItem is needed — this costs exactly 1 read unit.
    """
    group = str_field(body, 'group')
    username = str_field(body, 'username')
    password = body.get('password') or ''
    expected_hash = hash_password(password, username, group)

    result = table.query(KeyConditionExpression=Key('PK').eq(f'GROUP#{group}'))

    users = []
    debts = []
    payment_info = {}
    authenticated = False

    for item in result.get('Items', []):
        sk: str = item['SK']
        if sk.startswith('USER#'):
            users.append(item['username'])
            if item.get('payment_info'):
                payment_info[item['username']] = item['payment_info']
            if item['username'] == username and item.get('password_hash') == expected_hash:
                authenticated = True
        elif sk.startswith('DEBT#'):
            debts.append({
                'id': sk,
                'debtor': item['debtor'],
                'creditor': item['creditor'],
                'amount': float(item['amount']),
                'description': item.get('description', ''),
                'created_by': item['created_by'],
                'created_at': int(item['created_at']),
                'type': item.get('type', 'debt'),
            })

    if not authenticated:
        return err(401, 'Invalid credentials')

    debts.sort(key=lambda d: d['created_at'], reverse=True)
    return ok({'users': users, 'debts': debts, 'payment_info': payment_info})


def action_add_debt(body: dict) -> dict:
    group = str_field(body, 'group')
    username = str_field(body, 'username')
    password = body.get('password') or ''

    if not authenticate(group, username, password):
        return err(401, 'Invalid credentials')

    debtor = str_field(body, 'debtor')
    creditor = str_field(body, 'creditor')
    description = (str_field(body, 'description'))[:200]
    entry_type = str_field(body, 'type') or 'debt'

    if entry_type not in ('debt', 'payment'):
        return err(400, 'Invalid type')
    if not debtor or not creditor:
        return err(400, 'Missing debtor or creditor')
    if debtor == creditor:
        return err(400, 'Debtor and creditor must be different')

    try:
        amount = round(float(body.get('amount')), 2)
        if amount <= 0 or amount > 10_000_000:
            raise ValueError()
    except (ValueError, TypeError):
        return err(400, 'Invalid amount (must be between 0.01 and 10,000,000)')

    sk = generate_debt_sk()
    table.put_item(Item={
        'PK': f'GROUP#{group}',
        'SK': sk,
        'debtor': debtor,
        'creditor': creditor,
        'amount': Decimal(str(amount)),
        'description': description,
        'type': entry_type,
        'created_by': username,
        'created_at': int(time.time()),
    })
    return ok({'id': sk})


def action_set_payment_info(body: dict) -> dict:
    group = str_field(body, 'group')
    username = str_field(body, 'username')
    password = body.get('password') or ''

    if not authenticate(group, username, password):
        return err(401, 'Invalid credentials')

    payment_info = body.get('payment_info')
    if not isinstance(payment_info, str):
        return err(400, 'Invalid payment_info')
    payment_info = payment_info.strip()
    if len(payment_info) > 500:
        return err(400, 'payment_info too long (max 500 characters)')

    table.update_item(
        Key={'PK': f'GROUP#{group}', 'SK': f'USER#{username}'},
        UpdateExpression='SET payment_info = :p',
        ExpressionAttributeValues={':p': payment_info},
    )
    return ok()


def action_delete_debt(body: dict) -> dict:
    group = str_field(body, 'group')
    username = str_field(body, 'username')
    password = body.get('password') or ''

    if not authenticate(group, username, password):
        return err(401, 'Invalid credentials')

    debt_id = body.get('debt_id') or ''
    if not debt_id.startswith('DEBT#'):
        return err(400, 'Invalid debt ID')

    result = table.get_item(Key={'PK': f'GROUP#{group}', 'SK': debt_id})
    item = result.get('Item')
    if not item:
        return err(404, 'Debt not found')
    if item['created_by'] != username:
        return err(403, 'Only the creator can delete this debt')

    table.delete_item(Key={'PK': f'GROUP#{group}', 'SK': debt_id})
    return ok()


# ── Router ─────────────────────────────────────────────────────────────────────

ACTIONS = {
    'register': action_register,
    'login': action_login,
    'get_data': action_get_data,
    'add_debt': action_add_debt,
    'delete_debt': action_delete_debt,
    'set_payment_info': action_set_payment_info,
}


def lambda_handler(event, context):
    # Resolve HTTP method across API GW v1, v2, and Lambda Function URLs
    method = (
        event.get('httpMethod')
        or event.get('requestContext', {}).get('http', {}).get('method')
        or ''
    ).upper()

    if method == 'OPTIONS':
        return resp(200, {})

    try:
        raw = event.get('body') or ''
        if event.get('isBase64Encoded'):
            import base64
            raw = base64.b64decode(raw).decode()
        body = json.loads(raw) if raw else {}
    except Exception:
        return err(400, 'Invalid JSON body')

    action = body.get('action')
    handler = ACTIONS.get(action)
    if not handler:
        return err(400, f'Unknown action: {action!r}')

    try:
        return handler(body)
    except Exception as e:
        print(f'Unhandled error in action={action!r}: {e}')
        return err(500, 'Internal server error')
