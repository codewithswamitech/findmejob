import json
from typing import Any, Optional

import redis

from app.core.config import settings

redis_client = redis.from_url(settings.redis_url, decode_responses=True)


def get_redis() -> redis.Redis:
    return redis_client


def cache_get(key: str) -> Optional[Any]:
    try:
        value = redis_client.get(key)
        if value:
            return json.loads(value)
        return None
    except Exception:
        return None


def cache_set(key: str, value: Any, ttl: Optional[int] = None) -> bool:
    try:
        ttl = ttl or settings.redis_ttl
        redis_client.setex(key, ttl, json.dumps(value))
        return True
    except Exception:
        return False


def cache_delete(key: str) -> bool:
    try:
        redis_client.delete(key)
        return True
    except Exception:
        return False


def cache_delete_pattern(pattern: str) -> bool:
    try:
        keys = redis_client.keys(pattern)
        if keys:
            redis_client.delete(*keys)
        return True
    except Exception:
        return False
