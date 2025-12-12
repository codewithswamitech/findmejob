from app.models import Product, PromptTemplate, PromptVersion
from app.models.enums import PromptStatus


def test_create_image_request_without_template(client, db_session):
    product = Product(
        product_id="P123",
        policy_number="POL123",
        product_name="Life Insurance",
        product_type="life",
        customer_name="John Doe",
        customer_email="john@example.com",
        customer_phone="123-456-7890",
    )
    db_session.add(product)
    db_session.commit()

    request_data = {
        "product_id": "P123",
        "user_prompt": "Create a modern design",
        "options": {
            "aspect_ratio": "1:1",
            "style_preset": "photographic",
        },
    }
    
    response = client.post("/api/image-requests", json=request_data)
    assert response.status_code == 200
    data = response.json()
    assert "job_id" in data
    assert data["prompt_used"] == "Create a modern design"
    assert data["status"] == "pending"
    assert data["masked_output"] is not None
    assert data["masked_output"]["customer_name"] == "John ***"


def test_create_image_request_with_template(client, db_session):
    product = Product(
        product_id="P456",
        product_name="Health Insurance",
        product_type="health",
        premium="200",
        customer_name="Alice Smith",
        customer_email="alice@example.com",
    )
    db_session.add(product)
    db_session.commit()

    template = PromptTemplate(
        name="Marketing Template",
        description="Template for marketing",
    )
    db_session.add(template)
    db_session.commit()

    version = PromptVersion(
        template_id=template.id,
        version_number=1,
        template_text="Product: {{product_name}}, Premium: {{premium}}. {{user_prompt}}",
        placeholders=["product_name", "premium", "user_prompt"],
        status=PromptStatus.PUBLISHED,
        is_current=True,
    )
    db_session.add(version)
    db_session.commit()

    request_data = {
        "product_id": "P456",
        "template_id": template.id,
        "user_prompt": "Make it professional",
        "options": {
            "aspect_ratio": "16:9",
            "style_preset": "corporate",
        },
    }
    
    response = client.post("/api/image-requests", json=request_data)
    assert response.status_code == 200
    data = response.json()
    assert "job_id" in data
    assert "Product: Health Insurance" in data["prompt_used"]
    assert "Premium: 200" in data["prompt_used"]
    assert "Make it professional" in data["prompt_used"]


def test_create_image_request_missing_product(client):
    request_data = {
        "product_id": "NONEXISTENT",
        "user_prompt": "Test",
        "options": {
            "aspect_ratio": "1:1",
            "style_preset": "photographic",
        },
    }
    
    response = client.post("/api/image-requests", json=request_data)
    assert response.status_code == 400


def test_get_image_request(client, db_session):
    product = Product(
        product_id="P789",
        product_name="Auto Insurance",
        product_type="auto",
    )
    db_session.add(product)
    db_session.commit()

    request_data = {
        "product_id": "P789",
        "user_prompt": "Test request",
        "options": {
            "aspect_ratio": "1:1",
            "style_preset": "photographic",
        },
    }
    
    create_response = client.post("/api/image-requests", json=request_data)
    job_id = create_response.json()["job_id"]
    
    response = client.get(f"/api/image-requests/{job_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["job_id"] == job_id
    assert data["prompt_used"] == "Test request"


def test_get_image_request_not_found(client):
    response = client.get("/api/image-requests/nonexistent-job-id")
    assert response.status_code == 404
