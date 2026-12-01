"""Home remedies list."""
def test_remedies_page_lists_all_curated_remedies(client):
    # Regression: the list used to be capped at 30, hiding most remedies.
    from app.services.remedies import ALL_CURATED_REMEDIES
    assert len(client.get("/api/remedies").json()) >= len(ALL_CURATED_REMEDIES)
