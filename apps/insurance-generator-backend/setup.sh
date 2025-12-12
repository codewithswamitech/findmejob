#!/bin/bash

echo "Setting up Insurance Generator Backend..."

# Check if poetry is installed
if ! command -v poetry &> /dev/null; then
    echo "Poetry is not installed. Installing..."
    curl -sSL https://install.python-poetry.org | python3 -
fi

# Install dependencies
echo "Installing dependencies..."
poetry install

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo "Please edit .env with your configuration"
fi

echo "Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env with your database and Redis configuration"
echo "2. Run migrations: poetry run alembic upgrade head"
echo "3. Start the server: poetry run uvicorn app.main:app --reload"
