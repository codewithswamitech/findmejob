# Insurance Generator Backend

FastAPI backend service for the Insurance Generator application with SQLAlchemy, Alembic, and Redis caching.

## Setup

### Prerequisites
- Python 3.11+
- PostgreSQL
- Redis

### Installation

```bash
# Install Poetry if not already installed
curl -sSL https://install.python-poetry.org | python3 -

# Install dependencies
poetry install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
```

### Database Setup

```bash
# Run migrations
poetry run alembic upgrade head
```

### Running the Application

```bash
# Development server
poetry run uvicorn app.main:app --reload --port 8000
```

## API Endpoints

### Products
- `GET /api/products` - List and search products (cached)
- `GET /api/products/{product_id}` - Get product details

### Templates
- `GET /api/templates` - List prompt templates
- `POST /api/templates` - Create new template
- `PUT /api/templates/{template_id}` - Update template
- `POST /api/templates/{template_id}/publish` - Publish template version

### Image Requests
- `POST /api/image-requests` - Create new image generation request

## Testing

```bash
# Run tests
poetry run pytest

# Run with coverage
poetry run pytest --cov=app --cov-report=html
```

## Development

```bash
# Format code
poetry run black .

# Lint code
poetry run ruff check .

# Type checking
poetry run mypy app
```
