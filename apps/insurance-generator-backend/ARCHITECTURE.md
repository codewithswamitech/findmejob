# Insurance Generator Backend Architecture

## Overview

The Insurance Generator Backend is a FastAPI-based REST API service that manages product data, prompt templates, and image generation requests for an insurance marketing platform.

## Technology Stack

- **Framework**: FastAPI 0.109.0
- **ORM**: SQLAlchemy 2.0.25
- **Migrations**: Alembic 1.13.1
- **Database**: PostgreSQL (via psycopg2-binary)
- **Cache**: Redis 5.0.1
- **Validation**: Pydantic 2.5.3
- **HTTP Client**: httpx 0.26.0
- **Testing**: pytest 7.4.4, pytest-asyncio, pytest-cov

## Architecture Layers

### 1. Models (`app/models/`)

SQLAlchemy models defining the database schema:

- **Product**: Insurance product information with customer PII
- **ProductSnapshot**: Immutable snapshots of product data with hash-based deduplication
- **PromptTemplate**: Base templates for image generation prompts
- **PromptVersion**: Versioned instances of templates with publishing workflow
- **ImageRequest**: Tracks image generation jobs with metadata
- **ImageOption**: Configuration options for image generation (aspect ratio, style)
- **ImageAsset**: Generated image assets with storage metadata
- **AuditLog**: Audit trail for all operations

### 2. Schemas (`app/schemas/`)

Pydantic models for request/response validation:

- Request validation with field constraints
- Response serialization with masking support
- Type safety and automatic documentation

### 3. Repositories (`app/repositories/`)

Data access layer providing CRUD operations:

- Abstracts database queries
- Handles complex filtering and joins
- Maintains separation of concerns

### 4. Services (`app/services/`)

Business logic layer:

#### ProductService
- Ingests products from upstream API
- Manages Redis caching with invalidation
- Creates product snapshots with deduplication
- Applies PII masking to responses

#### TemplateService
- CRUD operations for prompt templates
- Version management (draft → published)
- Placeholder validation against allowed fields
- Template merging with product data

#### ImageRequestService
- Creates image generation requests
- Merges templates with product snapshots
- Applies masking to outputs
- Generates unique job IDs

### 5. API Routes (`app/api/`)

REST endpoints:

#### `/api/products`
- `GET /api/products` - List/search products with filters (cached)
- `GET /api/products/{product_id}` - Get single product (cached)

#### `/api/templates`
- `GET /api/templates` - List all templates with current versions
- `GET /api/templates/{template_id}` - Get template details
- `POST /api/templates` - Create new template
- `PUT /api/templates/{template_id}` - Update template (creates new version)
- `POST /api/templates/{template_id}/publish` - Publish a version

#### `/api/image-requests`
- `POST /api/image-requests` - Create image generation request
- `GET /api/image-requests/{job_id}` - Get request status

### 6. Utilities (`app/utils/`)

#### Masking (`masking.py`)
PII protection utilities:
- `mask_email()` - Masks email addresses (keeps first 3 chars + domain)
- `mask_phone()` - Masks phone numbers (keeps last 4 digits)
- `mask_name()` - Masks names (keeps first name + initial)
- `mask_product_data()` - Applies all masking to product dict

#### Template Merging (`template_merge.py`)
Template processing utilities:
- `extract_placeholders()` - Finds {{placeholder}} patterns
- `validate_placeholders()` - Validates against allowed fields
- `merge_template()` - Replaces placeholders with values

## Key Features

### 1. PII Masking

Customer data is automatically masked in API responses:
```python
# Original: john.doe@example.com
# Masked:   joh*****@example.com

# Original: 123-456-7890
# Masked:   ***-***-7890

# Original: John Doe
# Masked:   John ***
```

### 2. Redis Caching

Product data is cached in Redis:
- Cache key: `product:{product_id}`
- TTL: Configurable (default 3600s)
- Automatic invalidation on updates
- Fallback to database on cache miss

### 3. Product Snapshots

Immutable product data snapshots:
- SHA-256 hash for deduplication
- Preserves data state at request time
- Used in image generation for consistency

### 4. Template Versioning

Version control for prompt templates:
- Draft → Published workflow
- Only one current version per template
- Historical version tracking
- Placeholder validation on creation

### 5. Placeholder System

Allowed placeholders in templates:
- `{{product_id}}`
- `{{policy_number}}`
- `{{product_name}}`
- `{{product_type}}`
- `{{coverage_amount}}`
- `{{premium}}`
- `{{customer_name}}`
- `{{customer_email}}`
- `{{customer_phone}}`
- `{{user_prompt}}`

## Database Schema

```
products
  └── product_snapshots
        └── image_requests
              ├── image_options
              └── image_assets

prompt_templates
  └── prompt_versions
        └── image_requests (optional)

audit_logs (standalone)
```

## Testing Strategy

### Unit Tests (`tests/unit/`)
- Masking utilities
- Template merging logic
- Pure function testing

### Integration Tests (`tests/integration/`)
- API endpoint testing with TestClient
- Database operations with in-memory SQLite
- End-to-end request/response flows

### Test Coverage
- Overall: ~90%
- Critical paths: 100%
- Fixtures in `conftest.py` for database and client

## Configuration

Environment variables (`.env`):
```
DATABASE_URL=postgresql://...
REDIS_URL=redis://localhost:6379/0
REDIS_TTL=3600
UPSTREAM_API_URL=http://api.example.com
UPSTREAM_API_KEY=your-key
ENVIRONMENT=development
LOG_LEVEL=INFO
```

## Development Workflow

1. **Setup**: `./setup.sh` or `poetry install`
2. **Migrations**: `alembic upgrade head`
3. **Run Server**: `uvicorn app.main:app --reload`
4. **Run Tests**: `pytest -v --cov=app`
5. **Format Code**: `black .`
6. **Lint Code**: `ruff check .`
7. **Type Check**: `mypy app`

## Production Considerations

### Database
- Use PostgreSQL with proper connection pooling
- Run migrations during deployment
- Set up read replicas for scaling

### Redis
- Use Redis cluster for HA
- Monitor cache hit rates
- Set up eviction policies

### API
- Use Gunicorn/Uvicorn workers
- Set up health check endpoints
- Implement rate limiting
- Add authentication/authorization

### Monitoring
- Log all operations to structured logs
- Track cache hit/miss rates
- Monitor API response times
- Set up alerts for failures

## Security

- PII masking applied to all API responses
- No PII in logs or error messages
- Prepared statements prevent SQL injection
- Input validation via Pydantic
- CORS configured for production domains
