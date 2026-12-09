from django.apps import AppConfig


class ShaktiConfig(AppConfig):
    name = 'shakti'
    # Keep database table/migration label as 'Urja' so existing db.sqlite3 data & migrations remain compatible
    label = 'Urja'
