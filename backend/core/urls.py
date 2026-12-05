from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health_check, name='health'),
    path('auth/register/', views.register_user, name='register'),
    path('auth/login/', views.login_user, name='login'),
    path('auth/me/', views.current_user, name='me'),
    path('areas/', views.list_areas, name='areas-list'),
    path('areas/<slug:slug>/dashboard/', views.area_dashboard, name='area-dashboard'),
    path('reports/', views.reports_collection, name='reports'),
    path('reports/<int:report_id>/vote/', views.vote_report, name='vote-report'),
    path('reports/<int:report_id>/dispatch/', views.authority_dispatch, name='authority-dispatch'),
    path('cleanups/<int:cleanup_id>/join/', views.join_cleanup, name='join-cleanup'),
    path('missions/', views.create_mission, name='create-mission'),
    path('missions/<int:mission_id>/advance/', views.advance_mission, name='advance-mission'),
    path('relief/', views.create_relief_item, name='create-relief'),
    path('relief/<int:item_id>/pledge/', views.pledge_relief_item, name='pledge-relief'),
    path('simulate/', views.simulate_scenario, name='simulate'),
    path('action-planner/', views.action_planner, name='action-planner'),
    path('assistant/', views.assistant_query, name='assistant'),
]
