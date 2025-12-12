import re
from typing import Any


def extract_placeholders(template_text: str) -> list[str]:
    pattern = r"\{\{(\w+)\}\}"
    return list(set(re.findall(pattern, template_text)))


def validate_placeholders(template_text: str, available_fields: list[str]) -> tuple[bool, list[str]]:
    placeholders = extract_placeholders(template_text)
    invalid = [p for p in placeholders if p not in available_fields]
    return len(invalid) == 0, invalid


def merge_template(
    template_text: str,
    product_snapshot: dict[str, Any],
    user_prompt: str = "",
) -> str:
    result = template_text
    for key, value in product_snapshot.items():
        placeholder = f"{{{{{key}}}}}"
        if placeholder in result:
            result = result.replace(placeholder, str(value))
    
    if user_prompt and "{{user_prompt}}" in result:
        result = result.replace("{{user_prompt}}", user_prompt)
    
    return result
