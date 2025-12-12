from app.utils.masking import mask_email, mask_name, mask_phone, mask_product_data


def test_mask_email():
    assert mask_email("john.doe@example.com") == "joh*****@example.com"
    assert mask_email("a@test.com") == "a@test.com"
    assert mask_email("test@example.com") == "tes*@example.com"
    assert mask_email(None) is None


def test_mask_phone():
    assert mask_phone("123-456-7890") == "***-***-7890"
    assert mask_phone("1234567890") == "******7890"
    assert mask_phone("123") == "123"
    assert mask_phone(None) is None


def test_mask_name():
    assert mask_name("John Doe") == "John ***"
    assert mask_name("Alice") == "A****"
    assert mask_name("Bob Smith Jr") == "Bob **"
    assert mask_name(None) is None


def test_mask_product_data():
    data = {
        "product_id": "P123",
        "customer_name": "John Doe",
        "customer_email": "john@example.com",
        "customer_phone": "123-456-7890",
        "product_name": "Life Insurance",
    }
    
    masked = mask_product_data(data)
    
    assert masked["product_id"] == "P123"
    assert masked["customer_name"] == "John ***"
    assert masked["customer_email"] == "joh*@example.com"
    assert masked["customer_phone"] == "***-***-7890"
    assert masked["product_name"] == "Life Insurance"


def test_mask_product_data_with_missing_fields():
    data = {
        "product_id": "P123",
        "product_name": "Life Insurance",
    }
    
    masked = mask_product_data(data)
    
    assert masked["product_id"] == "P123"
    assert masked["product_name"] == "Life Insurance"
    assert "customer_name" not in masked
