import calendar # Add this at the very top of your views.py file if not already there!
from datetime import date
import random
import json
from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.contrib.auth.models import User
from django.contrib.auth import login, logout
from django.core.mail import send_mail
from django.conf import settings
from .models import UserProfile
from django.contrib.auth import login, authenticate # Added authenticate here

from .models import DailyEmission
from django.contrib.auth.decorators import login_required
from django.utils import timezone

from datetime import timedelta
from django.db.models import Sum

from .models import CommunityPost, PostComment, AwarenessArticle
from .models import Challenge, ChallengeTracker 

def index(request):
    return render(request, 'index.html')

def signup(request):
    return render(request, 'signup.html')


def login_view(request):
    return render(request, 'login.html')

def forgotPassword(request): # <--- UPDATED HERE
    return render(request, 'forgotPassword.html')


# --- PROTECTED APP PAGES ---
@login_required(login_url='/login/')
def dashboard(request):
    profile = getattr(request.user, 'userprofile', None)
    return render(request, 'dashboard.html', {'profile': profile})

@login_required(login_url='/login/')
def user_input(request):
    profile = getattr(request.user, 'userprofile', None)
    return render(request, 'input.html', {'profile': profile})

@login_required(login_url='/login/')
def community(request):
    profile = getattr(request.user, 'userprofile', None)
    return render(request, 'community.html', {'profile': profile})

@login_required(login_url='/login/')
def leaderboard(request):
    profile = getattr(request.user, 'userprofile', None)
    return render(request, 'leaderboard.html', {'profile': profile})

@login_required(login_url='/login/')
def awareness(request):
    profile = getattr(request.user, 'userprofile', None)
    return render(request, 'awareness.html', {'profile': profile})

@login_required(login_url='/login/')
def challenge(request):
    profile = getattr(request.user, 'userprofile', None)
    return render(request, 'challenge.html', {'profile': profile})

# --- STEP 1: SEND REAL OTP EMAIL ---
def send_otp(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        
        # 1. Check if user already exists
        if User.objects.filter(username=email).exists() or User.objects.filter(email=email).exists():
            return JsonResponse({'success': False, 'message': 'An account with this email already exists!'})
        
        # 2. Generate 6-digit OTP
        otp = str(random.randint(100000, 999999))
        
        # 3. Save OTP in server session
        request.session['signup_otp'] = otp
        request.session['signup_email'] = email
        request.session['is_email_verified'] = False # Reset verification status
        
        # 4. Send the Email
        subject = 'VayuWatch - Verify Your Email'
        message = f'Hello!\n\nYour One-Time Password (OTP) for VayuWatch is: {otp}\n\nThis code will expire soon. Please do not share this code with anyone.\n\nWelcome to a greener future!'
        from_email = settings.EMAIL_HOST_USER
        recipient_list = [email]
        
        try:
            send_mail(subject, message, from_email, recipient_list, fail_silently=False)
            return JsonResponse({'success': True, 'message': 'OTP sent successfully to your email!'})
        except Exception as e:
            return JsonResponse({'success': False, 'message': 'Failed to send email. Check backend settings.'})
            
    return JsonResponse({'success': False, 'message': 'Invalid request.'})


# --- STEP 2: VERIFY THE OTP ---
def verify_otp(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        otp = data.get('otp')
        
        # Check against session data
        if request.session.get('signup_email') == email and request.session.get('signup_otp') == otp:
            # Mark the session as verified!
            request.session['is_email_verified'] = True
            return JsonResponse({'success': True, 'message': 'Email verified successfully!'})
        
        return JsonResponse({'success': False, 'message': 'Invalid or expired OTP.'})


# --- STEP 3: FINAL REGISTRATION ---
def register_user(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        
        # Security Check: Ensure the email was successfully verified in Step 2
        session_email = request.session.get('signup_email')
        is_verified = request.session.get('is_email_verified')
        
        if not is_verified or session_email != email:
            return JsonResponse({'success': False, 'message': 'Unauthorized. Please verify your email first.'})
        
        try:
            # Create standard Django User
            user = User.objects.create_user(
                username=email, 
                email=email, 
                password=data.get('password')
            )
            
            # Create Custom UserProfile with extra details
            UserProfile.objects.create(
                user=user,
                full_name=data.get('full_name'),
                city=data.get('city'),
                age=data.get('age'),
                gender=data.get('gender'),
                occupation=data.get('occupation')
            )
            
            # Clean up session for security
            del request.session['signup_otp']
            del request.session['signup_email']
            del request.session['is_email_verified']
            
            # Log the user in automatically
            login(request, user)
            
            return JsonResponse({'success': True, 'message': 'Account successfully created!'})
        except Exception as e:
            return JsonResponse({'success': False, 'message': str(e)})
            
    return JsonResponse({'success': False, 'message': 'Invalid request.'})


# --- LOGIN API ---
def api_login(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        
        # Django's authenticate checks if the username (which we set as email) and password match the database
        user = authenticate(request, username=email, password=password)
        
        if user is not None:
            # Valid credentials, log the user into the session
            login(request, user)
            
            # Fetch the user's name from UserProfile to say hello!
            try:
                profile = UserProfile.objects.get(user=user)
                name = profile.full_name
            except UserProfile.DoesNotExist:
                name = email.split('@')[0]
                
            return JsonResponse({
                'success': True, 
                'message': 'Login successful!',
                'user_name': name,
                'user_email': email
            })
        else:
            # Invalid credentials
            return JsonResponse({'success': False, 'message': 'Invalid email or password.'})
            
    return JsonResponse({'success': False, 'message': 'Invalid request.'})


# --- STEP 1: SEND FORGOT PASSWORD OTP ---
def send_reset_otp(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        
        # Check if user exists (Opposite of signup!)
        if not User.objects.filter(username=email).exists() and not User.objects.filter(email=email).exists():
            return JsonResponse({'success': False, 'message': 'No account found with this email!'})
        
        # Generate 6-digit OTP
        otp = str(random.randint(100000, 999999))
        
        # Save OTP in server session
        request.session['reset_otp'] = otp
        request.session['reset_email'] = email
        request.session['is_reset_verified'] = False
        
        # Send the Email
        subject = 'VayuWatch - Password Reset Request'
        message = f'Hello,\n\nWe received a request to reset your password. Your One-Time Password (OTP) is: {otp}\n\nIf you did not request this, please ignore this email.'
        from_email = settings.EMAIL_HOST_USER
        recipient_list = [email]
        
        try:
            send_mail(subject, message, from_email, recipient_list, fail_silently=False)
            return JsonResponse({'success': True, 'message': 'Reset OTP sent to your email!'})
        except Exception as e:
            return JsonResponse({'success': False, 'message': 'Failed to send email.'})
            
    return JsonResponse({'success': False, 'message': 'Invalid request.'})

# --- STEP 2: VERIFY FORGOT PASSWORD OTP ---
def verify_reset_otp(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        otp = data.get('otp')
        
        if request.session.get('reset_email') == email and request.session.get('reset_otp') == otp:
            request.session['is_reset_verified'] = True
            return JsonResponse({'success': True, 'message': 'OTP verified successfully!'})
        
        return JsonResponse({'success': False, 'message': 'Invalid or expired OTP.'})

# --- STEP 3: SAVE NEW PASSWORD ---
def reset_password(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        new_password = data.get('new_password')
        
        # Security Check
        is_verified = request.session.get('is_reset_verified')
        session_email = request.session.get('reset_email')
        
        if not is_verified or session_email != email:
            return JsonResponse({'success': False, 'message': 'Unauthorized. Please verify OTP first.'})
        
        try:
            # Find user and update password
            user = User.objects.get(email=email)
            user.set_password(new_password)
            user.save()
            
            # Clean up session
            del request.session['reset_otp']
            del request.session['reset_email']
            del request.session['is_reset_verified']
            
            return JsonResponse({'success': True, 'message': 'Password successfully reset!'})
        except User.DoesNotExist:
            return JsonResponse({'success': False, 'message': 'User not found.'})
            
    return JsonResponse({'success': False, 'message': 'Invalid request.'})




# --- API: SAVE USER'S CARBON INPUT ---
@login_required(login_url='/login/')
def save_input(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        
        def get_float(val):
            try: return float(val) if val else 0.0
            except: return 0.0
            
        def get_int(val):
            try: return int(val) if val else 0
            except: return 0
            
        today = timezone.localdate()
        
        defaults_data = {
            'fuel_type': data.get('fuel_type', 'petrol'),
            'vehicle_type': data.get('vehicle_type', 'car'),
            'distance_km': get_float(data.get('distance_km')),
            'veg_meals': get_int(data.get('veg_meals')),
            'nonveg_meals': get_int(data.get('nonveg_meals')),
            'vegan_meals': get_int(data.get('vegan_meals')),
            'plastic_small': get_int(data.get('plastic_small')),
            'plastic_large': get_int(data.get('plastic_large')),
            'water_shower_min': get_int(data.get('water_shower_min')),
            'water_flush_count': get_int(data.get('water_flush_count')),
            'water_other_liters': get_float(data.get('water_other_liters')),
            'elec_meter_kwh': get_float(data.get('elec_meter_kwh')),
            'ac_hr': get_int(data.get('ac_hr')), 'ac_min': get_int(data.get('ac_min')),
            'cooler_hr': get_int(data.get('cooler_hr')), 'cooler_min': get_int(data.get('cooler_min')),
            'fan_hr': get_int(data.get('fan_hr')), 'fan_min': get_int(data.get('fan_min')),
            'light_hr': get_int(data.get('light_hr')), 'light_min': get_int(data.get('light_min')),
            'micro_hr': get_int(data.get('micro_hr')), 'micro_min': get_int(data.get('micro_min')),
            'tv_hr': get_int(data.get('tv_hr')), 'tv_min': get_int(data.get('tv_min')),
            'fridge_hr': get_int(data.get('fridge_hr')), 'fridge_min': get_int(data.get('fridge_min')),
            'wash_hr': get_int(data.get('wash_hr')), 'wash_min': get_int(data.get('wash_min')),
            'pc_hr': get_int(data.get('pc_hr')), 'pc_min': get_int(data.get('pc_min')),
            'total_co2': get_float(data.get('total_co2'))
        }
        
        # 1. Fetch all records for the user for today
        existing_records = DailyEmission.objects.filter(user=request.user, date=today)
        
        if existing_records.exists():
            # 2. Update the first record found
            record_to_update = existing_records.first()
            for key, value in defaults_data.items():
                setattr(record_to_update, key, value)
            record_to_update.save()
            
            # 3. Clean up any accidental duplicates (Fixes the crash)
            if existing_records.count() > 1:
                for extra_record in existing_records[1:]:
                    extra_record.delete()
                    
            msg = 'Input updated successfully for today!'
        else:
            # 4. If no records exist for today, create a new one
            DailyEmission.objects.create(user=request.user, date=today, **defaults_data)
            msg = 'First input of the day saved!'
            
        return JsonResponse({'success': True, 'message': msg})
        
    return JsonResponse({'success': False, 'message': 'Invalid request.'})




# --- API: FETCH USER DASHBOARD DATA ---
@login_required(login_url='/login/')
def get_dashboard_data(request):
    today = timezone.localdate()
    yesterday = today - timedelta(days=1)
    
    # BULLETPROOF HELPERS: Converts old legacy NULL database values safely to 0
    def safe_float(val):
        return float(val) if val is not None else 0.0
    def safe_int(val):
        return int(val) if val is not None else 0
    
    # 1. Today's & Yesterday's Data
    today_record = DailyEmission.objects.filter(user=request.user, date=today).first()
    today_co2 = safe_float(today_record.total_co2) if today_record else 0.0
    
    yesterday_record = DailyEmission.objects.filter(user=request.user, date=yesterday).first()
    yesterday_co2 = safe_float(yesterday_record.total_co2) if yesterday_record else 0.0
    
    # 2. Weekly Data (Last 7 Days)
    last_7_days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    weekly_records = DailyEmission.objects.filter(user=request.user, date__in=last_7_days)
    weekly_total = sum([safe_float(r.total_co2) for r in weekly_records])
    
    prev_7_days = [today - timedelta(days=i) for i in range(13, 6, -1)]
    prev_weekly_records = DailyEmission.objects.filter(user=request.user, date__in=prev_7_days)
    prev_weekly_total = sum([safe_float(r.total_co2) for r in prev_weekly_records])
    
    # 3. Line Chart Tabs (Days, Weeks, Months)
    # Tab 1: Days
    trend_days_labels = [d.strftime('%a') for d in last_7_days] 
    trend_days_data = []
    for d in last_7_days:
        rec = weekly_records.filter(date=d).first()
        trend_days_data.append(safe_float(rec.total_co2) if rec else 0.0)
    
    # Tab 2: Last 4 Weeks
    trend_weeks_labels = []
    trend_weeks_data = []
    for i in range(3, -1, -1):
        start = today - timedelta(days=(i*7)+6)
        end = today - timedelta(days=i*7)
        trend_weeks_labels.append(f"{start.strftime('%b %d')}")
        week_recs = DailyEmission.objects.filter(user=request.user, date__range=[start, end])
        trend_weeks_data.append(sum([safe_float(r.total_co2) for r in week_recs]))

    # Tab 3 & Bar Chart: All 12 Months of current year
    year_records = DailyEmission.objects.filter(user=request.user, date__year=today.year)
    trend_months_data = [0.0] * 12
    bar_transport = [0.0] * 12
    bar_food = [0.0] * 12
    bar_energy = [0.0] * 12
    
    for r in year_records:
        m_idx = r.date.month - 1 # 0 for Jan, 11 for Dec
        
        factor = 0.21
        if r.vehicle_type == 'car':
            if r.fuel_type == 'diesel': factor = 0.25
            elif r.fuel_type == 'ev': factor = 0.05
            elif r.fuel_type == 'cng': factor = 0.16
            
        dist = safe_float(r.distance_km)
        trans = dist * factor if r.vehicle_type == 'car' else (dist * 0.08 if r.vehicle_type == 'bike' else (dist * 0.04 if r.vehicle_type in ['bus', 'Metro', 'train'] else 0.0))
        
        food = (safe_int(r.veg_meals) * 1.7) + (safe_int(r.nonveg_meals) * 5.5) + (safe_int(r.vegan_meals) * 0.9)
        
        appEnergy = (safe_int(r.ac_hr) + safe_int(r.ac_min)/60)*1.5 + \
                    (safe_int(r.cooler_hr) + safe_int(r.cooler_min)/60)*0.2 + \
                    (safe_int(r.fan_hr) + safe_int(r.fan_min)/60)*0.075 + \
                    (safe_int(r.light_hr) + safe_int(r.light_min)/60)*0.04 + \
                    (safe_int(r.micro_hr) + safe_int(r.micro_min)/60)*1.2 + \
                    (safe_int(r.tv_hr) + safe_int(r.tv_min)/60)*0.1 + \
                    (safe_int(r.fridge_hr) + safe_int(r.fridge_min)/60)*0.15 + \
                    (safe_int(r.wash_hr) + safe_int(r.wash_min)/60)*0.5 + \
                    (safe_int(r.pc_hr) + safe_int(r.pc_min)/60)*0.1
                    
        energy = (safe_float(r.elec_meter_kwh) + appEnergy) * 0.82
        
        bar_transport[m_idx] += trans
        bar_food[m_idx] += food
        bar_energy[m_idx] += energy
        trend_months_data[m_idx] += safe_float(r.total_co2)
    
    # --- Corrected EPA Tree Calculation Logic ---
    annual_tree_capacity = 22.0 # kg of CO2 absorbed by one tree per year
    
    # Calculate capacities per timeframe
    daily_capacity = annual_tree_capacity / 365.0
    weekly_capacity = daily_capacity * 7.0
    monthly_capacity = annual_tree_capacity / 12.0
    
    # Get current month's total from your existing trend data
    monthly_total = trend_months_data[today.month - 1]
    
    # Calculate trees needed for exact timeframe offsets
    trees_needed_daily = round(today_co2 / daily_capacity, 1) if daily_capacity > 0 else 0
    trees_needed_weekly = round(weekly_total / weekly_capacity, 1) if weekly_capacity > 0 else 0
    trees_needed_monthly = round(monthly_total / monthly_capacity, 1) if monthly_capacity > 0 else 0

    # 4. Dashboard Gamification logic
    avg_daily = weekly_total / 7 if weekly_records.exists() else 0
    eco_score = max(0, min(100, int(100 - (avg_daily * 2)))) if today_record else 0

    # 4. Calculate TRUE Consecutive Streak & Title
    dates = list(DailyEmission.objects.filter(user=request.user).order_by('-date').values_list('date', flat=True).distinct())
    streak = 0
    check_date = today
    if dates and dates[0] == today: pass
    elif dates and dates[0] == today - timedelta(days=1): check_date = today - timedelta(days=1)
    
    for d in dates:
        if d == check_date:
            streak += 1
            check_date -= timedelta(days=1)
        elif d > check_date: continue
        else: break
            
    # YOUR CUSTOM TITLE LOGIC
    if streak >= 30: user_title = "🌍 Eco Master"
    elif streak >= 7: user_title = "🌿 Green Warrior"
    elif streak >= 3: user_title = "🌱 Eco Starter"
    else: user_title = "🌱 Seedling"
    
    return JsonResponse({
        'success': True,
        'today_co2': round(today_co2, 1),
        'yesterday_co2': round(yesterday_co2, 1),
        'weekly_total': round(weekly_total, 1),
        'prev_weekly_total': round(prev_weekly_total, 1),
        
        # New Interactive Tree Data
        'trees_needed_daily': trees_needed_daily,
        'trees_needed_weekly': trees_needed_weekly,
        'trees_needed_monthly': trees_needed_monthly,
        
        'eco_score': eco_score,
        'streaks': DailyEmission.objects.filter(user=request.user, date__month=today.month).count(),
        
        # Tab Data
        'trend_days_labels': trend_days_labels, 'trend_days_data': [round(x,1) for x in trend_days_data],
        'trend_weeks_labels': trend_weeks_labels, 'trend_weeks_data': [round(x,1) for x in trend_weeks_data],
        'trend_months_data': [round(x,1) for x in trend_months_data],
        
        # Bar Chart Data
        'bar_transport': [round(x,1) for x in bar_transport],
        'bar_food': [round(x,1) for x in bar_food],
        'bar_energy': [round(x,1) for x in bar_energy],

        'streaks': streak,
        'user_title': user_title,
    })





# --- COMMUNITY APIs ---
from .models import CommunityPost, PostComment

@login_required(login_url='/login/')
def get_community_posts(request):
    posts = CommunityPost.objects.all()
    data = []
    
    for p in posts:
        # Get author details (fallback to username if no profile)
        profile = getattr(p.author, 'userprofile', None)
        author_name = profile.full_name if profile else p.author.username
        author_city = profile.city if profile else "Global Citizen"
        initials = "".join([w[0] for w in author_name.split()[:2]]).upper()[:2]

        # Gather Comments
        comments = []
        for c in p.comments.all():
            c_prof = getattr(c.author, 'userprofile', None)
            c_name = c_prof.full_name if c_prof else c.author.username
            c_init = "".join([w[0] for w in c_name.split()[:2]]).upper()[:2]
            comments.append({
                'id': c.id, 'author_name': c_name, 'initials': c_init,
                'content': c.content, 'timestamp': c.timestamp.strftime("%b %d, %I:%M %p")
            })

        data.append({
            'id': p.id,
            'author_name': author_name,
            'initials': initials,
            'location': author_city,
            'content': p.content,
            'timestamp': p.timestamp.strftime("%b %d, %Y • %I:%M %p"),
            'likes_count': p.likes.count(),
            'is_liked': p.likes.filter(id=request.user.id).exists(),
            'shares_count': p.shares,
            'comments': comments
        })
        
    return JsonResponse({'success': True, 'posts': data})

@login_required(login_url='/login/')
def create_post(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        content = data.get('content', '').strip()
        if content:
            CommunityPost.objects.create(author=request.user, content=content)
            return JsonResponse({'success': True, 'message': 'Post created!'})
    return JsonResponse({'success': False, 'message': 'Invalid post'})

@login_required(login_url='/login/')
def toggle_like(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        post_id = data.get('post_id')
        post = CommunityPost.objects.get(id=post_id)
        
        if post.likes.filter(id=request.user.id).exists():
            post.likes.remove(request.user) # Unlike
            liked = False
        else:
            post.likes.add(request.user) # Like
            liked = True
            
        return JsonResponse({'success': True, 'likes': post.likes.count(), 'liked': liked})
    return JsonResponse({'success': False})

@login_required(login_url='/login/')
def add_comment(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        post = CommunityPost.objects.get(id=data.get('post_id'))
        PostComment.objects.create(post=post, author=request.user, content=data.get('content'))
        return JsonResponse({'success': True})
    return JsonResponse({'success': False})

@login_required(login_url='/login/')
def share_post(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        post = CommunityPost.objects.get(id=data.get('post_id'))
        post.shares += 1
        post.save()
        return JsonResponse({'success': True, 'shares': post.shares})
    return JsonResponse({'success': False})


# # --- API: FETCH LEADERBOARD DATA ---
# @login_required(login_url='/login/')
# def get_leaderboard_data(request):
#     today = timezone.localdate()
    
#     def safe_float(val):
#         return float(val) if val is not None else 0.0

#     users = User.objects.all()
#     leaderboard_list = []
    
#     for u in users:
#         # 1. Calculate Exact Streak
#         dates = list(DailyEmission.objects.filter(user=u).order_by('-date').values_list('date', flat=True).distinct())
#         streak = 0
#         check_date = today
        
#         if dates and dates[0] == today:
#             pass
#         elif dates and dates[0] == today - timedelta(days=1):
#             check_date = today - timedelta(days=1)
        
#         for d in dates:
#             if d == check_date:
#                 streak += 1
#                 check_date -= timedelta(days=1)
#             elif d > check_date:
#                 continue
#             else:
#                 break
                
#         # 2. Calculate Eco Score (EXACT SAME LOGIC AS DASHBOARD)
#         today_record = DailyEmission.objects.filter(user=u, date=today).first()
#         last_7_days = [today - timedelta(days=i) for i in range(6, -1, -1)]
#         weekly_records = DailyEmission.objects.filter(user=u, date__in=last_7_days)
#         weekly_total = sum([safe_float(r.total_co2) for r in weekly_records])
        
#         avg_daily = weekly_total / 7 if weekly_records.exists() else 0
#         eco_score = max(0, min(100, int(100 - (avg_daily * 2)))) if today_record else 0

#         # 3. Calculate Monthly CO2
#         monthly_recs = DailyEmission.objects.filter(user=u, date__month=today.month, date__year=today.year)
#         total_co2 = sum([safe_float(r.total_co2) for r in monthly_recs])
                
#         # 4. Get profile details
#         profile = getattr(u, 'userprofile', None)
#         name = profile.full_name if profile else u.username
#         city = profile.city if profile else "Global"
#         initials = "".join([w[0] for w in name.split()[:2]]).upper()[:2]
        
#         if streak >= 30: title = "🌍 Eco Master"
#         elif streak >= 7: title = "🌿 Green Warrior"
#         elif streak >= 3: title = "🌱 Eco Starter"
#         else: title = "🌱 Seedling"
        
#         leaderboard_list.append({
#             'id': u.id,
#             'name': name,
#             'initials': initials,
#             'city': city,
#             'co2': round(total_co2, 1),
#             'streak': streak,
#             'eco_score': eco_score, # Passed to the frontend
#             'title': title
#         })

#     # 5. NEW RANKING LOGIC: 
#     # Primary: Highest Eco Score
#     # Secondary (Tie-Breaker): Highest Streak
#     # Tertiary (Tie-Breaker): Lowest CO2
#     leaderboard_list.sort(key=lambda x: (-x['eco_score'], -x['streak'], x['co2']))
    
#     # 6. Get Logged-In User's Personal Stats
#     user_rank = 0
#     user_data = None
#     for idx, item in enumerate(leaderboard_list):
#         if item['id'] == request.user.id:
#             user_rank = idx + 1
#             user_data = item
#             break
            
#     if not user_data: 
#         user_data = { 'streak': 0, 'title': '🌱 Seedling', 'co2': 0, 'eco_score': 0 }
        
#     total_users = len(leaderboard_list)
#     top_percent = max(1, int((user_rank / total_users) * 100)) if total_users > 0 else 1

#     import calendar # Add this at the very top of your views.py file if not already there!

#     # ... [Keep your other leaderboard logic above this] ...

#     # 7. Generate TRUE Monthly Heatmap (Current Calendar Month)
#     # 7. Generate 3-Month Heatmap Data (To match your CSS grid!)
#     heatmap_data = []
#     for i in range(2, -1, -1):
#         target_month = today.month - i
#         target_year = today.year
#         if target_month <= 0:
#             target_month += 12
#             target_year -= 1
            
#         _, num_days = calendar.monthrange(target_year, target_month)
#         month_name = calendar.month_abbr[target_month]
        
#         month_days = []
#         for day in range(1, num_days + 1):
#             d = date(target_year, target_month, day)
#             if d > today:
#                 month_days.append({'date': d.strftime('%b %d'), 'logged': False, 'is_future': True})
#             else:
#                 logged = DailyEmission.objects.filter(user=request.user, date=d).exists()
#                 month_days.append({'date': d.strftime('%b %d'), 'logged': logged, 'is_future': False})
                
#         heatmap_data.append({
#             'month': month_name,
#             'days': month_days,
#             'total_days': num_days
#         })

#     return JsonResponse({
#         'success': True,
#         'my_id': request.user.id,
#         'user_rank': user_rank,
#         'total_users': total_users,
#         'top_percent': top_percent,
#         'user_streak': user_data['streak'],
#         'user_title': user_data['title'],
#         'top_15': leaderboard_list[:15], 
#         'heatmap': heatmap_data # Now sending an array of 3 months!
#     })

# --- API: FETCH LEADERBOARD DATA ---
@login_required(login_url='/login/')
def get_leaderboard_data(request):
    today = timezone.localdate()
    import calendar
    from datetime import date
    
    # NEW: Grab the dynamic filters from the Javascript request
    scope = request.GET.get('scope', 'global')
    try:
        heatmap_offset = int(request.GET.get('heatmap_offset', 0))
    except ValueError:
        heatmap_offset = 0
        
    def safe_float(val):
        return float(val) if val is not None else 0.0

    # 1. Scope Filtering (Global vs Local City)
    user_profile = getattr(request.user, 'userprofile', None)
    user_city = user_profile.city if user_profile else "Global"

    if scope == 'local' and user_city and user_city.lower() != "global":
        users = User.objects.filter(userprofile__city__iexact=user_city)
    else:
        users = User.objects.all()

    leaderboard_list = []
    
    for u in users:
        # Calculate Exact Streak
        dates = list(DailyEmission.objects.filter(user=u).order_by('-date').values_list('date', flat=True).distinct())
        streak = 0
        check_date = today
        if dates and dates[0] == today: pass
        elif dates and dates[0] == today - timedelta(days=1): check_date = today - timedelta(days=1)
        for d in dates:
            if d == check_date:
                streak += 1
                check_date -= timedelta(days=1)
            elif d > check_date: continue
            else: break
                
        # Calculate Eco Score
        today_record = DailyEmission.objects.filter(user=u, date=today).first()
        last_7_days = [today - timedelta(days=i) for i in range(6, -1, -1)]
        weekly_records = DailyEmission.objects.filter(user=u, date__in=last_7_days)
        weekly_total = sum([safe_float(r.total_co2) for r in weekly_records])
        avg_daily = weekly_total / 7 if weekly_records.exists() else 0
        eco_score = max(0, min(100, int(100 - (avg_daily * 2)))) if today_record else 0

        # Calculate Monthly CO2
        monthly_recs = DailyEmission.objects.filter(user=u, date__month=today.month, date__year=today.year)
        total_co2 = sum([safe_float(r.total_co2) for r in monthly_recs])
                
        # Get profile details
        profile = getattr(u, 'userprofile', None)
        name = profile.full_name if profile else u.username
        city = profile.city if profile else "Global"
        initials = "".join([w[0] for w in name.split()[:2]]).upper()[:2]
        
        if streak >= 30: title = "🌍 Eco Master"
        elif streak >= 7: title = "🌿 Green Warrior"
        elif streak >= 3: title = "🌱 Eco Starter"
        else: title = "🌱 Seedling"
        
        leaderboard_list.append({
            'id': u.id, 'name': name, 'initials': initials, 'city': city,
            'co2': round(total_co2, 1), 'streak': streak, 'eco_score': eco_score, 'title': title
        })

    # Rank Users
    leaderboard_list.sort(key=lambda x: (-x['eco_score'], -x['streak'], x['co2']))
    
    # Get Logged-In User's Personal Stats
    user_rank = 0
    user_data = None
    for idx, item in enumerate(leaderboard_list):
        if item['id'] == request.user.id:
            user_rank = idx + 1
            user_data = item
            break
            
    if not user_data: 
        user_data = { 'streak': 0, 'title': '🌱 Seedling', 'co2': 0, 'eco_score': 0 }
        
    total_users = len(leaderboard_list)
    top_percent = max(1, int((user_rank / total_users) * 100)) if total_users > 0 else 1

    # NEW: Dynamic Shiftable 3-Month Heatmap
    heatmap_data = []
    for i in range(2, -1, -1):
        # Calculate exactly which month we should be looking at based on the offset
        total_months_back = i + (heatmap_offset * 3)
        target_month = today.month - total_months_back
        target_year = today.year
        
        while target_month <= 0:
            target_month += 12
            target_year -= 1
            
        _, num_days = calendar.monthrange(target_year, target_month)
        month_name = calendar.month_abbr[target_month]
        
        month_days = []
        for day in range(1, num_days + 1):
            d = date(target_year, target_month, day)
            if d > today:
                month_days.append({'date': d.strftime('%b %d'), 'logged': False, 'is_future': True})
            else:
                logged = DailyEmission.objects.filter(user=request.user, date=d).exists()
                month_days.append({'date': d.strftime('%b %d'), 'logged': logged, 'is_future': False})
                
        heatmap_data.append({'month': month_name, 'days': month_days, 'total_days': num_days})

    return JsonResponse({
        'success': True, 'my_id': request.user.id, 'user_rank': user_rank,
        'total_users': total_users, 'top_percent': top_percent,
        'user_streak': user_data['streak'], 'user_title': user_data['title'],
        'user_city': user_city, # Send city name to frontend
        'top_15': leaderboard_list[:15], 'heatmap': heatmap_data
    })

# --- API: FETCH AWARENESS DATA ---
@login_required(login_url='/login/')
def get_awareness_articles(request):
    articles = AwarenessArticle.objects.all()
    data = []
    
    for art in articles:
        # Enforce strict maximum 5 words limit for the Title
        title_words = art.title.split()
        clean_title = " ".join(title_words[:5])
        
        # Enforce strict maximum 20 words limit for the Content
        content_words = art.content.split()
        clean_content = " ".join(content_words[:20])
        if len(content_words) > 20:
            clean_content += "..."  # Append trailing dots if truncated
            
        data.append({
            'id': art.id,
            'title': clean_title,
            'content': clean_content,
            'source_link': art.source_link,
            'timestamp': art.timestamp.strftime('%b %d, %Y') # Clean date styling
        })
        
    return JsonResponse({'success': True, 'articles': data})

# --- CHALLENGE APIs ---
@login_required(login_url='/login/')
def get_challenges(request):
    today = timezone.localdate()
    challenges = Challenge.objects.filter(is_global=True) | Challenge.objects.filter(creator=request.user)
    data = []
    
    for ch in challenges:
        tracker = ChallengeTracker.objects.filter(user=request.user, challenge=ch).first()
        joined = tracker.is_active if tracker else False
        
        # BUG 3 & 5 FIXED: Real Progress Calculation based on Join Date!
        if tracker and tracker.is_active:
            elapsed_days = (today - tracker.joined_at.date()).days
            days_remaining = max(0, ch.duration_days - elapsed_days)
            # Calculate percentage (caps at 100%)
            progress = min(100, int((elapsed_days / ch.duration_days) * 100)) if ch.duration_days > 0 else 100
        else:
            days_remaining = ch.duration_days
            progress = 0
            
        total_joined = ChallengeTracker.objects.filter(challenge=ch, is_active=True).count()
            
        data.append({
            'id': ch.id,
            'title': ch.title,
            'desc': ch.description,
            'difficulty': ch.difficulty,
            'duration': f"{ch.duration_days} days",
            'emoji': ch.emoji,
            'is_global': ch.is_global,
            'is_creator': ch.creator_id == request.user.id, # BUG 1: Authorizes the delete button
            'participants': total_joined,
            'progress': progress,
            'joined': joined,
            'days_remaining': days_remaining
        })
        
    return JsonResponse({'success': True, 'challenges': data})

@login_required(login_url='/login/')
def toggle_challenge(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        challenge_id = data.get('challenge_id')
        
        try:
            ch = Challenge.objects.get(id=challenge_id)
        except Challenge.DoesNotExist:
            return JsonResponse({'success': False, 'message': 'Challenge not found.'})
            
        tracker, created = ChallengeTracker.objects.get_or_create(
            user=request.user, challenge=ch,
            defaults={'progress': 0, 'is_active': True}
        )
        
        if not created:
            tracker.is_active = not tracker.is_active
            # Reset the join date to TODAY if they quit and rejoin
            if tracker.is_active: 
                tracker.joined_at = timezone.now()
            tracker.save()
        
        return JsonResponse({'success': True, 'joined': tracker.is_active, 'message': 'Challenge status updated!'})
    return JsonResponse({'success': False})

@login_required(login_url='/login/')
def create_challenge(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        title = data.get('title', '').strip()
        desc = data.get('desc', '').strip()
        duration_days = int(data.get('duration_days', 7))
        difficulty = data.get('difficulty', 'Easy')
        emoji = data.get('emoji', '🚩').strip() or '🚩' # BUG 2 FIXED: Saves user emoji
        
        if not title or not desc:
            return JsonResponse({'success': False, 'message': 'Please fill title and description.'})
            
        ch = Challenge.objects.create(
            title=title, description=desc, duration_days=duration_days, difficulty=difficulty,
            emoji=emoji, is_global=False, creator=request.user
        )
        
        ChallengeTracker.objects.create(user=request.user, challenge=ch, progress=0, is_active=True)
        return JsonResponse({'success': True, 'message': 'Personal challenge created!'})
    return JsonResponse({'success': False})

@login_required(login_url='/login/')
def delete_challenge(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        challenge_id = data.get('challenge_id')
        try:
            # ONLY deletes if the user actually created it AND it is personal
            ch = Challenge.objects.get(id=challenge_id, creator=request.user, is_global=False)
            ch.delete()
            return JsonResponse({'success': True, 'message': 'Personal challenge deleted.'})
        except Challenge.DoesNotExist:
            return JsonResponse({'success': False, 'message': 'Cannot delete this challenge.'})
    return JsonResponse({'success': False})


# --- LOGOUT ROUTE ---
def logout_view(request):
    logout(request) # This destroys the user's secure session
    return redirect('login') # Sends them back to the login page