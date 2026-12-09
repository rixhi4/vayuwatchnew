from django.contrib import admin
from .models import UserProfile, DailyEmission, CommunityPost, PostComment, AwarenessArticle, Challenge, ChallengeTracker

# admin.site.register(UserProfile)
# admin.site.register(DailyEmission)

# from django.contrib import admin
# from .models import UserProfile, DailyEmission

class UserProfileAdmin(admin.ModelAdmin):
    # This forces the un-editable signup_date to show up inside the user's profile form
    readonly_fields = ('signup_date',)
    
    # This (optional but helpful) makes the columns show up on the main list view too
    list_display = ('full_name', 'user', 'city', 'signup_date')

# Register your models using the custom view
admin.site.register(UserProfile, UserProfileAdmin)
admin.site.register(DailyEmission)
admin.site.register(CommunityPost)
admin.site.register(PostComment)
admin.site.register(AwarenessArticle)
# admin.site.register(Challenge)
# admin.site.register(ChallengeTracker)

@admin.register(Challenge)
class ChallengeAdmin(admin.ModelAdmin):
    list_display = ('title', 'difficulty', 'duration_days', 'is_global', 'creator', 'timestamp')
    list_filter = ('is_global', 'difficulty', 'duration_days')
    search_fields = ('title', 'description')

@admin.register(ChallengeTracker)
class ChallengeTrackerAdmin(admin.ModelAdmin):
    list_display = ('user', 'challenge', 'progress', 'is_active', 'joined_at')
    list_filter = ('is_active', 'joined_at')

