from django.contrib.auth.models import User
from django.db import models


class UserProfile(models.Model):
    """Stores user role: Resident (এলাকাবাসী) or Authority (ইউনিয়ন পরিষদ / ওয়ার্ড কর্তৃপক্ষ)."""

    ROLE_CHOICES = [
        ('resident', 'Resident / Citizen'),
        ('authority', 'Union Parishad / Ward Authority'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='resident')
    assigned_zone = models.CharField(max_length=120, blank=True, default='All Dhaka')

    def __str__(self):
        return f'{self.user.email} ({self.role})'


class Area(models.Model):
    """Represents a Dhaka neighborhood (Major Zone + Local Sub-Area)."""

    ZONE_CHOICES = [
        ('major', 'Major Hub'),
        ('local', 'Local Sub-Area'),
    ]

    slug = models.SlugField(unique=True)
    name_en = models.CharField(max_length=120)
    name_bn = models.CharField(max_length=120)
    parent_zone = models.CharField(max_length=120)
    zone_type = models.CharField(max_length=20, choices=ZONE_CHOICES, default='local')
    lat = models.FloatField()
    lon = models.FloatField()
    drainage_score = models.IntegerField(default=50, help_text='0-100 baseline drainage capacity')
    elevation_m = models.FloatField(default=7.5)
    population_density = models.CharField(max_length=50, default='High')
    image_url = models.URLField(max_length=500, blank=True)

    class Meta:
        ordering = ['parent_zone', 'zone_type', 'name_en']

    def __str__(self):
        return f'{self.name_en} ({self.parent_zone})'


class HazardReport(models.Model):
    """Community-reported urban hazard with water depth and Union Parishad / Authority status."""

    CATEGORY_CHOICES = [
        ('waterlogging', 'Waterlogging'),
        ('open_manhole', 'Open Manhole'),
        ('broken_road', 'Broken Road'),
        ('garbage_pile', 'Garbage Pile'),
    ]

    SEVERITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('critical', 'Critical'),
    ]

    DEPTH_CHOICES = [
        ('none', 'Not Applicable'),
        ('ankle', 'Ankle Deep (গোড়ালি সমান)'),
        ('knee', 'Knee Deep (হাঁটু সমান)'),
        ('waist', 'Waist Deep (কোমর সমান)'),
    ]

    STATUS_CHOICES = [
        ('active', 'Active'),
        ('resolved', 'Resolved'),
    ]

    AUTHORITY_STATUS_CHOICES = [
        ('pending', 'Pending Review'),
        ('dispatched', 'Team Dispatched'),
        ('resolved', 'Officially Resolved'),
    ]

    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='reports')
    reporter = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    reporter_name = models.CharField(max_length=100, default='Local Resident')
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    severity = models.CharField(max_length=20, choices=SEVERITY_CHOICES, default='medium')
    water_depth = models.CharField(max_length=20, choices=DEPTH_CHOICES, default='none')
    title_en = models.CharField(max_length=180)
    title_bn = models.CharField(max_length=180)
    description_en = models.TextField(blank=True)
    description_bn = models.TextField(blank=True)
    landmark = models.CharField(max_length=180)
    lat = models.FloatField()
    lon = models.FloatField()
    photo_url = models.TextField(blank=True)
    still_there_count = models.PositiveIntegerField(default=1)
    resolved_count = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    authority_status = models.CharField(
        max_length=20, choices=AUTHORITY_STATUS_CHOICES, default='pending'
    )
    authority_note = models.CharField(max_length=240, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'[{self.category}] {self.title_en} - {self.area.name_en}'


class Shelter(models.Model):
    """Nearest safe shelter, school, or hospital for emergency & offline guidance."""

    SHELTER_TYPES = [
        ('school', 'School / College'),
        ('hospital', 'Hospital / Clinic'),
        ('community_center', 'Community Center'),
    ]

    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='shelters')
    name_en = models.CharField(max_length=160)
    name_bn = models.CharField(max_length=160)
    shelter_type = models.CharField(max_length=30, choices=SHELTER_TYPES, default='community_center')
    lat = models.FloatField()
    lon = models.FloatField()
    capacity = models.PositiveIntegerField(default=250)
    phone = models.CharField(max_length=40, default='999')

    def __str__(self):
        return f'{self.name_en} ({self.area.name_en})'


class CleanupAction(models.Model):
    """Community micro-action where local residents can volunteer to clear drains/waste."""

    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='cleanups')
    title_en = models.CharField(max_length=180)
    title_bn = models.CharField(max_length=180)
    location_detail = models.CharField(max_length=180)
    needed_volunteers = models.PositiveIntegerField(default=6)
    joined_volunteers = models.PositiveIntegerField(default=2)
    scheduled_time = models.CharField(max_length=100, default='Tomorrow, 8:00 AM')
    is_completed = models.BooleanField(default=False)

    def __str__(self):
        return f'{self.title_en} ({self.area.name_en})'


class LocalityMission(models.Model):
    """Joint City Corporation, Union Parishad & UNICEF / NGO locality improvement missions."""

    AGENCY_CHOICES = [
        ('city_corp', 'City Corporation / Union Parishad'),
        ('unicef', 'UNICEF WASH & Child Safety'),
        ('wasa', 'WASA Drainage & Water'),
        ('red_crescent', 'Red Crescent / NGO'),
    ]

    MISSION_TYPES = [
        ('safe_water', 'Safe Drinking Water & Tube-well'),
        ('dengue_fogging', 'Dengue & Mosquito Fogging'),
        ('school_wash', 'School Shelter & Child WASH'),
        ('drain_desilting', 'Drain Desilting & Canal Clearing'),
        ('medical_kit', 'ORS & Emergency Medical Kit'),
    ]

    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('active', 'In Progress'),
        ('completed', 'Completed'),
    ]

    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='missions')
    agency = models.CharField(max_length=30, choices=AGENCY_CHOICES, default='city_corp')
    mission_type = models.CharField(max_length=30, choices=MISSION_TYPES, default='safe_water')
    title_en = models.CharField(max_length=180)
    title_bn = models.CharField(max_length=180)
    target_beneficiaries = models.PositiveIntegerField(default=350)
    progress_pct = models.PositiveIntegerField(default=40)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    lead_officer = models.CharField(max_length=120, default='Field Coordinator')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'[{self.agency}] {self.title_en} ({self.area.name_en})'


class ReliefItem(models.Model):
    """Community relief & emergency supply tracker for flood/waterlogging-hit areas."""

    CATEGORY_CHOICES = [
        ('water', 'Safe Drinking Water'),
        ('medicine', 'ORS & Essential Medicine'),
        ('food', 'Dry Food & Baby Food'),
        ('rescue', 'Boat / Torch / Mosquito Net'),
    ]

    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='relief_items')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='water')
    title_en = models.CharField(max_length=160)
    title_bn = models.CharField(max_length=160)
    needed_qty = models.PositiveIntegerField(default=100)
    pledged_qty = models.PositiveIntegerField(default=25)
    unit = models.CharField(max_length=40, default='packs')
    contact_phone = models.CharField(max_length=40, default='01711-000999')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.title_en} ({self.area.name_en})'
