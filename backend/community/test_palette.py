from io import BytesIO
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework.test import APITestCase

from accounts.models import User
from community.models import PhotoSave


class PaletteTests(APITestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        settings = override_settings(MEDIA_ROOT=folder.name)
        settings.enable()
        self.addCleanup(settings.disable)
        self.alice, self.bob = [
            User.objects.create(userID=name, name=name, email=f"{name}@example.invalid")
            for name in ("alice", "bob")
        ]

    def upload(self, path, alpha=255):
        image = Image.new("RGBA", (12, 12), (255, 0, 0, alpha))
        stream = BytesIO()
        image.save(stream, format="PNG")
        photo = SimpleUploadedFile("test.png", stream.getvalue(), content_type="image/png")
        with patch("community.views.remove", return_value=image):
            return self.client.post(path, {"before_image": photo}, format="multipart")

    def test_each_user_reads_their_own_latest_result_on_both_routes(self):
        PhotoSave.objects.create()
        self.client.force_authenticate(self.alice)
        self.assertEqual(self.client.get("/palcreate/").status_code, 404)
        self.assertEqual(self.upload("/palcreate/").status_code, 200)
        first = self.client.get("/Test/").json()
        self.client.force_authenticate(self.bob)
        self.assertEqual(self.client.get("/Test/").status_code, 404)
        self.assertEqual(self.upload("/Test/").status_code, 200)
        second = self.client.get("/palcreate/").json()
        for field in ("before_image", "middle_image", "result_image"):
            self.assertNotEqual(first[field], second[field])
        self.client.force_authenticate(self.alice)
        self.assertEqual(self.client.get("/palcreate/").json(), first)

    def test_invalid_uploads_leave_previous_result_intact(self):
        self.client.force_authenticate(self.alice)
        self.assertEqual(self.upload("/palcreate/").status_code, 200)
        photo = SimpleUploadedFile("test.txt", b"not an image")
        self.assertEqual(self.client.post("/palcreate/", {"before_image": photo}).status_code, 400)
        response = self.upload("/palcreate/", alpha=0)
        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["code"], "no_foreground_colors")
        self.assertEqual(PhotoSave.objects.count(), 1)
