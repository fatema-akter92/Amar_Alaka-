from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Area, CleanupAction, HazardReport, LocalityMission, ReliefItem, UserProfile
from .serializers import (
    AreaSerializer,
    CleanupActionSerializer,
    HazardReportSerializer,
    LocalityMissionSerializer,
    ReliefItemSerializer,
    ShelterSerializer,
)
from .services import (
    answer_bangla_assistant,
    compute_area_risk,
    fetch_live_weather,
    generate_action_plan,
    run_what_if_simulation,
)


def _user_payload(user):
    profile, _ = UserProfile.objects.get_or_create(user=user)
    return {
        'id': user.id,
        'name': user.first_name or user.username,
        'email': user.email,
        'role': profile.role,
        'assigned_zone': profile.assigned_zone,
    }


@api_view(['GET'])
def health_check(request):
    return Response({'status': 'ok', 'app': 'Amar Alaka API'})


@api_view(['POST'])
def register_user(request):
    name = (request.data.get('name') or '').strip()
    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''
    role = request.data.get('role', 'resident')
    assigned_zone = (request.data.get('assigned_zone') or 'All Dhaka').strip()

    if role not in ('resident', 'authority'):
        role = 'resident'

    if not email or not password or len(password) < 6:
        return Response(
            {'detail': 'Valid email and password (min 6 characters) are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if User.objects.filter(username=email).exists():
        return Response(
            {'detail': 'An account with this email already exists.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=name or email.split('@')[0],
    )
    UserProfile.objects.create(user=user, role=role, assigned_zone=assigned_zone)
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {'token': token.key, 'user': _user_payload(user)},
        status=status.HTTP_201_CREATED,
    )


@api_view(['POST'])
def login_user(request):
    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''
    user = authenticate(username=email, password=password)
    if not user:
        return Response(
            {'detail': 'Invalid email or password.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    token, _ = Token.objects.get_or_create(user=user)
    return Response({'token': token.key, 'user': _user_payload(user)})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    return Response(_user_payload(request.user))


@api_view(['GET'])
def list_areas(request):
    areas = Area.objects.all()
    return Response(AreaSerializer(areas, many=True).data)


@api_view(['GET'])
def area_dashboard(request, slug):
    area = get_object_or_404(Area, slug=slug)
    weather = fetch_live_weather(area.lat, area.lon)
    reports = area.reports.all()
    shelters = area.shelters.all()
    cleanups = area.cleanups.all()
    missions = area.missions.all()
    relief_items = area.relief_items.all()
    risk = compute_area_risk(area, weather, reports)

    return Response(
        {
            'area': AreaSerializer(area).data,
            'weather': weather,
            'risk': risk,
            'reports': HazardReportSerializer(reports, many=True).data,
            'shelters': ShelterSerializer(shelters, many=True).data,
            'cleanups': CleanupActionSerializer(cleanups, many=True).data,
            'missions': LocalityMissionSerializer(missions, many=True).data,
            'relief_items': ReliefItemSerializer(relief_items, many=True).data,
        }
    )


@api_view(['GET', 'POST'])
def reports_collection(request):
    if request.method == 'GET':
        qs = HazardReport.objects.select_related('area').all()
        area_slug = request.query_params.get('area')
        category = request.query_params.get('category')
        if area_slug:
            qs = qs.filter(area__slug=area_slug)
        if category and category != 'all':
            qs = qs.filter(category=category)
        return Response(HazardReportSerializer(qs, many=True).data)

    if not request.user.is_authenticated:
        return Response(
            {'detail': 'Please log in to submit a hazard report.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    serializer = HazardReportSerializer(data=request.data)
    if serializer.is_valid():
        report = serializer.save(
            reporter=request.user,
            reporter_name=request.user.first_name or request.user.email,
        )
        return Response(HazardReportSerializer(report).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def vote_report(request, report_id):
    report = get_object_or_404(HazardReport, id=report_id)
    vote_type = request.data.get('vote')
    if vote_type == 'still_there':
        report.still_there_count += 1
        report.status = 'active'
    elif vote_type == 'resolved':
        report.resolved_count += 1
        if report.resolved_count >= 3 and report.resolved_count > report.still_there_count:
            report.status = 'resolved'
    else:
        return Response({'detail': 'Vote must be still_there or resolved.'}, status=status.HTTP_400_BAD_REQUEST)

    report.save()
    return Response(HazardReportSerializer(report).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def authority_dispatch(request, report_id):
    """Allows Union Parishad / Ward Authority to dispatch a team or officially resolve a hazard."""
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    if profile.role != 'authority':
        return Response(
            {'detail': 'Only Union Parishad / Ward Authority accounts can perform official dispatch.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    report = get_object_or_404(HazardReport, id=report_id)
    action = request.data.get('authority_status', 'dispatched')
    note = (request.data.get('authority_note') or '').strip()

    if action not in ('pending', 'dispatched', 'resolved'):
        return Response({'detail': 'Invalid authority status.'}, status=status.HTTP_400_BAD_REQUEST)

    report.authority_status = action
    report.authority_note = note or (
        'Response crew dispatched by Ward Authority'
        if action == 'dispatched'
        else 'Officially resolved and verified by Ward Authority'
    )
    if action == 'resolved':
        report.status = 'resolved'
    else:
        report.status = 'active'
    report.save()
    return Response(HazardReportSerializer(report).data)


@api_view(['POST'])
def join_cleanup(request, cleanup_id):
    cleanup = get_object_or_404(CleanupAction, id=cleanup_id)
    cleanup.joined_volunteers += 1
    if cleanup.joined_volunteers >= cleanup.needed_volunteers:
        cleanup.is_completed = True
    cleanup.save()
    return Response(CleanupActionSerializer(cleanup).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_mission(request):
    """Create a joint City Corporation / UNICEF locality mission."""
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    if profile.role != 'authority':
        return Response(
            {'detail': 'Only Authority / Partner accounts can launch official missions.'},
            status=status.HTTP_403_FORBIDDEN,
        )
    serializer = LocalityMissionSerializer(data=request.data)
    if serializer.is_valid():
        mission = serializer.save(lead_officer=request.user.first_name or request.user.email)
        return Response(LocalityMissionSerializer(mission).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def advance_mission(request, mission_id):
    """Advance progress of a City Corporation / UNICEF mission by +25%."""
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    if profile.role != 'authority':
        return Response(
            {'detail': 'Only Authority / Partner accounts can update missions.'},
            status=status.HTTP_403_FORBIDDEN,
        )
    mission = get_object_or_404(LocalityMission, id=mission_id)
    mission.progress_pct = min(100, mission.progress_pct + 25)
    mission.status = 'completed' if mission.progress_pct >= 100 else 'active'
    mission.save()
    return Response(LocalityMissionSerializer(mission).data)


@api_view(['POST'])
def create_relief_item(request):
    """Allow residents or volunteers to post a local relief supply need."""
    serializer = ReliefItemSerializer(data=request.data)
    if serializer.is_valid():
        item = serializer.save()
        return Response(ReliefItemSerializer(item).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def pledge_relief_item(request, item_id):
    """Pledge supplies toward a community relief item."""
    item = get_object_or_404(ReliefItem, id=item_id)
    amount = int(request.data.get('amount', 10))
    item.pledged_qty = min(item.needed_qty, item.pledged_qty + max(1, amount))
    item.save()
    return Response(ReliefItemSerializer(item).data)


@api_view(['POST'])
def simulate_scenario(request):
    area = get_object_or_404(Area, slug=request.data.get('area_slug'))
    rainfall_delta = int(request.data.get('rainfall_delta_pct', 30))
    drainage_imp = int(request.data.get('drainage_improvement_pct', 25))
    response_lvl = request.data.get('response_level', 'medium')

    weather = fetch_live_weather(area.lat, area.lon)
    reports = area.reports.all()
    result = run_what_if_simulation(area, weather, reports, rainfall_delta, drainage_imp, response_lvl)
    return Response(result)


@api_view(['POST'])
def action_planner(request):
    area = get_object_or_404(Area, slug=request.data.get('area_slug'))
    budget = float(request.data.get('budget_lakh', 4.0))
    volunteers = int(request.data.get('volunteers', 5))

    weather = fetch_live_weather(area.lat, area.lon)
    reports = area.reports.all()
    risk = compute_area_risk(area, weather, reports)
    plan = generate_action_plan(area, risk, reports, budget, volunteers)
    return Response(plan)


@api_view(['POST'])
def assistant_query(request):
    area = get_object_or_404(Area, slug=request.data.get('area_slug'))
    question = (request.data.get('question') or '').strip()
    lang = request.data.get('lang', 'bn')

    weather = fetch_live_weather(area.lat, area.lon)
    reports = area.reports.all()
    shelters = list(area.shelters.all())
    risk = compute_area_risk(area, weather, reports)
    reply = answer_bangla_assistant(area, weather, risk, reports, shelters, question, lang)
    return Response(reply)
