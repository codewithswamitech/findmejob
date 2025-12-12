def test_list_templates_empty(client):
    response = client.get("/api/templates")
    assert response.status_code == 200
    assert response.json() == []


def test_create_template(client):
    template_data = {
        "name": "Marketing Template",
        "description": "Template for marketing materials",
        "category": "marketing",
        "template_text": "Product {{product_name}} with premium {{premium}}",
    }
    
    response = client.post("/api/templates", json=template_data)
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Marketing Template"
    assert data["description"] == "Template for marketing materials"
    assert data["category"] == "marketing"
    assert "id" in data


def test_create_template_with_invalid_placeholder(client):
    template_data = {
        "name": "Invalid Template",
        "template_text": "Product {{invalid_field}}",
    }
    
    response = client.post("/api/templates", json=template_data)
    assert response.status_code == 400
    assert "invalid_field" in response.json()["detail"].lower()


def test_create_template_duplicate_name(client):
    template_data = {
        "name": "Duplicate Template",
        "template_text": "Product {{product_name}}",
    }
    
    response1 = client.post("/api/templates", json=template_data)
    assert response1.status_code == 200
    
    response2 = client.post("/api/templates", json=template_data)
    assert response2.status_code == 400


def test_get_template(client):
    template_data = {
        "name": "Test Template",
        "template_text": "Product {{product_name}}",
    }
    
    create_response = client.post("/api/templates", json=template_data)
    template_id = create_response.json()["id"]
    
    response = client.get(f"/api/templates/{template_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Template"


def test_update_template(client):
    template_data = {
        "name": "Original Template",
        "template_text": "Product {{product_name}}",
    }
    
    create_response = client.post("/api/templates", json=template_data)
    template_id = create_response.json()["id"]
    
    update_data = {
        "name": "Updated Template",
        "template_text": "Product {{product_name}} with {{premium}}",
    }
    
    response = client.put(f"/api/templates/{template_id}", json=update_data)
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Updated Template"


def test_publish_template_version(client, db_session):
    template_data = {
        "name": "Publish Template",
        "template_text": "Product {{product_name}}",
    }
    
    create_response = client.post("/api/templates", json=template_data)
    template_id = create_response.json()["id"]
    
    from app.models import PromptVersion
    version = db_session.query(PromptVersion).filter(
        PromptVersion.template_id == template_id
    ).first()
    
    response = client.post(
        f"/api/templates/{template_id}/publish?version_id={version.id}"
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "published"
    assert data["is_current"] is True
