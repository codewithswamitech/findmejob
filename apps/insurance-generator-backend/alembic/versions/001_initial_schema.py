"""initial schema

Revision ID: 001
Revises: 
Create Date: 2024-01-01 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = '001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'products',
        sa.Column('product_id', sa.String(length=100), nullable=False),
        sa.Column('policy_number', sa.String(length=100), nullable=True),
        sa.Column('product_name', sa.String(length=255), nullable=False),
        sa.Column('product_type', sa.String(length=100), nullable=False),
        sa.Column('coverage_amount', sa.String(length=50), nullable=True),
        sa.Column('premium', sa.String(length=50), nullable=True),
        sa.Column('customer_name', sa.String(length=255), nullable=True),
        sa.Column('customer_email', sa.String(length=255), nullable=True),
        sa.Column('customer_phone', sa.String(length=50), nullable=True),
        sa.Column('product_metadata', postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('product_id')
    )
    op.create_index(op.f('ix_products_policy_number'), 'products', ['policy_number'], unique=False)

    op.create_table(
        'product_snapshots',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('product_id', sa.String(length=100), nullable=False),
        sa.Column('snapshot_data', postgresql.JSON(astext_type=sa.Text()), nullable=False),
        sa.Column('snapshot_hash', sa.String(length=64), nullable=False),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['product_id'], ['products.product_id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_product_snapshots_product_id'), 'product_snapshots', ['product_id'], unique=False)
    op.create_index(op.f('ix_product_snapshots_snapshot_hash'), 'product_snapshots', ['snapshot_hash'], unique=False)

    op.create_table(
        'prompt_templates',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('category', sa.String(length=100), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name')
    )

    op.create_table(
        'prompt_versions',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('template_id', sa.Integer(), nullable=False),
        sa.Column('version_number', sa.Integer(), nullable=False),
        sa.Column('template_text', sa.Text(), nullable=False),
        sa.Column('placeholders', postgresql.JSON(astext_type=sa.Text()), nullable=False),
        sa.Column('status', sa.Enum('DRAFT', 'PUBLISHED', 'ARCHIVED', name='promptstatus'), nullable=False),
        sa.Column('is_current', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('published_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['template_id'], ['prompt_templates.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_prompt_versions_template_id'), 'prompt_versions', ['template_id'], unique=False)

    op.create_table(
        'image_requests',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('job_id', sa.String(length=100), nullable=False),
        sa.Column('product_snapshot_id', sa.Integer(), nullable=False),
        sa.Column('prompt_version_id', sa.Integer(), nullable=True),
        sa.Column('user_prompt', sa.Text(), nullable=True),
        sa.Column('prompt_used', sa.Text(), nullable=False),
        sa.Column('masked_output', postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column('status', sa.Enum('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', name='imagestatus'), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('completed_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['product_snapshot_id'], ['product_snapshots.id'], ),
        sa.ForeignKeyConstraint(['prompt_version_id'], ['prompt_versions.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('job_id')
    )
    op.create_index(op.f('ix_image_requests_job_id'), 'image_requests', ['job_id'], unique=True)

    op.create_table(
        'image_options',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('image_request_id', sa.Integer(), nullable=False),
        sa.Column('aspect_ratio', sa.Enum('SQUARE_1_1', 'LANDSCAPE_16_9', 'PORTRAIT_9_16', 'LANDSCAPE_4_3', 'PORTRAIT_3_4', name='aspectratio'), nullable=False),
        sa.Column('style_preset', sa.Enum('PHOTOGRAPHIC', 'DIGITAL_ART', 'ILLUSTRATION', 'CINEMATIC', 'MINIMALIST', 'CORPORATE', name='stylepreset'), nullable=False),
        sa.Column('width', sa.Integer(), nullable=True),
        sa.Column('height', sa.Integer(), nullable=True),
        sa.Column('seed', sa.String(length=50), nullable=True),
        sa.ForeignKeyConstraint(['image_request_id'], ['image_requests.id'], ),
        sa.PrimaryKeyConstraint('id')
    )

    op.create_table(
        'image_assets',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('image_request_id', sa.Integer(), nullable=False),
        sa.Column('url', sa.String(length=500), nullable=False),
        sa.Column('storage_key', sa.String(length=255), nullable=True),
        sa.Column('file_size', sa.Integer(), nullable=True),
        sa.Column('mime_type', sa.String(length=100), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['image_request_id'], ['image_requests.id'], ),
        sa.PrimaryKeyConstraint('id')
    )

    op.create_table(
        'audit_logs',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('entity_type', sa.String(length=100), nullable=False),
        sa.Column('entity_id', sa.String(length=100), nullable=False),
        sa.Column('action', sa.String(length=50), nullable=False),
        sa.Column('user_id', sa.String(length=100), nullable=True),
        sa.Column('changes', postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column('audit_metadata', postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_audit_logs_entity_type'), 'audit_logs', ['entity_type'], unique=False)
    op.create_index(op.f('ix_audit_logs_entity_id'), 'audit_logs', ['entity_id'], unique=False)
    op.create_index(op.f('ix_audit_logs_created_at'), 'audit_logs', ['created_at'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_audit_logs_created_at'), table_name='audit_logs')
    op.drop_index(op.f('ix_audit_logs_entity_id'), table_name='audit_logs')
    op.drop_index(op.f('ix_audit_logs_entity_type'), table_name='audit_logs')
    op.drop_table('audit_logs')
    op.drop_table('image_assets')
    op.drop_table('image_options')
    op.drop_index(op.f('ix_image_requests_job_id'), table_name='image_requests')
    op.drop_table('image_requests')
    op.drop_index(op.f('ix_prompt_versions_template_id'), table_name='prompt_versions')
    op.drop_table('prompt_versions')
    op.drop_table('prompt_templates')
    op.drop_index(op.f('ix_product_snapshots_snapshot_hash'), table_name='product_snapshots')
    op.drop_index(op.f('ix_product_snapshots_product_id'), table_name='product_snapshots')
    op.drop_table('product_snapshots')
    op.drop_index(op.f('ix_products_policy_number'), table_name='products')
    op.drop_table('products')
    op.execute('DROP TYPE IF EXISTS promptstatus')
    op.execute('DROP TYPE IF EXISTS imagestatus')
    op.execute('DROP TYPE IF EXISTS aspectratio')
    op.execute('DROP TYPE IF EXISTS stylepreset')
