from django.urls import path
from . import views

urlpatterns = [
    # Auth Pages
    path('', views.index, name='index'),
    path('signup/', views.signup, name='signup'),
    path('login/', views.login_view, name='login'), 
    path('logout/', views.logout_view, name='logout'),
    path('forgotPassword/', views.forgotPassword, name='forgotPassword'), 
    
    # App Pages (Protected)
    path('dashboard/', views.dashboard, name='dashboard'),
    path('input/', views.user_input, name='input'),
    path('community/', views.community, name='community'),
    path('leaderboard/', views.leaderboard, name='leaderboard'),
    path('awareness/', views.awareness, name='awareness'),
    path('challenge/', views.challenge, name='challenge'),
    
    # API Routes for Authentication
    path('api/send-otp/', views.send_otp, name='send_otp'),
    path('api/register/', views.register_user, name='register_user'),
    path('api/verify-otp/', views.verify_otp, name='verify_otp'),
    path('api/login/', views.api_login, name='api_login'), 
    
    # API Routes for Forgot Password
    path('api/send-reset-otp/', views.send_reset_otp, name='send_reset_otp'),
    path('api/verify-reset-otp/', views.verify_reset_otp, name='verify_reset_otp'),
    path('api/reset-password/', views.reset_password, name='reset_password'),
    
    # API Route to Save Form Data
    path('api/save-input/', views.save_input, name='save_input'),

    # API Route to Save Form Data
    path('api/save-input/', views.save_input, name='save_input'),
    
    # API Route for Dashboard Data
    path('api/dashboard-data/', views.get_dashboard_data, name='get_dashboard_data'),

    # API Route for Leaderboard Data
    path('api/leaderboard-data/', views.get_leaderboard_data, name='get_leaderboard_data'),

    # API Route for Awareness Insights
    path('api/awareness/articles/', views.get_awareness_articles, name='get_awareness_articles'),

    # === COMMUNITY API ROUTES ===
    path('api/community/posts/', views.get_community_posts, name='get_community_posts'),
    path('api/community/create/', views.create_post, name='create_post'),
    path('api/community/like/', views.toggle_like, name='toggle_like'),
    path('api/community/comment/', views.add_comment, name='add_comment'),
    path('api/community/share/', views.share_post, name='share_post'),

    # === CHALLENGES API ROUTES ===
    path('api/challenges/', views.get_challenges, name='get_challenges'),
    path('api/challenges/toggle/', views.toggle_challenge, name='toggle_challenge'),
    path('api/challenges/create/', views.create_challenge, name='create_challenge'),
    path('api/challenges/delete/', views.delete_challenge, name='delete_challenge'),
]