from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("Search", "0001_initial"),
    ]

    operations = [
        migrations.AddIndex(
            model_name="searchhistory",
            index=models.Index(fields=["query", "count"], name="study_query_count"),
        ),
    ]
