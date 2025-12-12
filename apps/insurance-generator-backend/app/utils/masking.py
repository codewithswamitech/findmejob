import re
from typing import Any, Optional


def mask_email(email: Optional[str]) -> Optional[str]:
    if not email:
        return email
    match = re.match(r"^([^@]{1,3})([^@]*)(@.+)$", email)
    if match:
        prefix, middle, domain = match.groups()
        if len(prefix) > 3:
            prefix = prefix[:3]
            middle = prefix[3:] + middle
        masked_middle = "*" * len(middle) if middle else ""
        return f"{prefix}{masked_middle}{domain}"
    return email


def mask_phone(phone: Optional[str]) -> Optional[str]:
    if not phone:
        return phone
    original_phone = phone
    digits = re.sub(r"\D", "", phone)
    if len(digits) >= 4:
        last_four = digits[-4:]
        masked_digits = "*" * (len(digits) - 4) + last_four
        result = ""
        digit_index = 0
        for char in original_phone:
            if char.isdigit():
                result += masked_digits[digit_index]
                digit_index += 1
            else:
                result += char
        return result
    return phone


def mask_name(name: Optional[str]) -> Optional[str]:
    if not name:
        return name
    parts = name.split()
    if len(parts) > 1:
        return f"{parts[0]} {'*' * len(parts[-1])}"
    elif len(parts) == 1:
        return f"{parts[0][0]}{'*' * (len(parts[0]) - 1)}"
    return name


def mask_product_data(product_dict: dict[str, Any]) -> dict[str, Any]:
    masked = product_dict.copy()
    if "customer_email" in masked:
        masked["customer_email"] = mask_email(masked.get("customer_email"))
    if "customer_phone" in masked:
        masked["customer_phone"] = mask_phone(masked.get("customer_phone"))
    if "customer_name" in masked:
        masked["customer_name"] = mask_name(masked.get("customer_name"))
    return masked
