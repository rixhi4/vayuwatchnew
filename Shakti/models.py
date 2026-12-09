from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    full_name = models.CharField(max_length=150)
    city = models.CharField(max_length=100)
    age = models.IntegerField()
    gender = models.CharField(max_length=50)
    occupation = models.CharField(max_length=100)
    
    # NEW: Automatically saves the exact date and time they created the account
    signup_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.full_name

class DailyEmission(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    date = models.DateField(default=timezone.now)
    
    # Transport
    fuel_type = models.CharField(max_length=50, default='petrol')
    vehicle_type = models.CharField(max_length=50, default='car')
    distance_km = models.FloatField(default=0.0)
    
    # Food
    veg_meals = models.IntegerField(default=0)
    nonveg_meals = models.IntegerField(default=0)
    vegan_meals = models.IntegerField(default=0)
    
    # Plastic
    plastic_small = models.IntegerField(default=0)
    plastic_large = models.IntegerField(default=0)
    
    # Water
    water_shower_min = models.IntegerField(default=0)
    water_flush_count = models.IntegerField(default=0)
    water_other_liters = models.FloatField(default=0.0)
    
    # Electricity & Appliances
    elec_meter_kwh = models.FloatField(default=0.0)
    ac_hr = models.IntegerField(default=0)
    ac_min = models.IntegerField(default=0)
    cooler_hr = models.IntegerField(default=0)
    cooler_min = models.IntegerField(default=0)
    fan_hr = models.IntegerField(default=0)
    fan_min = models.IntegerField(default=0)
    light_hr = models.IntegerField(default=0)
    light_min = models.IntegerField(default=0)
    micro_hr = models.IntegerField(default=0)
    micro_min = models.IntegerField(default=0)
    tv_hr = models.IntegerField(default=0)
    tv_min = models.IntegerField(default=0)
    fridge_hr = models.IntegerField(default=0)
    fridge_min = models.IntegerField(default=0)
    wash_hr = models.IntegerField(default=0)
    wash_min = models.IntegerField(default=0)
    pc_hr = models.IntegerField(default=0)
    pc_min = models.IntegerField(default=0)
    
    # Total calculation
    total_co2 = models.FloatField(default=0.0)

    def __str__(self):
        return f"{self.user.username} | {self.date.strftime('%Y-%m-%d')}"
    


# Add this to the bottom of your models.py
class CommunityPost(models.Model):
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    # ManyToMany field lets us track exactly which users liked this post
    likes = models.ManyToManyField(User, related_name='liked_posts', blank=True)
    shares = models.IntegerField(default=0)

    class Meta:
        ordering = ['-timestamp'] # Always show newest posts at the top

    def __str__(self):
        return f"{self.author.username} - {self.content[:30]}"

class PostComment(models.Model):
    post = models.ForeignKey(CommunityPost, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['timestamp'] # Oldest comments at the top

    def __str__(self):
        return f"{self.author.username} on {self.post.id}"


class AwarenessArticle(models.Model):
    title = models.CharField(max_length=255, help_text="Maximum 5 words recommended")
    content = models.TextField(help_text="Maximum 20 words recommended")
    source_link = models.URLField(help_text="Link to the original article source website")
    timestamp = models.DateTimeField(auto_now_add=True)  # Automatically records creation time

    class Meta:
        ordering = ['-timestamp']  # Always shows the freshest insights first

    def __str__(self):
        return f"{self.title[:20]}..."


class Challenge(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    # BUG 3 FIXED: Changed to IntegerField for math calculations
    duration_days = models.IntegerField(default=7) 
    difficulty = models.CharField(max_length=50)
    emoji = models.CharField(max_length=10, default='🚩')
    is_global = models.BooleanField(default=False)
    creator = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='created_challenges')
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        scope = "Global" if self.is_global else f"User: {self.creator.username}"
        return f"[{scope}] {self.title}"

class ChallengeTracker(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='challenge_participations')
    challenge = models.ForeignKey(Challenge, on_delete=models.CASCADE, related_name='user_tracks')
    progress = models.IntegerField(default=0)
    # BUG 5 FIXED: This timestamp is now used to track real progress!
    joined_at = models.DateTimeField(auto_now_add=True) 
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ('user', 'challenge')

    def __str__(self):
        return f"{self.user.username} tracking {self.challenge.title}"