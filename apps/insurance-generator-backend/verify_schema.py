#!/usr/bin/env python3
"""Verify that the database schema can be created successfully."""

from sqlalchemy import create_engine, inspect
from app.core.database import Base
from app.models import (
    Product,
    ProductSnapshot,
    PromptTemplate,
    PromptVersion,
    ImageRequest,
    ImageOption,
    ImageAsset,
    AuditLog,
)

def verify_schema():
    engine = create_engine("sqlite:///:memory:")
    
    Base.metadata.create_all(engine)
    
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    
    expected_tables = [
        "products",
        "product_snapshots",
        "prompt_templates",
        "prompt_versions",
        "image_requests",
        "image_options",
        "image_assets",
        "audit_logs",
    ]
    
    print("Checking tables...")
    for table in expected_tables:
        if table in tables:
            print(f"  ✓ {table}")
        else:
            print(f"  ✗ {table} - MISSING")
            return False
    
    print("\nAll tables created successfully!")
    
    print("\nVerifying relationships...")
    for table in expected_tables:
        columns = inspector.get_columns(table)
        foreign_keys = inspector.get_foreign_keys(table)
        print(f"\n{table}:")
        print(f"  - Columns: {len(columns)}")
        print(f"  - Foreign keys: {len(foreign_keys)}")
    
    return True

if __name__ == "__main__":
    success = verify_schema()
    exit(0 if success else 1)
