from rest_framework import serializers
from .models import Area, HazardReport, Shelter, CleanupAction, LocalityMission, ReliefItem


class AreaSerializer(serializers.ModelSerializer):
    active_report_count = serializers.SerializerMethodField()

    class Meta:
        model = Area
        fields = [
            'id', 'slug', 'name_en', 'name_bn', 'parent_zone', 'zone_type',
            'lat', 'lon', 'drainage_score', 'elevation_m', 'population_density',
            'image_url', 'active_report_count',
        ]

    def get_active_report_count(self, obj):
        return obj.reports.filter(status='active').count()


class HazardReportSerializer(serializers.ModelSerializer):
    area_slug = serializers.SlugRelatedField(
        source='area', slug_field='slug', queryset=Area.objects.all()
    )
    area_name_en = serializers.CharField(source='area.name_en', read_only=True)
    area_name_bn = serializers.CharField(source='area.name_bn', read_only=True)

    class Meta:
        model = HazardReport
        fields = [
            'id', 'area_slug', 'area_name_en', 'area_name_bn', 'reporter_name',
            'category', 'severity', 'water_depth', 'title_en', 'title_bn',
            'description_en', 'description_bn', 'landmark', 'lat', 'lon',
            'photo_url', 'still_there_count', 'resolved_count', 'status',
            'authority_status', 'authority_note', 'created_at',
        ]
        read_only_fields = [
            'id', 'still_there_count', 'resolved_count', 'status',
            'authority_status', 'authority_note', 'created_at',
        ]


class ShelterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Shelter
        fields = ['id', 'name_en', 'name_bn', 'shelter_type', 'lat', 'lon', 'capacity', 'phone']


class CleanupActionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CleanupAction
        fields = [
            'id', 'title_en', 'title_bn', 'location_detail',
            'needed_volunteers', 'joined_volunteers', 'scheduled_time', 'is_completed',
        ]


class LocalityMissionSerializer(serializers.ModelSerializer):
    area_slug = serializers.SlugRelatedField(
        source='area', slug_field='slug', queryset=Area.objects.all()
    )

    class Meta:
        model = LocalityMission
        fields = [
            'id', 'area_slug', 'agency', 'mission_type', 'title_en', 'title_bn',
            'target_beneficiaries', 'progress_pct', 'status', 'lead_officer', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class ReliefItemSerializer(serializers.ModelSerializer):
    area_slug = serializers.SlugRelatedField(
        source='area', slug_field='slug', queryset=Area.objects.all()
    )

    class Meta:
        model = ReliefItem
        fields = [
            'id', 'area_slug', 'category', 'title_en', 'title_bn',
            'needed_qty', 'pledged_qty', 'unit', 'contact_phone', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']
