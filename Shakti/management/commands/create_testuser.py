from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from Shakti.models import UserProfile


class Command(BaseCommand):
    help = 'Creates a test user for development/testing purposes'

    def handle(self, *args, **kwargs):
        email    = 'testuser@vayuwatch.com'
        password = 'test@user'

        # Create or update the Django auth user
        if User.objects.filter(username=email).exists():
            user = User.objects.get(username=email)
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.WARNING(f'Test user already existed – password reset.'))
        else:
            user = User.objects.create_user(
                username=email,
                email=email,
                password=password
            )
            self.stdout.write(self.style.SUCCESS(f'Test user created successfully!'))

        # Create or update the UserProfile
        profile, created = UserProfile.objects.get_or_create(
            user=user,
            defaults={
                'full_name': 'Test User',
                'city': 'Mumbai',
                'age': 25,
                'gender': 'male',
                'occupation': 'Developer',
            }
        )
        if not created:
            profile.full_name  = 'Test User'
            profile.city       = 'Mumbai'
            profile.age        = 25
            profile.gender     = 'male'
            profile.occupation = 'Developer'
            profile.save()

        self.stdout.write(self.style.SUCCESS(
            '\n────────────────────────────────\n'
            '  ✅ Test User Ready!\n'
            '────────────────────────────────\n'
            f'  Email    : {email}\n'
            f'  Password : {password}\n'
            '────────────────────────────────\n'
        ))
