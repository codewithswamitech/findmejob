from app.utils.template_merge import extract_placeholders, merge_template, validate_placeholders


def test_extract_placeholders():
    template = "Product: {{product_name}}, Premium: {{premium}}"
    placeholders = extract_placeholders(template)
    assert set(placeholders) == {"product_name", "premium"}


def test_extract_placeholders_with_duplicates():
    template = "{{product_name}} - {{product_name}}"
    placeholders = extract_placeholders(template)
    assert placeholders == ["product_name"]


def test_extract_placeholders_no_placeholders():
    template = "This is a plain text template"
    placeholders = extract_placeholders(template)
    assert placeholders == []


def test_validate_placeholders_valid():
    template = "Product: {{product_name}}"
    available = ["product_name", "premium", "coverage_amount"]
    is_valid, invalid = validate_placeholders(template, available)
    assert is_valid is True
    assert invalid == []


def test_validate_placeholders_invalid():
    template = "Product: {{product_name}}, Invalid: {{invalid_field}}"
    available = ["product_name", "premium"]
    is_valid, invalid = validate_placeholders(template, available)
    assert is_valid is False
    assert "invalid_field" in invalid


def test_merge_template():
    template = "Product: {{product_name}}, Premium: {{premium}}"
    data = {
        "product_name": "Life Insurance",
        "premium": "100",
        "coverage_amount": "500000",
    }
    result = merge_template(template, data)
    assert result == "Product: Life Insurance, Premium: 100"


def test_merge_template_with_user_prompt():
    template = "Product: {{product_name}}. User says: {{user_prompt}}"
    data = {"product_name": "Life Insurance"}
    result = merge_template(template, data, "Make it colorful")
    assert result == "Product: Life Insurance. User says: Make it colorful"


def test_merge_template_missing_placeholder():
    template = "Product: {{product_name}}, Premium: {{premium}}"
    data = {"product_name": "Life Insurance"}
    result = merge_template(template, data)
    assert result == "Product: Life Insurance, Premium: {{premium}}"


def test_merge_template_edge_cases():
    template = "{{product_name}} {{product_name}}"
    data = {"product_name": "Test"}
    result = merge_template(template, data)
    assert result == "Test Test"
