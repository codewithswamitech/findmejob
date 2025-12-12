from unittest.mock import MagicMock, patch

from app.core.redis import cache_delete, cache_delete_pattern, cache_get, cache_set


@patch("app.core.redis.redis_client")
def test_cache_set_success(mock_redis):
    mock_redis.setex = MagicMock(return_value=True)
    
    result = cache_set("test_key", {"data": "value"}, ttl=60)
    
    assert result is True
    mock_redis.setex.assert_called_once()


@patch("app.core.redis.redis_client")
def test_cache_set_failure(mock_redis):
    mock_redis.setex = MagicMock(side_effect=Exception("Redis error"))
    
    result = cache_set("test_key", {"data": "value"})
    
    assert result is False


@patch("app.core.redis.redis_client")
def test_cache_get_success(mock_redis):
    mock_redis.get = MagicMock(return_value='{"data": "value"}')
    
    result = cache_get("test_key")
    
    assert result == {"data": "value"}
    mock_redis.get.assert_called_once_with("test_key")


@patch("app.core.redis.redis_client")
def test_cache_get_missing(mock_redis):
    mock_redis.get = MagicMock(return_value=None)
    
    result = cache_get("missing_key")
    
    assert result is None


@patch("app.core.redis.redis_client")
def test_cache_get_failure(mock_redis):
    mock_redis.get = MagicMock(side_effect=Exception("Redis error"))
    
    result = cache_get("test_key")
    
    assert result is None


@patch("app.core.redis.redis_client")
def test_cache_delete_success(mock_redis):
    mock_redis.delete = MagicMock(return_value=1)
    
    result = cache_delete("test_key")
    
    assert result is True
    mock_redis.delete.assert_called_once_with("test_key")


@patch("app.core.redis.redis_client")
def test_cache_delete_pattern(mock_redis):
    mock_redis.keys = MagicMock(return_value=["key1", "key2"])
    mock_redis.delete = MagicMock(return_value=2)
    
    result = cache_delete_pattern("test_*")
    
    assert result is True
    mock_redis.keys.assert_called_once_with("test_*")
    mock_redis.delete.assert_called_once_with("key1", "key2")


@patch("app.core.redis.redis_client")
def test_cache_delete_pattern_no_keys(mock_redis):
    mock_redis.keys = MagicMock(return_value=[])
    
    result = cache_delete_pattern("test_*")
    
    assert result is True
    mock_redis.keys.assert_called_once_with("test_*")
    mock_redis.delete.assert_not_called()
