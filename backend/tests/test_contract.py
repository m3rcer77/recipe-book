"""Контракт между frontend и backend: формат JSON, на который опирается интерфейс.

Если один из этих тестов упал — frontend (frontend/src/entities/*/api) нужно привести в соответствие.
"""
from tests.helpers import auth
from tests.test_api import make_category, recipe_payload

RECIPE_KEYS = {
    "id", "title", "description", "emoji", "cooking_time_minutes", "difficulty", "calories",
    "created_at", "author_id", "category", "ingredients", "steps",
}


def test_recipe_json_has_fields_the_frontend_reads(client, admin, user):
    category = make_category(client, admin)
    created = client.post("/recipes", json=recipe_payload(category["id"]), headers=auth(user))
    assert created.status_code == 201
    recipe = created.json()

    assert set(recipe) == RECIPE_KEYS
    assert set(recipe["category"]) == {"id", "name", "description"}
    assert set(recipe["ingredients"][0]) == {"ingredient_id", "name", "quantity"}
    assert all(isinstance(step, str) for step in recipe["steps"])
    assert recipe["author_id"] == user["user"]["id"]

    listed = client.get("/recipes").json()
    assert set(listed[0]) == RECIPE_KEYS


def test_list_accepts_page_size_100_but_not_more(client):
    assert client.get("/recipes?skip=0&limit=100").status_code == 200
    assert client.get("/recipes?limit=101").status_code == 422


def test_categories_json_shape(client, admin):
    make_category(client, admin)
    assert set(client.get("/categories").json()[0]) == {"id", "name", "description"}


def test_favorites_list_returns_recipes_with_ids(client, admin, user):
    category = make_category(client, admin)
    recipe = client.post("/recipes", json=recipe_payload(category["id"]), headers=auth(user)).json()
    uid = user["user"]["id"]
    client.put(f"/users/{uid}/favorites/{recipe['id']}", headers=auth(user))
    favorites = client.get(f"/users/{uid}/favorites", headers=auth(user)).json()
    assert [item["id"] for item in favorites] == [recipe["id"]]


def test_validation_error_names_the_field(client, admin, user):
    """Frontend по полю loc показывает «Проверьте поля: Время приготовления»."""
    category = make_category(client, admin)
    r = client.post("/recipes", json=recipe_payload(category["id"], cooking_time_minutes=0), headers=auth(user))
    assert r.status_code == 422
    detail = r.json()["detail"]
    assert isinstance(detail, list)
    assert any("cooking_time_minutes" in item["loc"] for item in detail)


def test_other_errors_have_text_detail(client, admin, user, other):
    category = make_category(client, admin)
    recipe = client.post("/recipes", json=recipe_payload(category["id"]), headers=auth(user)).json()

    responses = [
        client.post("/recipes", json=recipe_payload(category["id"])),                                  # 401
        client.delete(f"/recipes/{recipe['id']}", headers=auth(other)),                                # 403
        client.get("/recipes/9999"),                                                                   # 404
        client.post("/categories", json={"name": category["name"]}, headers=auth(admin)),              # 409
        client.post("/recipes", json=recipe_payload(9999), headers=auth(user)),                        # 400
    ]
    assert [r.status_code for r in responses] == [401, 403, 404, 409, 400]
    assert all(isinstance(r.json()["detail"], str) and r.json()["detail"] for r in responses)
