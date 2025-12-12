from datetime import datetime

from app.models import Product


def test_get_products_empty(client):
    response = client.get("/api/products")
    assert response.status_code == 200
    data = response.json()
    assert data["products"] == []
    assert data["total"] == 0


def test_get_products_with_data(client, db_session):
    product = Product(
        product_id="P123",
        policy_number="POL123",
        product_name="Life Insurance",
        product_type="life",
        coverage_amount="500000",
        premium="100",
        customer_name="John Doe",
        customer_email="john@example.com",
        customer_phone="123-456-7890",
    )
    db_session.add(product)
    db_session.commit()

    response = client.get("/api/products")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1
    assert len(data["products"]) == 1
    assert data["products"][0]["product_id"] == "P123"
    assert data["products"][0]["customer_name"] == "John ***"
    assert data["products"][0]["customer_email"] == "joh*@example.com"
    assert data["products"][0]["customer_phone"] == "***-***-7890"


def test_get_product_by_id(client, db_session):
    product = Product(
        product_id="P123",
        policy_number="POL123",
        product_name="Life Insurance",
        product_type="life",
        customer_name="Alice Smith",
        customer_email="alice@example.com",
        customer_phone="9876543210",
    )
    db_session.add(product)
    db_session.commit()

    response = client.get("/api/products/P123")
    assert response.status_code == 200
    data = response.json()
    assert data["product_id"] == "P123"
    assert data["customer_name"] == "Alice *****"


def test_get_product_not_found(client):
    response = client.get("/api/products/NONEXISTENT")
    assert response.status_code == 404


def test_search_products_by_query(client, db_session):
    products = [
        Product(
            product_id="P1",
            product_name="Life Insurance",
            product_type="life",
            policy_number="POL1",
        ),
        Product(
            product_id="P2",
            product_name="Health Insurance",
            product_type="health",
            policy_number="POL2",
        ),
    ]
    for p in products:
        db_session.add(p)
    db_session.commit()

    response = client.get("/api/products?query=Life")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1
    assert data["products"][0]["product_name"] == "Life Insurance"


def test_search_products_by_type(client, db_session):
    products = [
        Product(
            product_id="P1",
            product_name="Life Insurance",
            product_type="life",
            policy_number="POL1",
        ),
        Product(
            product_id="P2",
            product_name="Health Insurance",
            product_type="health",
            policy_number="POL2",
        ),
    ]
    for p in products:
        db_session.add(p)
    db_session.commit()

    response = client.get("/api/products?product_type=health")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1
    assert data["products"][0]["product_type"] == "health"
